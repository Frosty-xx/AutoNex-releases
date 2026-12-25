"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { SCALE_VEHICLES } from "@/lib/models";

export type VehicleName =
  | "car-sedan" | "car-suv" | "car-hatchback" | "car-pickup" | "car-convertible" | "car-wagon" | "van-delivery"
  | "motorcycle-sport" | "motorcycle-cruiser";

export const CLAY = "#F5F5F5";

const matte = (color: string, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
/** Shared by every model, like the parts of an architect's scale model. */
const PARTS: Record<string, THREE.Material> = {
  glass: matte("#3D3D3D", 0.25),
  metal: matte("#B8B8B8", 0.5),
  dark: matte("#2E2E2E"),
  tail: matte("#6B6B6B"),
};

/** A vehicle of the scale model, looking towards +z, in real metres. Its paint is its own, so that it can change colour. */
export default function ScaleVehicle({ name, paint }: { name: VehicleName; paint?: THREE.Material }) {
  const { nodes } = useGLTF(SCALE_VEHICLES);
  const model = useMemo(() => {
    const root = nodes[name].clone(true);
    const own = paint ?? matte(CLAY);
    root.position.set(0, 0, 0);
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.material = PARTS[(mesh.material as THREE.Material).name] ?? own;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    });
    return root;
  }, [nodes, name, paint]);
  return <primitive object={model} />;
}
