"use client";

import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import ScaleVehicle, { type VehicleName } from "./scale-vehicle";

const RADIUS = 9.5;

/** A carousel in the first sense of the word: the vehicles stand on a ring that turns to bring one to the front. */
function Ring({ names, position, reducedMotion }: { names: VehicleName[]; position: number; reducedMotion: boolean }) {
  const ring = useRef<THREE.Group>(null);
  const slots = useRef<(THREE.Group | null)[]>([]);
  const shown = useRef(position);
  const slice = (Math.PI * 2) / names.length;
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45 }), []);

  useFrame((state, delta) => {
    shown.current = reducedMotion ? position : THREE.MathUtils.damp(shown.current, position, 6, Math.min(delta, 0.05));
    if (ring.current) ring.current.rotation.y = -shown.current * slice;
    slots.current.forEach((slot, index) => {
      if (!slot) return;
      const away = Math.abs(((((index - shown.current) % names.length) + names.length * 1.5) % names.length) - names.length / 2);
      const near = Math.max(0, 1 - away);
      slot.scale.setScalar(1 + near * 0.22);
      // The one in front turns slowly. The others wait at a three-quarter angle.
      slot.rotation.y = -0.75 + near * (reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.35) * 0.5);
    });
  });

  return (
    <group position-z={-RADIUS}>
      <group ref={ring}>
        {names.map((name, index) => (
          <group key={name} rotation-y={index * slice}>
            <group ref={(group) => { slots.current[index] = group; }} position-z={RADIUS}><ScaleVehicle name={name} paint={paint} /></group>
          </group>
        ))}
      </group>
    </group>
  );
}

function Framing() {
  const { width, height } = useThree((state) => state.size);
  useFrame(({ camera }) => {
    const distance = width / height > 1.5 ? 13.5 : 13.5 * Math.min(1.75, 1.5 / (width / height));
    camera.position.set(0, 2.2 + distance * 0.16, distance);
    camera.lookAt(0, 1.1, 0);
  });
  return null;
}

export default function VehiclesScene({ names, position, active, reducedMotion }: { names: VehicleName[]; position: number; active: boolean; reducedMotion: boolean }) {
  return (
    <Canvas frameloop={active ? "always" : "never"} dpr={[1, 1.5]} camera={{ fov: 30, near: 0.5, far: 80 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.NoToneMapping }} aria-hidden="true">
      {/* Those at the back sink into the red */}
      <fog attach="fog" args={["#E11D2A", 17, 36]} />
      <Framing />
      <Environment resolution={64} frames={1} environmentIntensity={0.5}>
        <color attach="background" args={["#ffd9dc"]} />
        <Lightformer intensity={2} rotation-x={Math.PI / 2} position={[0, 8, 0]} scale={14} />
        <Lightformer intensity={1.4} position={[-8, 3, 6]} scale={[4, 6, 1]} onUpdate={(light) => light.lookAt(0, 0, 0)} />
      </Environment>
      <directionalLight position={[-6, 10, 8]} intensity={1.3} />
      <Suspense fallback={null}>
        <Ring names={names} position={position} reducedMotion={reducedMotion} />
        <ContactShadows position={[0, 0, -RADIUS]} scale={34} blur={1.6} far={3} opacity={0.75} resolution={1024} color="#6d0811" />
      </Suspense>
    </Canvas>
  );
}
