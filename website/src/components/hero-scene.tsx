"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial, PerformanceMonitor, useGLTF } from "@react-three/drei";
import { SCALE_VEHICLES, SHOWROOM_CAR } from "@/lib/models";
import { sectionProgress, smooth } from "@/lib/scroll";
import { LEG_ANGLE, symbolRows } from "./symbol-shapes";

/**
 * The opening scene. The car drives out between the legs of a giant Autevo symbol and stops on its podium.
 * Scrolling then takes the camera past the car and through the symbol, into the white showroom of the next section.
 *
 * The podium, the lighting and the way the car is placed come from the 3D home page of the showroom websites.
 */
const BLACK = "#000000";
const CHALK = "#F2F2F2";
const SIDE = "#8A8A8A";
const CAR_LENGTH = 4.8;
const PODIUM_RADIUS = 3.4;
const PODIUM_HEIGHT = 0.16;
const GATE_Z = -8;
const GATE_HEIGHT = 7.4;
/** The model looks towards -x. */
const FACING_CAMERA = Math.PI / 2;
const THREE_QUARTER = 0.62;
const SPIN = (Math.PI * 2) / 40;
const DRIVE_SECONDS = 3.2;

type Motion = { arrival: number };

function Car({ reducedMotion, mirrored, motionRef }: { reducedMotion: boolean; mirrored: boolean; motionRef: RefObject<Motion> }) {
  const { scene } = useGLTF(SHOWROOM_CAR);
  const gl = useThree((state) => state.gl);
  const group = useRef<THREE.Group>(null);
  const drag = useRef({ active: false, x: 0, pending: 0, velocity: 0, turned: 0 });

  const model = useMemo(() => {
    const root = scene.clone(true);
    root.updateMatrixWorld(true);
    let box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    root.scale.multiplyScalar(CAR_LENGTH / Math.max(size.x, size.z));
    root.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(root);
    const centre = box.getCenter(new THREE.Vector3());
    root.position.set(-centre.x, -box.min.y, -centre.z);
    return root;
  }, [scene]);

  // Drag sideways to turn the car. A vertical swipe still scrolls the page.
  useEffect(() => {
    const element = gl.domElement;
    const d = drag.current;
    const down = (event: PointerEvent) => { d.active = true; d.x = event.clientX; d.velocity = 0; element.setPointerCapture(event.pointerId); };
    const move = (event: PointerEvent) => {
      if (!d.active) return;
      const delta = (event.clientX - d.x) * 0.008;
      d.x = event.clientX;
      d.pending += delta;
      d.velocity = delta;
    };
    const up = () => { d.active = false; };
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("lostpointercapture", up);
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("lostpointercapture", up);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const car = group.current;
    if (!car) return;
    const step = Math.min(delta, 0.05);
    const m = motionRef.current;
    m.arrival = reducedMotion ? 1 : Math.min(1, m.arrival + step / DRIVE_SECONDS);
    const t = 1 - (1 - m.arrival) ** 3;
    car.position.z = THREE.MathUtils.lerp(-19, 0, t);

    const d = drag.current;
    d.turned += d.pending;
    d.pending = 0;
    if (!d.active && m.arrival === 1) {
      d.velocity = THREE.MathUtils.damp(d.velocity, 0, 3, step);
      d.turned += d.velocity + (reducedMotion ? 0 : SPIN * step);
    }
    car.rotation.y = THREE.MathUtils.lerp(FACING_CAMERA, mirrored ? Math.PI - THREE_QUARTER : THREE_QUARTER, smooth(m.arrival, 0.42, 1)) + d.turned;
  });

  return (
    <group ref={group} position={[0, PODIUM_HEIGHT, -19]} rotation-y={FACING_CAMERA}>
      <primitive object={model} />
      <ContactShadows position={[0, 0.004, 0]} opacity={0.9} scale={9} blur={2.2} far={1.6} resolution={512} frames={1} />
    </group>
  );
}

