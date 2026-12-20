import React, { useMemo } from "react";
import * as THREE from "three";
import { getAgedWallTexture, getClayBumpTexture, getWoodPlankTexture } from "./proceduralTextures";

export type ShadowCollectorStageProps = {
  frame: number;
  knockBaseFrame: number;
  visible?: boolean;
};

export const ShadowCollectorStage: React.FC<ShadowCollectorStageProps> = ({
  frame,
  knockBaseFrame,
  visible = true,
}) => {
  const clayBump = useMemo(() => getClayBumpTexture(), []);
  const woodTex = useMemo(() => getWoodPlankTexture(3, 3), []);
  const wallTex = useMemo(() => getAgedWallTexture(), []);

  const coatGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.32, 0.02),
      new THREE.Vector2(0.28, 0.42),
      new THREE.Vector2(0.23, 0.86),
      new THREE.Vector2(0.26, 1.18),
      new THREE.Vector2(0.20, 1.30),
      new THREE.Vector2(0.11, 1.34),
      new THREE.Vector2(0.0, 1.34),
    ];
    return new THREE.LatheGeometry(pts, 24);
  }, []);

  const coatMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#090b0e",
        roughness: 0.88,
        bumpMap: clayBump,
        bumpScale: 0.008,
      }),
    [clayBump]
  );

  // Sync hand knock motion to the 3 audio knocks (~0.14s / +4f, 0.58s / +17f, 1.04s / +31f)
  const localF = frame - knockBaseFrame;
  const knockImpact =
    Math.exp(-Math.pow((localF - 5) / 3.2, 2)) +
    Math.exp(-Math.pow((localF - 18) / 3.2, 2)) +
    Math.exp(-Math.pow((localF - 32) / 3.2, 2));
  const doorShake = knockImpact * 0.025;
  const armKnockZ = knockImpact * 0.12;
  const bulbFlicker = Math.sin(frame * 0.72) > 0.88 ? 2.4 : 4.8;
  const eyePulse = 2.4 + Math.sin(frame * 0.25) * 0.45;

  const dustSeeds = useMemo(
    () => [
      [-0.24, 0.48, 0.22],
      [0.20, 0.65, 0.14],
      [-0.12, 1.08, -0.08],
      [0.28, 1.32, 0.08],
      [-0.28, 1.54, 0.24],
      [0.14, 0.34, 0.36],
    ],
    []
  );

  return (
    <group visible={visible}>
      {/* DARK BEDROOM AMBIENT + CLEAR DOORWAY MOONLIGHT + HARSH CRIMSON CORRIDOR BACKLIGHT */}
      <ambientLight intensity={0.54} color="#405468" />
      <directionalLight position={[-0.6, 1.6, 2.2]} intensity={1.65} color="#a8bfd4" />
      <pointLight
        position={[0.08, 1.68, -1.05]}
        intensity={bulbFlicker * 1.35}
        distance={6.0}
        decay={1.2}
        color="#ff2a3c"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <pointLight position={[0.0, 0.72, 0.85]} intensity={2.4} distance={4.0} color="#64748b" />

      {/* FLOOR & BEDROOM WALLS FRAMING NARROW CRACKED DOORWAY */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[5.5, 5.5]} />
        <meshStandardMaterial map={woodTex} color="#3a2f28" roughness={0.78} />
      </mesh>
      {/* Bright Crimson Corridor Wall Behind Open Crack for Unmistakable Silhouette */}
      <mesh position={[0.1, 1.3, -1.55]}>
        <planeGeometry args={[2.2, 2.8]} />
        <meshStandardMaterial color="#5b1119" emissive="#450a11" emissiveIntensity={0.6} roughness={0.85} />
      </mesh>
      {/* Corridor floor strip catching red light */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.04, 0.005, -0.85]}>
        <planeGeometry args={[1.05, 1.4]} />
        <meshStandardMaterial color="#58121b" roughness={0.6} />
      </mesh>

      {/* Left & Right Bedroom Wall Panels around Doorframe */}
      <mesh position={[-1.44, 1.5, -0.35]} receiveShadow>
        <boxGeometry args={[2.0, 3.0, 0.14]} />
        <meshStandardMaterial map={wallTex} color="#2c3a40" roughness={0.88} />
      </mesh>
      <mesh position={[1.44, 1.5, -0.35]} receiveShadow>
        <boxGeometry args={[2.0, 3.0, 0.14]} />
        <meshStandardMaterial map={wallTex} color="#2c3a40" roughness={0.88} />
      </mesh>
      <mesh position={[0, 2.55, -0.35]} receiveShadow>
        <boxGeometry args={[0.96, 0.9, 0.14]} />
        <meshStandardMaterial map={wallTex} color="#2c3a40" roughness={0.88} />
      </mesh>

      {/* Door Frame Posts */}
      {[-0.45, 0.45].map((dx, idx) => (
        <mesh key={idx} position={[dx, 1.05, -0.35]} castShadow>
          <boxGeometry args={[0.06, 2.1, 0.18]} />
          <meshStandardMaterial map={woodTex} color="#4e3424" roughness={0.76} />
        </mesh>
      ))}

      {/* Wooden Bedroom Door Leaf Swung Slightly Open (hinged at left x=-0.42) */}
      <group position={[-0.42, 0, -0.35]} rotation={[0, 0.62 - doorShake, 0]}>
        <mesh position={[0.42, 1.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.84, 2.08, 0.05]} />
          <meshStandardMaterial map={woodTex} color="#583a28" roughness={0.74} />
        </mesh>
        {/* Brass Door Handle */}
        <mesh position={[0.74, 0.96, 0.04]}>
          <sphereGeometry args={[0.028, 12, 10]} />
          <meshStandardMaterial color="#d4af37" roughness={0.35} metalness={0.8} />
        </mesh>
      </group>

      {/* Crimson Warning Chain Bars Pulsing in Red Corridor Behind */}
      {[0.45, 0.95, 1.45].map((cy, idx) => (
        <mesh key={idx} position={[0.05, cy, -1.25]}>
          <boxGeometry args={[1.1, 0.03, 0.03]} />
          <meshStandardMaterial
            color="#ff3b4d"
            emissive="#ff2a3c"
            emissiveIntensity={1.6}
            roughness={0.3}
          />
        </mesh>
      ))}

      {/* Floating Crimson Dust Motes */}
      {dustSeeds.map(([dx, dy, dz], idx) => (
        <mesh
          key={`dm_${idx}`}
          position={[
            dx + Math.sin(frame * 0.05 + idx) * 0.05,
            dy + ((frame * 0.005 + idx * 0.14) % 0.4),
            dz,
          ]}
        >
          <sphereGeometry args={[0.011, 8, 6]} />
          <meshBasicMaterial color="#fda4af" transparent opacity={0.45} />
        </mesh>
      ))}

      {/* TALL LOOMING 3D SHADOW ENTITY IN THE CRACKED DOORWAY */}
      <group position={[0.14, 0, -0.60]}>
        <mesh geometry={coatGeo} material={coatMat} castShadow receiveShadow />

        {/* Knocking Arm Reaching Toward Door Leaf */}
        <group position={[-0.22, 1.15, 0.04]} rotation={[-1.12, -0.22, 0.08]}>
          <mesh material={coatMat} castShadow>
            <sphereGeometry args={[0.068, 14, 12]} />
          </mesh>
          <mesh position={[0, -0.18 - armKnockZ * 0.2, 0]} material={coatMat} castShadow>
            <cylinderGeometry args={[0.062, 0.050, 0.40, 14]} />
          </mesh>
          <mesh position={[0, -0.40, armKnockZ]} material={coatMat} castShadow>
            <sphereGeometry args={[0.046, 12, 10]} />
          </mesh>
        </group>

        {/* Shadowed Neck & Dark Cloaked Head with Glowing Crimson Eyes */}
        <mesh position={[0, 1.38, 0.01]} material={coatMat} castShadow>
          <cylinderGeometry args={[0.082, 0.105, 0.16, 16]} />
        </mesh>
        <group position={[0, 1.60, 0.02]} rotation={[0.08, -0.14, 0]}>
          <mesh material={coatMat} scale={[0.92, 1.04, 0.92]} castShadow>
            <sphereGeometry args={[0.215, 20, 16]} />
          </mesh>
          {/* Hood Rim Over Brow */}
          <mesh position={[0, 0.14, 0.10]} rotation={[0.25, 0, Math.PI / 2]} material={coatMat}>
            <capsuleGeometry args={[0.055, 0.24, 8, 12]} />
          </mesh>

          {/* Piercing Glowing Crimson Eyes */}
          {([-1, 1] as const).map((side) => (
            <mesh key={`se_${side}`} position={[side * 0.072, 0.01, 0.188]}>
              <sphereGeometry args={[0.018, 12, 10]} />
              <meshStandardMaterial
                color="#ffe4e6"
                emissive="#ff2a3c"
                emissiveIntensity={eyePulse}
                roughness={0.15}
              />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
