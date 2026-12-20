import React from "react";
import * as THREE from "three";

export type DebtHouseMetaphorStageProps = {
  frame: number;
  baseFrame: number;
  visible?: boolean;
};

export const DebtHouseMetaphorStage: React.FC<DebtHouseMetaphorStageProps> = ({
  frame,
  baseFrame,
  visible = true,
}) => {
  const localF = Math.max(0, frame - baseFrame);
  const fracProg = Math.min(1.0, Math.max(0.15, localF / 120));
  const splitOffset = fracProg * 0.068 + Math.sin(frame * 0.12) * 0.005;
  const underglow = 3.6 + Math.sin(frame * 0.22) * 0.55;
  const keyFloatY = 0.98 + Math.sin(frame * 0.10) * 0.025;
  const houseRotY = 0.16 + Math.sin(frame * 0.03) * 0.08;

  return (
    <group visible={visible}>
      {/* Dark-Thriller Burgundy/Gold Rim Lighting (No Cliche Ghost Eyes) */}
      <ambientLight intensity={0.56} color="#585468" />
      <directionalLight position={[-0.55, 1.85, 2.25]} intensity={1.75} color="#fde68a" />
      <pointLight
        position={[0, 0.55, 0.35]}
        intensity={underglow}
        distance={6.2}
        decay={1.2}
        color="#ff2a3c"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <pointLight position={[0.6, 1.95, 1.1]} intensity={1.35} distance={4.5} color="#cbd5e1" />

      {/* Contrasting Deep Burgundy-Noir Backdrop & Obsidian Floor */}
      <mesh position={[0, 1.45, -1.68]}>
        <planeGeometry args={[3.8, 3.4]} />
        <meshStandardMaterial
          color="#450a14"
          emissive="#2d060d"
          emissiveIntensity={0.82}
          roughness={0.9}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <planeGeometry args={[5.0, 5.0]} />
        <meshStandardMaterial color="#0c080a" roughness={0.68} />
      </mesh>

      {/* Dark Chasm Pedestal Ring Underneath Cracked Villa */}
      <mesh position={[0, 0.14, -0.10]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.52, 32]} />
        <meshBasicMaterial color="#dc2626" transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>

      {/* STYLIZED ARCHITECTURAL Rp 4M LUXURY VILLA FRACTURING UNDER DEBT CHAINS */}
      <group position={[0, 1.34, -0.10]} rotation={[0.10, houseRotY, 0]}>
        {/* Crimson Fault Fracture Core Glowing Inside Split */}
        <mesh position={[0, 0.02, 0.02]}>
          <boxGeometry args={[0.045 + splitOffset * 1.4, 0.34, 0.28]} />
          <meshBasicMaterial color="#ff2e43" />
        </mesh>

        {/* Left Architectural Wing Pulling Outward */}
        <group position={[-splitOffset, 0, 0]} rotation={[0, 0, splitOffset * 0.55]}>
          <mesh position={[-0.14, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.26, 0.34, 0.32]} />
            <meshStandardMaterial color="#27303f" roughness={0.62} metalness={0.18} />
          </mesh>
          {/* Cantilevered Roof Slab */}
          <mesh position={[-0.16, 0.19, 0.01]} castShadow>
            <boxGeometry args={[0.32, 0.036, 0.38]} />
            <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.35} />
          </mesh>
          {/* Glowing Warm Amber Glass Windows */}
          <mesh position={[-0.14, 0.04, 0.164]}>
            <planeGeometry args={[0.17, 0.14]} />
            <meshBasicMaterial color="#fbbf24" />
          </mesh>
          <mesh position={[-0.14, -0.11, 0.164]}>
            <planeGeometry args={[0.17, 0.08]} />
            <meshBasicMaterial color="#f59e0b" />
          </mesh>
        </group>

        {/* Right Architectural Wing Pulling Outward */}
        <group position={[splitOffset, 0, 0]} rotation={[0, 0, -splitOffset * 0.55]}>
          <mesh position={[0.14, 0.03, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.26, 0.40, 0.32]} />
            <meshStandardMaterial color="#1e293b" roughness={0.62} metalness={0.18} />
          </mesh>
          {/* Cantilevered Roof Slab */}
          <mesh position={[0.16, 0.24, 0.01]} castShadow>
            <boxGeometry args={[0.32, 0.036, 0.38]} />
            <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.35} />
          </mesh>
          {/* Panoramic Second Floor Glass */}
          <mesh position={[0.14, 0.08, 0.164]}>
            <planeGeometry args={[0.17, 0.15]} />
            <meshBasicMaterial color="#fbbf24" />
          </mesh>
          <mesh position={[0.14, -0.10, 0.164]}>
            <planeGeometry args={[0.14, 0.09]} />
            <meshBasicMaterial color="#d97706" />
          </mesh>
        </group>

        {/* Heavy Forged Iron Debt Chains Constraining & Pulling House Downward */}
        {[
          { rot: [0.35, 0.2, 0.58] as [number, number, number], r: 0.39 },
          { rot: [-0.32, -0.25, -0.52] as [number, number, number], r: 0.42 },
          { rot: [Math.PI / 2 - 0.15, 0, 0.12] as [number, number, number], r: 0.37 },
        ].map((ring, idx) => (
          <mesh key={`dchain_${idx}`} rotation={ring.rot} castShadow>
            <torusGeometry args={[ring.r, 0.022, 10, 32]} />
            <meshStandardMaterial
              color="#33292b"
              emissive="#7f1d1d"
              emissiveIntensity={0.45}
              roughness={0.38}
              metalness={0.82}
            />
          </mesh>
        ))}

        {/* Vertical Anchoring Iron Debt Tension Cables Down Into Chasm */}
        {[-0.22, 0.22].map((cx, ci) => (
          <mesh key={`cable_${ci}`} position={[cx, -0.58, 0]}>
            <cylinderGeometry args={[0.012, 0.014, 0.92, 8]} />
            <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Quiet Luminous Gold Vault Key Floating Clear in Lower-Right Foreground */}
      <group position={[0.19, keyFloatY, 0.26]} rotation={[0.25, -0.35, 0.52]} scale={[0.92, 0.92, 0.92]}>
        <mesh castShadow>
          <torusGeometry args={[0.048, 0.012, 10, 20]} />
          <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={0.55} roughness={0.25} metalness={0.88} />
        </mesh>
        <mesh position={[0, -0.10, 0]} castShadow>
          <cylinderGeometry args={[0.011, 0.011, 0.13, 10]} />
          <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={0.55} roughness={0.25} metalness={0.88} />
        </mesh>
        <mesh position={[0.022, -0.145, 0]}>
          <boxGeometry args={[0.032, 0.022, 0.012]} />
          <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={0.55} roughness={0.25} metalness={0.88} />
        </mesh>
      </group>
    </group>
  );
};