/** The symbol as architecture: flat Chalk, never tilted. Its rows light up from the top down. */
function Gate({ reducedMotion }: { reducedMotion: boolean }) {
  const rows = useMemo(() => symbolRows(GATE_HEIGHT), []);
  const materials = useMemo(() => rows.map(() => [
    new THREE.MeshBasicMaterial({ color: CHALK, toneMapped: false }),
    new THREE.MeshBasicMaterial({ color: SIDE, toneMapped: false }),
  ]), [rows]);
  const time = useRef(0);

  useFrame((_, delta) => {
    time.current += Math.min(delta, 0.05);
    materials.forEach(([front, side], row) => {
      const lit = reducedMotion ? 1 : 0.1 + 0.9 * smooth(time.current, row * 0.22, row * 0.22 + 0.35);
      front.color.set(CHALK).multiplyScalar(lit);
      side.color.set(SIDE).multiplyScalar(lit);
    });
  });

  return (
    <group position-z={GATE_Z}>
      {rows.map((shapes, row) => (
        <mesh key={row} material={materials[row]}>
          <extrudeGeometry args={[shapes, { depth: 0.7, bevelEnabled: false }]} />
        </mesh>
      ))}
    </group>
  );
}

function Hall({ detailed, mirrored }: { detailed: boolean; mirrored: boolean }) {
  return (
    <>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[90, 90]} />
        {detailed ? (
          <MeshReflectorMaterial
            blur={[420, 120]} resolution={1024} mixBlur={1} mixStrength={18} mixContrast={1.1} roughness={0.85}
            depthScale={1} minDepthThreshold={0.3} maxDepthThreshold={1.5} color="#161616" metalness={0.55} mirror={0.7}
          />
        ) : <meshStandardMaterial color="#141414" roughness={0.42} metalness={0.45} />}
      </mesh>

      {/* Light bars in the wall, leaning at the angle of the symbol. None behind the text. */}
      <group position={[0, 0, -17]} scale-x={mirrored ? -1 : 1}>
        {[11, 16, 21].map((x) => (
          <mesh key={x} position={[x, 4, 0]} rotation-z={LEG_ANGLE}>
            <planeGeometry args={[0.12, 6.4]} />
            <meshBasicMaterial color={[1.5, 1.5, 1.5]} toneMapped={false} fog={false} />
          </mesh>
        ))}
      </group>

      <mesh position-y={PODIUM_HEIGHT / 2}>
        <cylinderGeometry args={[PODIUM_RADIUS, PODIUM_RADIUS + 0.04, PODIUM_HEIGHT, 128]} />
        <meshStandardMaterial color="#0c0c0c" metalness={0.35} roughness={0.4} />
      </mesh>
      <mesh position-y={0.012} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[PODIUM_RADIUS + 0.05, PODIUM_RADIUS + 0.09, 160]} />
        <meshBasicMaterial color={[3, 3, 3]} toneMapped={false} />
      </mesh>
    </>
  );
}

function StudioLights() {
  return (
    <>
      <Environment resolution={256} frames={1} background={false} environmentIntensity={1.1}>
        <color attach="background" args={["#030303"]} />
        <Lightformer intensity={2.2} rotation-x={Math.PI / 2} position={[0, 8, 0]} scale={[10, 8, 1]} />
        {[-7, -3.5, 3.5, 7].map((z) => <Lightformer key={z} intensity={3} rotation-x={Math.PI / 2} position={[0, 7, z]} scale={[16, 0.5, 1]} />)}
        <Lightformer intensity={1.9} rotation-y={Math.PI / 2} position={[-10, 1.6, 0]} scale={[24, 1.6, 1]} />
        <Lightformer intensity={1.9} rotation-y={-Math.PI / 2} position={[10, 1.6, 0]} scale={[24, 1.6, 1]} />
        <Lightformer intensity={1.6} position={[0, 2, 12]} scale={[16, 4, 1]} />
        {/* The symbol, caught in the bodywork */}
        <Lightformer color={CHALK} intensity={3} position={[0, 4, -9]} scale={[8, 6, 1]} />
      </Environment>
      <hemisphereLight args={["#e6e6e6", "#1a1a1a", 0.35]} />
      <spotLight position={[0, 9, 0.5]} angle={0.42} penumbra={0.85} intensity={160} distance={30} decay={1.4} color="#f2f2f2" />
      <spotLight position={[-4, 8, 4]} angle={0.35} penumbra={1} intensity={60} distance={30} decay={1.4} color="#f2f2f2" />
    </>
  );
}

const lookFrom = new THREE.Vector3();
const lookTo = new THREE.Vector3();

