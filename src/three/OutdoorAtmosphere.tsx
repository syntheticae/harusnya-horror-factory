import React, { useMemo } from "react";
import * as THREE from "three";
import { getSoftFogTexture } from "./outdoorTextures";

export type OutdoorPalette = {
  background: string;
  fogColor: string;
  fogDensity: number;
  keyColor: string;
  keyIntensity: number;
  rimColor: string;
  rimIntensity: number;
  fillColor: string;
  fillIntensity: number;
  ambientIntensity: number;
};

export const OUTDOOR_PALETTES = {
  P1_MOONLIGHT: {
    background: "#070d18",
    fogColor: "#0b1628",
    fogDensity: 0.14,
    keyColor: "#b8d4ff",
    keyIntensity: 1.55,
    rimColor: "#7dd3fc",
    rimIntensity: 1.6,
    fillColor: "#94a3b8",
    fillIntensity: 0.95,
    ambientIntensity: 0.42,
  },
  P2_AMBER_RAIN: {
    background: "#090705",
    fogColor: "#171008",
    fogDensity: 0.11,
    keyColor: "#f59e0b",
    keyIntensity: 1.9,
    rimColor: "#60a5fa",
    rimIntensity: 1.35,
    fillColor: "#cbd5e1",
    fillIntensity: 1.0,
    ambientIntensity: 0.44,
  },
  P3_TEAL_FLUORESCENT: {
    background: "#040d0c",
    fogColor: "#081c19",
    fogDensity: 0.1,
    keyColor: "#99f6e4",
    keyIntensity: 1.65,
    rimColor: "#fbbf24",
    rimIntensity: 1.4,
    fillColor: "#cbd5e1",
    fillIntensity: 0.95,
    ambientIntensity: 0.42,
  },
  P4_SEPIA_NOIR: {
    background: "#0f0a06",
    fogColor: "#1c140c",
    fogDensity: 0.09,
    keyColor: "#ffd8a8",
    keyIntensity: 1.8,
    rimColor: "#94a3b8",
    rimIntensity: 1.2,
    fillColor: "#e2e8f0",
    fillIntensity: 0.9,
    ambientIntensity: 0.45,
  },
  P5_TWILIGHT_DUSK: {
    background: "#161224",
    fogColor: "#241b35",
    fogDensity: 0.08,
    keyColor: "#fb923c",
    keyIntensity: 1.7,
    rimColor: "#a5b4fc",
    rimIntensity: 1.4,
    fillColor: "#cbd5e1",
    fillIntensity: 0.95,
    ambientIntensity: 0.46,
  },
} as const satisfies Record<string, OutdoorPalette>;

function deterministicSeed(idx: number, salt: number): number {
  const s = Math.sin((idx + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export type RainParticlesProps = {
  frame: number;
  count?: number;
  areaWidth?: number;
  areaDepth?: number;
  height?: number;
  speed?: number;
  opacity?: number;
  color?: string;
  centerZ?: number;
};

export const RainParticles: React.FC<RainParticlesProps> = ({
  frame,
  count = 32,
  areaWidth = 2.4,
  areaDepth = 3.8,
  height = 3.6,
  speed = 0.24,
  opacity = 0.3,
  color = "#bae6fd",
  centerZ = 0.2,
}) => {
  const drops = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: (deterministicSeed(i, 1) - 0.5) * areaWidth,
      ySeed: deterministicSeed(i, 2) * height,
      z: centerZ + (deterministicSeed(i, 3) - 0.5) * areaDepth,
      len: 0.18 + deterministicSeed(i, 4) * 0.14,
      speedMul: 0.85 + deterministicSeed(i, 5) * 0.35,
    }));
  }, [count, areaWidth, areaDepth, height, centerZ]);

  return (
    <group>
      {drops.map((d, idx) => {
        const y = ((d.ySeed - frame * speed * d.speedMul) % height + height) % height;
        return (
          <mesh key={idx} position={[d.x, y, d.z]} rotation={[0, 0, -0.09]}>
            <planeGeometry args={[0.008, d.len]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={opacity}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export type DriftingFogLayersProps = {
  frame: number;
  color?: string;
  opacity?: number;
  yOffset?: number;
};

export const DriftingFogLayers: React.FC<DriftingFogLayersProps> = ({
  frame,
  color = "#cbd5e1",
  opacity = 0.15,
  yOffset = 0,
}) => {
  const fogTex = useMemo(() => getSoftFogTexture(), []);
  const layers = [
    { z: -1.4, y: 0.48 + yOffset, w: 4.8, h: 1.8, amp: 0.36, freq: 0.022, phase: 0.0, op: opacity },
    { z: -3.2, y: 0.72 + yOffset, w: 6.4, h: 2.3, amp: 0.5, freq: 0.017, phase: 1.8, op: opacity * 0.9 },
    { z: -5.5, y: 1.05 + yOffset, w: 8.6, h: 3.1, amp: 0.42, freq: 0.013, phase: 3.4, op: opacity * 0.78 },
  ];

  return (
    <group>
      {layers.map((l, idx) => (
        <mesh
          key={idx}
          position={[Math.sin(frame * l.freq + l.phase) * l.amp, l.y, l.z]}
        >
          <planeGeometry args={[l.w, l.h]} />
          <meshBasicMaterial
            map={fogTex}
            color={color}
            transparent
            opacity={l.op}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
};

export type VolumetricLightConeProps = {
  position?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  height?: number;
  topRadius?: number;
  bottomRadius?: number;
  opacity?: number;
};

export const VolumetricLightCone: React.FC<VolumetricLightConeProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = "#fef08a",
  height = 2.4,
  topRadius = 0.06,
  bottomRadius = 0.75,
  opacity = 0.11,
}) => {
  return (
    <mesh position={position} rotation={rotation}>
      <cylinderGeometry args={[topRadius, bottomRadius, height, 24, 1, true]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

export type MoonBackdropProps = {
  position?: [number, number, number];
  color?: string;
  moonRadius?: number;
};

export const MoonBackdrop: React.FC<MoonBackdropProps> = ({
  position = [0.42, 2.85, -8.2],
  color = "#dbeafe",
  moonRadius = 0.48,
}) => {
  return (
    <group position={position}>
      <mesh>
        <circleGeometry args={[moonRadius, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.42}
          roughness={0.9}
        />
      </mesh>
      <mesh position={[0, 0, -0.05]}>
        <circleGeometry args={[moonRadius * 1.9, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.1}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};
