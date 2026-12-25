"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, RoundedBox } from "@react-three/drei";
import { smooth } from "@/lib/scroll";
import ScaleVehicle, { CLAY, type VehicleName } from "./scale-vehicle";
import { LabelAnchor, SceneLabels, type Labels } from "./scene-labels";
import { symbolRows } from "./symbol-shapes";
import { useT } from "./language-provider";

/**
 * The showroom as an architect's scale model: everything is white, and black marks what the current step talks about.
 * `step` is a decimal: 0 is the first text, 1 the second, and the camera moves between them.
 */
const CHALK = "#F2F2F2";
const FOG = "#E0E0E0";
const SILVER = "#B8B8B8";
const BLACK = new THREE.Color("#1A1A1A");
const WHITE = new THREE.Color(CLAY);

/** 1 at the middle of a step, 0 one step away. */
const focus = (step: number, at: number) => smooth(1 - Math.abs(step - at), 0.25, 0.75);

type Step = RefObject<number>;

/* ---------- Camera ---------- */

type View = { target: [number, number, number]; angle: number; lift: number; distance: number };
const VIEWS: View[] = [
  { target: [-6.4, 0.4, -3], angle: 0.3, lift: 0.6, distance: 34 },
  { target: [3, 0.4, 3.6], angle: 0.95, lift: 0.36, distance: 26 },
  { target: [9.4, 0.4, 0.4], angle: 0.32, lift: 0.55, distance: 27 },
  { target: [1.9, 0.9, -4], angle: 0.16, lift: 0.36, distance: 23 },
  { target: [1.6, 2.2, -5], angle: 0.4, lift: 0.3, distance: 30 },
];
const FOV = 24;

function CameraPath({ step, mirrored }: { step: Step; mirrored: boolean }) {
  const { width, height } = useThree((state) => state.size);
  const target = useRef(new THREE.Vector3());

  useFrame((state) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const s = THREE.MathUtils.clamp(step.current, 0, VIEWS.length - 1);
    const index = Math.min(VIEWS.length - 2, Math.floor(s));
    const a = VIEWS[index];
    const b = VIEWS[index + 1];
    // Rests on each view while its text is read.
    const t = smooth(s - index, 0.18, 0.82);
    const mix = (from: number, to: number) => THREE.MathUtils.lerp(from, to, t);

    const wide = width >= 1024;
    const distance = mix(a.distance, b.distance) * (wide ? 1 : Math.max(1, 1.25 / Math.max(0.6, width / height)) * 0.95);
    const angle = mix(a.angle, b.angle);
    const lift = mix(a.lift, b.lift);
    target.current.set(mix(a.target[0], b.target[0]), mix(a.target[1], b.target[1]), mix(a.target[2], b.target[2]));
    camera.position.set(Math.sin(angle) * Math.cos(lift), Math.sin(lift), Math.cos(angle) * Math.cos(lift)).multiplyScalar(distance).add(target.current);
    camera.lookAt(target.current);
    camera.setViewOffset(width, height, wide ? width * (mirrored ? 0.21 : -0.21) : 0, wide ? 0 : height * 0.2, width, height);
  });
  return null;
}

/* ---------- Pieces ---------- */

/** What the labels say, and the step each one belongs to. */
const TAGS = {
  available: { text: "Disponible", at: 0 },
  toRent: { text: "À louer", at: 0 },
  toSell: { text: "À vendre", at: 0 },
  sold: { text: "Vendu, facture créée", at: 1, strong: true },
  returned: { text: "De retour", at: 2, strong: true },
  reserved: { text: "Réservé", at: 2 },
  paid: { text: "7 échéances payées sur 12", at: 3, strong: true },
};

function Tag({ id, position, step, labels }: { id: keyof typeof TAGS; position: [number, number, number]; step: Step; labels: Labels }) {
  return <LabelAnchor id={id} labels={labels} position={position} shown={() => focus(step.current, TAGS[id].at)} />;
}

function usePaint() {
  return useMemo(() => new THREE.MeshStandardMaterial({ color: CLAY, roughness: 0.6 }), []);
}

