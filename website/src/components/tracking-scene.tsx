"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import ScaleVehicle, { CLAY, type VehicleName } from "./scale-vehicle";
import { LabelAnchor, SceneLabels, type Labels } from "./scene-labels";

/**
 * GPS tracking, still to come: a town at night where the rented vehicles drive. Each one draws the way it came,
 * and the camera follows the one that the visitor chose.
 */
const BLOCK = 17;
const STREET = 8;
const PITCH = BLOCK + STREET;
/** Blocks on each side of the centre. */
const REACH = 5;

/** Turns of each round trip, counted in streets, and the speed in metres per second. */
const ROUTES: { vehicle: VehicleName; speed: number; streets: [number, number][] }[] = [
  { vehicle: "car-suv", speed: 11, streets: [[0, 0], [2, 0], [2, 1], [3, 1], [3, 3], [1, 3], [1, 2], [0, 2]] },
  { vehicle: "van-delivery", speed: 9, streets: [[-3, -2], [-1, -2], [-1, 0], [-2, 0], [-2, 2], [-3, 2]] },
  { vehicle: "motorcycle-cruiser", speed: 13, streets: [[0, -3], [3, -3], [3, -1], [1, -1], [1, -2], [0, -2]] },
];

/** A closed way along the right-hand side of the streets, with round corners. */
function roundTrip(streets: [number, number][]) {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const corners = streets.map(([x, z]) => new THREE.Vector3(x * PITCH, 0, z * PITCH));
  const count = corners.length;
  const turn = 5;
  const ends = corners.map((corner, i) => {
    const before = corners[(i + count - 1) % count].clone().sub(corner).setLength(turn).add(corner);
    const after = corners[(i + 1) % count].clone().sub(corner).setLength(turn).add(corner);
    return { before, corner, after };
  });
  ends.forEach(({ before, corner, after }, i) => {
    path.add(new THREE.QuadraticBezierCurve3(before, corner, after));
    path.add(new THREE.LineCurve3(after, ends[(i + 1) % count].before));
  });
  return path;
}

/** The way as a flat band. Bright just behind the vehicle, faint for the rest of the round. */
function useBand(path: THREE.CurvePath<THREE.Vector3>) {
  const { geometry, material } = useMemo(() => {
    const steps = Math.round(path.getLength() * 1.5);
    const positions: number[] = [];
    const along: number[] = [];
    const index: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const point = path.getPointAt(u % 1);
      const tangent = path.getTangentAt(u % 1);
      for (const side of [-0.42, 0.42]) {
        positions.push(point.x - tangent.z * side, 0.06, point.z + tangent.x * side);
        along.push(u);
      }
      if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("along", new THREE.Float32BufferAttribute(along, 1));
    geometry.setIndex(index);
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { head: { value: 0 }, trail: { value: 95 / path.getLength() } },
      vertexShader: "attribute float along; varying float vAlong; void main() { vAlong = along; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform float head; uniform float trail; varying float vAlong; void main() { float behind = fract(head - vAlong + 1.0); float lit = pow(max(0.0, 1.0 - behind / trail), 1.4); gl_FragColor = vec4(vec3(0.95), 0.1 + 0.9 * lit); }",
    });
    return { geometry, material };
  }, [path]);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  return { geometry, material };
}

type Places = RefObject<THREE.Vector3[]>;

function Rented({ index, followed, places, labels, reducedMotion }: { index: number; followed: number; places: Places; labels: Labels; reducedMotion: boolean }) {
  const { vehicle, speed, streets } = ROUTES[index];
  const path = useMemo(() => roundTrip(streets), [streets]);
  const band = useBand(path);
  const way = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);
  const waves = useRef<THREE.Group>(null);
  const head = useRef(0.12);
  const ahead = useMemo(() => new THREE.Vector3(), []);
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color: CLAY, roughness: 0.4 }), []);

  useFrame((state, delta) => {
    if (!group.current || !way.current) return;
    const length = path.getLength();
    if (!reducedMotion) head.current = (head.current + (speed * Math.min(delta, 0.05)) / length) % 1;
    path.getPointAt(head.current, group.current.position);
    path.getPointAt((head.current + 1.2 / length) % 1, ahead);
    group.current.lookAt(ahead);
    (way.current.material as THREE.ShaderMaterial).uniforms.head.value = head.current;
    places.current[index].copy(group.current.position);
    // Two rings that spread from the vehicle, like a signal.
    waves.current?.children.forEach((wave, i) => {
      const age = reducedMotion ? 0.35 + i * 0.3 : (state.clock.elapsedTime * 0.45 + i * 0.5) % 1;
      wave.scale.setScalar(2.5 + age * 8);
      ((wave as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - age) * (index === followed ? 0.85 : 0.3);
    });
  });

  return (
    <>
      <mesh ref={way} geometry={band.geometry} material={band.material} />
      <group ref={group}>
        <group scale={1.35}><ScaleVehicle name={vehicle} paint={paint} /></group>
        <group ref={waves} position-y={0.1} rotation-x={-Math.PI / 2}>
          {[0, 1].map((i) => (
            <mesh key={i}><ringGeometry args={[0.95, 1, 64]} /><meshBasicMaterial color="#F2F2F2" transparent depthWrite={false} /></mesh>
          ))}
        </group>
        <LabelAnchor id={String(index)} labels={labels} position={[0, 6, 0]} shown={() => 1} />
      </group>
    </>
  );
}

