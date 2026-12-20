import React, { useMemo } from "react";
import * as THREE from "three";
import {
  getCheckeredTileTexture,
  getRainyNightWindowTexture,
} from "./proceduralTextures";

export type AtmGhostMirrorStageProps = {
  frame: number;
  tapBaseFrame: number;
  visible?: boolean;
};

export const AtmGhostMirrorStage: React.FC<AtmGhostMirrorStageProps> = ({
  frame,
  tapBaseFrame,
  visible = true,
}) => {
  const tileTex = useMemo(() => getCheckeredTileTexture(), []);
  const rainGlassTex = useMemo(() => getRainyNightWindowTexture(), []);

  const coatGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.30, 0.02),
      new THREE.Vector2(0.26, 0.42),
      new THREE.Vector2(0.22, 0.88),
      new THREE.Vector2(0.25, 1.18),
      new THREE.Vector2(0.19, 1.29),
      new THREE.Vector2(0.11, 1.33),
      new THREE.Vector2(0.0, 1.33),
    ];
    return new THREE.LatheGeometry(pts, 22);
  }, []);

  // Match the 3 wet glass taps from ep05_sfx_glass_tap.wav (~0.14s/+4f, 0.56s/+17f, 0.98s/+29f)
  const localF = frame - tapBaseFrame;
  const tapImpact =
    Math.exp(-Math.pow((localF - 4) / 3.0, 2)) +
    Math.exp(-Math.pow((localF - 17) / 3.0, 2)) +
    Math.exp(-Math.pow((localF - 29) / 3.0, 2));

  const handReachZ = -0.34 + tapImpact * 0.14;
  const flickerIntensity = Math.sin(frame * 0.85) > 0.84 ? 1.8 : 4.2;
  const lensPulse = 0.7 + 0.5 * Math.sin(frame * 0.42);

  return (
    <group visible={visible}>
      {/* ATM BOOTH INTERIOR FILL + ILLUMINATED WET NIGHT STREET BACKDROP FOR CRISP SILHOUETTE */}
      <ambientLight intensity={0.56} color="#4d687d" />
      <directionalLight position={[-0.5, 1.6, 2.2]} intensity={1.65} color="#b7d2e8" />
      {/* Contrasting midnight blue-cyan streetlamp glow behind silhouette */}
      <pointLight
        position={[0.05, 1.72, -1.35]}
        intensity={flickerIntensity * 1.45}
        distance={6.5}
        decay={1.2}
        color="#38bdf8"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      {/* Red ATM reflection accent */}
      <pointLight position={[-0.45, 1.25, 0.45]} intensity={2.2} distance={3.2} color="#ef4444" />

      {/* Wet Booth Tiled Floor & Exterior Rainy Pavement */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[5.5, 5.5]} />
        <meshStandardMaterial map={tileTex} color="#374350" roughness={0.48} />
      </mesh>

      {/* Contrasting Midnight Wet Alley Wall + Distant Streetlamp Glow */}
      <mesh position={[0, 1.35, -1.78]}>
        <planeGeometry args={[3.4, 3.0]} />
        <meshStandardMaterial
          color="#1d354f"
          emissive="#11273d"
          emissiveIntensity={0.68}
          roughness={0.85}
        />
      </mesh>
      <mesh position={[-0.44, 1.98, -1.72]}>
        <sphereGeometry args={[0.085, 12, 10]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>

      {/* ATM Glass Booth Frame + Partition Glass */}
      <group position={[0, 1.2, -0.18]}>
        {/* Aluminum Mullions */}
        {[-0.52, 0.52].map((mx, idx) => (
          <mesh key={idx} position={[mx, 0, 0]} castShadow>
            <boxGeometry args={[0.075, 2.5, 0.08]} />
            <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.65} />
          </mesh>
        ))}
        <mesh position={[0, 1.18, 0]}>
          <boxGeometry args={[1.12, 0.09, 0.08]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.6} />
        </mesh>
        <mesh position={[0, -0.62, 0]}>
          <boxGeometry args={[1.08, 0.06, 0.07]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.6} />
        </mesh>

        {/* Rain-Streaked Glass Pane */}
        <mesh position={[0, 0.25, 0]}>
          <planeGeometry args={[0.98, 2.0]} />
          <meshPhysicalMaterial
            map={rainGlassTex}
            color="#a5c4d8"
            transparent
            opacity={0.26}
            roughness={0.18}
            metalness={0.08}
          />
        </mesh>

        {/* Glass Tap Ripple Ring */}
        {tapImpact > 0.15 && (
          <mesh position={[-0.14, 0.12, 0.015]} scale={[1 + tapImpact * 1.4, 1 + tapImpact * 1.4, 1]}>
            <ringGeometry args={[0.04, 0.055, 24]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={tapImpact * 0.55} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>

      {/* OMINOUS SILHOUETTE WATCHING OUTSIDE THE RAINY ATM GLASS */}
      <group position={[0.06, 0.12, -0.68]}>
        <mesh geometry={coatGeo} castShadow>
          <meshStandardMaterial color="#070a0f" roughness={0.86} />
        </mesh>
        {/* Collar/Neck bridge sealing sphere head seamlessly to coat */}
        <mesh position={[0, 1.37, 0]}>
          <cylinderGeometry args={[0.12, 0.16, 0.14, 16]} />
          <meshStandardMaterial color="#070a0f" roughness={0.86} />
        </mesh>
        {/* Tall Hooded Head */}
        <mesh position={[0, 1.49, 0.02]} castShadow>
          <sphereGeometry args={[0.195, 18, 16]} />
          <meshStandardMaterial color="#070a0f" roughness={0.85} />
        </mesh>
        {/* Pale Unblinking Slit Eyes positioned outside sphere surface (+0.192z) */}
        {([-1, 1] as const).map((side) => (
          <mesh key={side} position={[side * 0.056, 1.50, 0.194]}>
            <sphereGeometry args={[0.015, 10, 8]} />
            <meshBasicMaterial color="#f1f5f9" />
          </mesh>
        ))}
        {/* Arm Reaching & Tapping Wet Glass */}
        <group position={[-0.22, 1.14, 0.12]} rotation={[-0.65, 0.10, 0.05]}>
          <mesh position={[0, -0.15, 0]}>
            <cylinderGeometry args={[0.055, 0.045, 0.30, 14]} />
            <meshStandardMaterial color="#0a0d13" roughness={0.85} />
          </mesh>
          <group position={[0, -0.30, 0.14]} rotation={[-0.78, 0, 0]}>
            <mesh position={[0, -0.13, 0]}>
              <cylinderGeometry args={[0.044, 0.036, 0.26, 12]} />
              <meshStandardMaterial color="#0a0d13" roughness={0.85} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Pale Hand & Fingers Pressing Against Exterior Glass */}
      <group position={[-0.14, 1.32, handReachZ]}>
        <mesh scale={[0.9, 1.15, 0.45]}>
          <sphereGeometry args={[0.046, 14, 12]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.72} />
        </mesh>
        {[-0.024, -0.008, 0.009, 0.025].map((fx, i) => (
          <mesh key={i} position={[fx, 0.052, 0.008]} rotation={[0.12, 0, 0]}>
            <capsuleGeometry args={[0.009, 0.052, 6, 8]} />
            <meshStandardMaterial color="#9fb0c4" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* BLINKING RED PINHOLE CAMERA MOUNTED ON RIGHT MULLION OF ATM BOOTH */}
      <group position={[0.28, 1.66, -0.09]}>
        {/* Mounting bracket extending from booth mullion frame */}
        <mesh position={[0.10, 0, -0.02]}>
          <boxGeometry args={[0.18, 0.024, 0.024]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.6} />
        </mesh>
        {/* Matte dark spy housing */}
        <mesh>
          <boxGeometry args={[0.095, 0.042, 0.055]} />
          <meshStandardMaterial color="#0f141b" roughness={0.5} metalness={0.5} />
        </mesh>
        {/* Micro glass lens */}
        <mesh position={[0, 0, 0.028]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.008, 16]} />
          <meshPhysicalMaterial color="#05080d" roughness={0.05} metalness={0.85} clearcoat={1} />
        </mesh>
        {/* Pulsing crimson LED */}
        <mesh position={[0.026, 0.008, 0.029]}>
          <sphereGeometry args={[0.0065, 10, 8]} />
          <meshBasicMaterial color={lensPulse > 0.72 ? "#ff2438" : "#6b0f1a"} />
        </mesh>
        <pointLight
          position={[0.026, 0.008, 0.06]}
          intensity={lensPulse * 0.95}
          distance={0.9}
          color="#ff2438"
        />
      </group>
    </group>
  );
};