function Parked({ name, x, z, turn = 0, step, at, delay = 0 }: { name: VehicleName; x: number; z: number; turn?: number; step: Step; at?: number; delay?: number }) {
  const paint = usePaint();
  useFrame(() => {
    if (at === undefined) return;
    const amount = smooth(focus(step.current, at), delay, delay + 0.4);
    paint.color.lerpColors(WHITE, BLACK, amount);
  });
  return <group position={[x, 0, z]} rotation-y={turn}><ScaleVehicle name={name} paint={paint} /></group>;
}

/** The sold car: leaves its place, turns onto the road and drives away as the page scrolls. */
function SoldCar({ step, labels }: { step: Step; labels: Labels }) {
  const paint = usePaint();
  const group = useRef<THREE.Group>(null);
  const road = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.6, 0, -0.6), new THREE.Vector3(1.8, 0, 3), new THREE.Vector3(4.6, 0, 6.9), new THREE.Vector3(12, 0, 7.4), new THREE.Vector3(60, 0, 7.4),
  ], false, "centripetal"), []);
  const ahead = useRef(new THREE.Vector3());

  useFrame(() => {
    const car = group.current;
    if (!car) return;
    const s = step.current;
    paint.color.lerpColors(WHITE, BLACK, smooth(s, 0.35, 0.6));
    const metres = 0.1 + 10 * smooth(s, 0.45, 1.15) + 48 * smooth(s, 1.1, 1.9);
    const length = road.getLength();
    road.getPointAt(Math.min(0.98, metres / length), car.position);
    road.getPointAt(Math.min(0.99, (metres + 0.6) / length), ahead.current);
    car.lookAt(ahead.current);
    car.visible = s < 1.95;
  });

  return (
    <group ref={group}>
      <ScaleVehicle name="car-suv" paint={paint} />
      <Tag id="sold" position={[0, 2.9, 0]} step={step} labels={labels} />
    </group>
  );
}

/** Rental: the van comes back from the road and parks while its step is on screen. */
function ReturningVan({ step, labels }: { step: Step; labels: Labels }) {
  const paint = usePaint();
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    const back = smooth(step.current, 1.45, 2.05);
    group.current.position.set(12.2, 0, THREE.MathUtils.lerp(26, 0.2, back));
    paint.color.lerpColors(WHITE, BLACK, focus(step.current, 2));
  });
  return (
    <group ref={group} rotation-y={Math.PI}>
      <ScaleVehicle name="van-delivery" paint={paint} />
      <Tag id="returned" position={[0, 3.6, 0]} step={step} labels={labels} />
    </group>
  );
}

const MONTHS = 12;
/** Twelve blocks for twelve monthly payments. They turn black one after another, as they are paid. */
function Instalments({ step, labels }: { step: Step; labels: Labels }) {
  const blocks = useRef<THREE.Group>(null);
  useFrame(() => {
    const paid = MONTHS * 0.6 * smooth(step.current, 2.5, 3.15);
    const shown = smooth(step.current, 2.1, 2.7);
    blocks.current?.children.forEach((block, month) => {
      const material = (block as THREE.Mesh).material as THREE.MeshStandardMaterial;
      material.color.lerpColors(WHITE, BLACK, THREE.MathUtils.clamp(paid - month, 0, 1));
      block.scale.y = Math.max(0.02, THREE.MathUtils.clamp(shown * MONTHS * 1.3 - month, 0, 1));
      block.visible = block.scale.y > 0.03;
    });
  });
  return (
    <group position={[-0.6, 0, -3.1]}>
      <group ref={blocks}>
        {Array.from({ length: MONTHS }, (_, month) => (
          <mesh key={month} position={[month * 0.56, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 1.1, 0.42]} onUpdate={(geometry) => { geometry.translate(0, 0.55, 0); }} />
            <meshStandardMaterial color={CLAY} roughness={0.6} />
          </mesh>
        ))}
      </group>
      <Tag id="paid" position={[3.4, 2.1, 0]} step={step} labels={labels} />
    </group>
  );
}