/** Repeatable "random" numbers, so that the town is the same on each visit. */
const noise = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

function Town() {
  const buildings = useRef<THREE.InstancedMesh>(null);
  const boxes = useMemo(() => {
    const list: { x: number; z: number; w: number; d: number; h: number }[] = [];
    for (let i = -REACH; i < REACH; i++) for (let j = -REACH; j < REACH; j++) {
      const seed = (i + 20) * 57 + j + 20;
      // Four plots per block. Some stay empty, as squares and car parks.
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], k) => {
        const r = noise(seed * 4 + k);
        if (r < 0.2) return;
        const w = 5.5 + noise(seed + k * 9) * 1.8;
        const d = 5.5 + noise(seed + k * 13) * 1.8;
        list.push({ x: (i + 0.5) * PITCH + sx * 4.1, z: (j + 0.5) * PITCH + sz * 4.1, w, d, h: 1.5 + r * r * 8 });
      });
    }
    return list;
  }, []);

  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4();
    boxes.forEach(({ x, z, w, d, h }, i) => buildings.current?.setMatrixAt(i, matrix.makeScale(w, h, d).setPosition(x, 0.3 + h / 2, z)));
    if (buildings.current) { buildings.current.instanceMatrix.needsUpdate = true; buildings.current.computeBoundingSphere(); }
  }, [boxes]);

  return (
    <>
      <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[600, 600]} /><meshStandardMaterial color="#0E0E0E" roughness={1} /></mesh>
      {Array.from({ length: (REACH * 2) ** 2 }, (_, n) => (
        <mesh key={n} position={[((n % (REACH * 2)) - REACH + 0.5) * PITCH, 0.15, (Math.floor(n / (REACH * 2)) - REACH + 0.5) * PITCH]}>
          <boxGeometry args={[BLOCK, 0.3, BLOCK]} /><meshStandardMaterial color="#1A1A1A" roughness={0.95} />
        </mesh>
      ))}
      <instancedMesh ref={buildings} args={[undefined, undefined, boxes.length]}>
        <boxGeometry /><meshStandardMaterial color="#3A3A3A" roughness={0.8} />
      </instancedMesh>
    </>
  );
}

function Follow({ followed, places, mirrored }: { followed: number; places: Places; mirrored: boolean }) {
  const { width, height } = useThree((state) => state.size);
  const target = useRef<THREE.Vector3 | null>(null);
  useFrame(({ camera, clock }, delta) => {
    const place = places.current[followed];
    if (!target.current) target.current = place.clone();
    target.current.lerp(place, 1 - Math.exp(-2.6 * Math.min(delta, 0.05)));
    const wide = width >= 1024;
    const angle = 0.6 + Math.sin(clock.elapsedTime * 0.07) * 0.35;
    const distance = wide ? 74 : 92;
    camera.position.set(Math.sin(angle) * distance * 0.68, distance * 0.62, Math.cos(angle) * distance * 0.68).add(target.current);
    camera.lookAt(target.current);
    (camera as THREE.PerspectiveCamera).setViewOffset(width, height, wide ? width * (mirrored ? 0.2 : -0.2) : 0, wide ? 0 : -height * 0.2, width, height);
  });
  return null;
}

export default function TrackingScene({ followed, active, reducedMotion, mirrored, names }: { followed: number; active: boolean; reducedMotion: boolean; mirrored: boolean; names: string[] }) {
  const labels = useRef<HTMLDivElement>(null);
  const places = useRef(ROUTES.map(() => new THREE.Vector3()));
  const [dpr, setDpr] = useState(1.5);
  return (
    <>
      <Canvas frameloop={active ? "always" : "never"} dpr={[1, dpr]} camera={{ fov: 30, near: 5, far: 260 }} gl={{ antialias: true, toneMapping: THREE.NoToneMapping }} aria-hidden="true">
        <color attach="background" args={["#000000"]} />
        <fog attach="fog" args={["#000000", 74, 158]} />
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <Environment resolution={64} frames={1} environmentIntensity={0.55}>
          <color attach="background" args={["#2a2a2a"]} />
          <Lightformer intensity={3} rotation-x={Math.PI / 2} position={[0, 10, 0]} scale={16} />
        </Environment>
        <directionalLight position={[-30, 40, 10]} intensity={0.9} />
        <Town />
        <Suspense fallback={null}>
          {ROUTES.map((_, index) => <Rented key={index} index={index} followed={followed} places={places} labels={labels} reducedMotion={reducedMotion} />)}
          <Follow followed={followed} places={places} mirrored={mirrored} />
        </Suspense>
      </Canvas>
      <SceneLabels labels={labels} items={names.map((text, index) => ({ id: String(index), text }))} />
    </>
  );
}