/** From the opening view, over the car, then between the legs of the symbol. */
function CameraPath({ section, still, mirrored }: { section: RefObject<HTMLElement | null>; still: boolean; mirrored: boolean }) {
  const { width, height } = useThree((state) => state.size);
  const current = useRef(0);
  const { path, wide } = useMemo(() => {
    const aspect = width / Math.max(1, height);
    const wide = width >= 1024;
    const side = mirrored ? -1 : 1;
    const distance = wide ? (aspect < 1.6 ? 14.5 : 13.5) : aspect < 0.7 ? 21 : 15;
    const start = new THREE.Vector3(0.36 * side, 0, 1).normalize().multiplyScalar(distance).setY(wide ? 2 : 2.4);
    return {
      wide,
      path: new THREE.CatmullRomCurve3([start, new THREE.Vector3(1.6 * side, 3.4, 6.5), new THREE.Vector3(0, 3.1, 0), new THREE.Vector3(0, 1.8, GATE_Z), new THREE.Vector3(0, 1.8, -13)]),
    };
  }, [width, height, mirrored]);

  const daylight = useRef<THREE.MeshBasicMaterial>(null);
  useLayoutEffect(() => { current.current = still ? 0 : sectionProgress(section.current); }, [section, still]);

  useFrame((state, delta) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    current.current = THREE.MathUtils.damp(current.current, still ? 0 : sectionProgress(section.current), 7, Math.min(delta, 0.05));
    const p = smooth(current.current, 0.02, 0.95);
    path.getPoint(p, camera.position);
    lookFrom.set(0, wide ? 2 : 1.5, 0);
    lookTo.set(0, 1.9, -22);
    camera.lookAt(lookFrom.lerp(lookTo, smooth(p, 0.12, 0.7)));
    // Moves the car to the right of the text, or below it on a phone, and back to the centre while scrolling.
    const shift = 1 - smooth(p, 0.05, 0.5);
    camera.setViewOffset(width, height, wide ? width * (mirrored ? 0.2 : -0.2) * shift : 0, (wide ? 0 : -height * 0.2) * shift, width, height);
    if (daylight.current) daylight.current.color.set("#F2F2F2").multiplyScalar(smooth(p, 0.12, 0.6));
  });

  // The white showroom that waits behind the symbol. It lights up as the camera comes closer.
  return (
    <mesh position={[0, 5, -16]} visible={!still}>
      <planeGeometry args={[60, 14]} />
      <meshBasicMaterial ref={daylight} color="#000000" toneMapped={false} fog={false} blending={THREE.AdditiveBlending} transparent />
    </mesh>
  );
}

export default function HeroScene({ section, active, reducedMotion, mirrored, onReady }: {
  section: RefObject<HTMLElement | null>;
  active: boolean;
  reducedMotion: boolean;
  mirrored: boolean;
  onReady: () => void;
}) {
  const [detailed, setDetailed] = useState(() => !window.matchMedia("(max-width: 767px)").matches && (navigator.hardwareConcurrency ?? 8) > 4);
  const [dpr, setDpr] = useState(1.5);
  const motion = useRef<Motion>({ arrival: 0 });
  const slower = () => { setDpr(1); setDetailed(false); };

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, dpr]}
      camera={{ fov: 28, near: 0.1, far: 90, position: [4, 2, 11] }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.3 }}
      aria-hidden="true"
      style={{ touchAction: "pan-y", cursor: "grab" }}
    >
      <color attach="background" args={[BLACK]} />
      <fog attach="fog" args={[BLACK, 16, 36]} />
      <PerformanceMonitor onDecline={slower} onFallback={slower} />
      <CameraPath section={section} still={reducedMotion} mirrored={mirrored} />
      <StudioLights />
      <Hall detailed={detailed} mirrored={mirrored} />
      <Suspense fallback={null}>
        <Gate reducedMotion={reducedMotion} />
        <Car mirrored={mirrored} reducedMotion={reducedMotion} motionRef={motion} />
        <Ready onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

/** Mounts with the car, once its file has arrived. */
function Ready({ onReady }: { onReady: () => void }) {
  useGLTF(SHOWROOM_CAR);
  useEffect(() => {
    onReady();
    // Fetched now, so that the next section is ready when the visitor gets there.
    useGLTF.preload(SCALE_VEHICLES);
  }, [onReady]);
  return null;
}