const SHEETS = 5;
/** Invoices rise from the desk and line up above it: white pages with the black band of the app's invoice. */
function Invoices({ step }: { step: Step }) {
  const sheets = useRef<THREE.Group>(null);
  useFrame(() => {
    const out = smooth(step.current, 3.3, 3.95) * (SHEETS + 1);
    sheets.current?.children.forEach((sheet, index) => {
      const t = smooth(out - index, 0, 2);
      sheet.position.set((index - 2) * 1.75 * t, 1.1 + t * 2.7, 0.5 * t);
      sheet.rotation.set(-1.2 * (1 - t) - 0.12, (index - 2) * -0.1 * t, 0);
      sheet.scale.setScalar(Math.max(0.001, t));
      sheet.visible = t > 0.01;
    });
  });
  return (
    <group ref={sheets} position={[2.6, 0, -6]}>
      {Array.from({ length: SHEETS }, (_, index) => (
        <group key={index}>
          <mesh castShadow><boxGeometry args={[1.5, 2.1, 0.04]} /><meshStandardMaterial color="#FFFFFF" roughness={0.7} /></mesh>
          <mesh position={[0, 0.84, 0.025]}><planeGeometry args={[1.5, 0.42]} /><meshBasicMaterial color="#1A1A1A" toneMapped={false} /></mesh>
          {[0.36, 0.12, -0.12, -0.72].map((y, line) => (
            <mesh key={y} position={[line === 3 ? 0.35 : -0.12, y, 0.025]}><planeGeometry args={[line === 3 ? 0.5 : 0.96, 0.07]} /><meshBasicMaterial color={line === 3 ? "#1A1A1A" : SILVER} toneMapped={false} /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Desk() {
  return (
    <group position={[2.6, 0, -6]}>
      <RoundedBox args={[3.4, 1, 1.3]} radius={0.08} position={[0, 0.5, 0]} castShadow receiveShadow><meshStandardMaterial color="#FFFFFF" roughness={0.6} /></RoundedBox>
      <mesh position={[-0.7, 1.45, 0]} castShadow><boxGeometry args={[1.2, 0.75, 0.06]} /><meshStandardMaterial color="#2E2E2E" roughness={0.4} /></mesh>
      <mesh position={[-0.7, 1.05, 0]}><boxGeometry args={[0.12, 0.2, 0.12]} /><meshStandardMaterial color={SILVER} /></mesh>
    </group>
  );
}

function Building() {
  const symbol = useMemo(() => symbolRows(2.7).flat(), []);
  return (
    <>
      {/* Plinth and floor */}
      <RoundedBox args={[29, 0.7, 13.4]} radius={0.12} position={[1.2, -0.36, -2]} receiveShadow><meshStandardMaterial color="#FFFFFF" roughness={0.9} /></RoundedBox>
      {/* Back and side walls. The front stays open, like a cutaway. */}
      <mesh position={[-3.1, 2.1, -8.3]} castShadow receiveShadow><boxGeometry args={[19.6, 4.2, 0.3]} /><meshStandardMaterial color="#FFFFFF" roughness={0.9} /></mesh>
      <mesh position={[-12.9, 2.1, -4]} castShadow receiveShadow><boxGeometry args={[0.3, 4.2, 8.9]} /><meshStandardMaterial color="#FFFFFF" roughness={0.9} /></mesh>
      <mesh position={[6.6, 1.1, -5.7]} castShadow receiveShadow><boxGeometry args={[0.3, 2.2, 5.4]} /><meshStandardMaterial color="#FFFFFF" roughness={0.9} /></mesh>
      {/* The sign */}
      <group position={[-5.4, 0.9, -8.13]}>
        {symbol.map((shape, index) => (
          <mesh key={index}><extrudeGeometry args={[shape, { depth: 0.12, bevelEnabled: false }]} /><meshBasicMaterial color="#1A1A1A" toneMapped={false} /></mesh>
        ))}
      </group>
      {/* Rental bays */}
      {[7.6, 10.7, 13.8].map((x) => (
        <mesh key={x} position={[x, 0.003, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.1, 6]} /><meshBasicMaterial color={SILVER} /></mesh>
      ))}
      {/* Road */}
      <mesh position={[0, -0.7, 9]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[240, 240]} /><meshStandardMaterial color={CHALK} roughness={1} /></mesh>
      <mesh position={[0, -0.02, 7.8]} receiveShadow><boxGeometry args={[240, 0.03, 6.2]} /><meshStandardMaterial color={FOG} roughness={1} /></mesh>
      {Array.from({ length: 40 }, (_, index) => (
        <mesh key={index} position={[(index - 20) * 4, 0.004, 9.2]} rotation-x={-Math.PI / 2}><planeGeometry args={[1.8, 0.14]} /><meshBasicMaterial color="#FFFFFF" /></mesh>
      ))}
    </>
  );
}

function Model({ step, labels }: { step: Step; labels: Labels }) {
  return (
    <>
      <Building />
      <Desk />
      <Parked name="car-sedan" x={-10.4} z={-5} turn={0.35} step={step} at={0} />
      <Parked name="car-hatchback" x={-7.2} z={-5} turn={0.35} step={step} at={0} delay={0.12} />
      <Parked name="car-convertible" x={-4} z={-5} turn={0.35} step={step} at={0} delay={0.24} />
      <Parked name="motorcycle-sport" x={-10.6} z={0.6} turn={0.6} step={step} at={0} delay={0.36} />
      <Parked name="motorcycle-cruiser" x={-8.8} z={0.6} turn={0.6} step={step} at={0} delay={0.44} />
      <Parked name="car-wagon" x={-4.6} z={1.2} turn={0.35} step={step} at={0} delay={0.5} />
      <Parked name="car-pickup" x={9.1} z={0} turn={Math.PI} step={step} />
      <SoldCar step={step} labels={labels} />
      <ReturningVan step={step} labels={labels} />
      <Instalments step={step} labels={labels} />
      <Invoices step={step} />
      <Tag id="available" position={[-7.2, 2.7, -5]} step={step} labels={labels} />
      <Tag id="toRent" position={[-10.6, 2, 0.6]} step={step} labels={labels} />
      <Tag id="toSell" position={[-4.6, 2.5, 1.2]} step={step} labels={labels} />
      <Tag id="reserved" position={[9.1, 2.8, 0]} step={step} labels={labels} />
    </>
  );
}

/** Follows the page with a little inertia. */
function FollowScroll({ stepRef, read }: { stepRef: Step; read: () => number }) {
  useEffect(() => { stepRef.current = read(); }, [stepRef, read]);
  useFrame((_, delta) => { stepRef.current = THREE.MathUtils.damp(stepRef.current, read(), 6, Math.min(delta, 0.05)); });
  return null;
}

export default function ShowroomScene({ active, readStep, mirrored }: { active: boolean; readStep: () => number; mirrored: boolean }) {
  const t = useT();
  const labels = useRef<HTMLDivElement>(null);
  const step = useRef(0);
  const [dpr, setDpr] = useState(1.5);
  return (
    <>
    <Canvas
      shadows="percentage"
      frameloop={active ? "always" : "never"}
      dpr={[1, dpr]}
      camera={{ fov: FOV, near: 1, far: 160 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.NoToneMapping }}
      aria-hidden="true"
    >
      <color attach="background" args={[CHALK]} />
      <fog attach="fog" args={[CHALK, 48, 84]} />
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <FollowScroll stepRef={step} read={readStep} />
      <CameraPath step={step} mirrored={mirrored} />
      <Environment resolution={64} frames={1} environmentIntensity={0.5}>
        <color attach="background" args={["#ffffff"]} />
        <Lightformer intensity={1.5} rotation-x={Math.PI / 2} position={[0, 10, 0]} scale={20} />
      </Environment>
      <directionalLight
        position={[-14, 24, 12]} intensity={1.45} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={5}
        shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-camera-far={70}
      />
      <Suspense fallback={null}><Model step={step} labels={labels} /></Suspense>
    </Canvas>
    <SceneLabels labels={labels} items={Object.entries(TAGS).map(([id, tag]) => ({ ...tag, id, text: t(tag.text) }))} />
    </>
  );
}
