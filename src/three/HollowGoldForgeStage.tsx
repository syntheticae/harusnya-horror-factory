import React, { useMemo } from "react";
import * as THREE from "three";
import { getGoldCertiTexture } from "./proceduralTextures";

export type HollowGoldForgeStageProps = {
  frame: number;
  baseFrame: number;
  visible?: boolean;
};

export const HollowGoldForgeStage: React.FC<HollowGoldForgeStageProps> = ({
  frame,
  baseFrame,
  visible = true,
}) => {
  const sealedTex = useMemo(() => getGoldCertiTexture("sealedFront"), []);

  // Build left-half [0..0.5] and right-half [0.5..1] UV PlaneGeometries so 25g bar splits cleanly in two
  const { leftFaceGeo, rightFaceGeo } = useMemo(() => {
    const lGeo = new THREE.PlaneGeometry(0.145, 0.46, 1, 1);
    const lUv = lGeo.attributes.uv;
    lUv.setXY(0, 0, 1);
    lUv.setXY(1, 0.5, 1);
    lUv.setXY(2, 0, 0);
    lUv.setXY(3, 0.5, 0);
    lUv.needsUpdate = true;

    const rGeo = new THREE.PlaneGeometry(0.145, 0.46, 1, 1);
    const rUv = rGeo.attributes.uv;
    rUv.setXY(0, 0.5, 1);
    rUv.setXY(1, 1, 1);
    rUv.setXY(2, 0.5, 0);
    rUv.setXY(3, 1, 0);
    rUv.needsUpdate = true;
    return { leftFaceGeo: lGeo, rightFaceGeo: rGeo };
  }, []);

  const localF = Math.max(0, frame - baseFrame);
  // Two thin outer gold plating shells crack symmetrically outward
  const splitProgress = Math.min(1.0, Math.max(0.16, localF / 110));
  const shellOffset = 0.08 + splitProgress * 0.115 + Math.sin(frame * 0.15) * 0.008;
  const pulseIntensity = 3.8 + Math.sin(frame * 0.28) * 0.65;
  const coreSpinY = Math.sin(frame * 0.05) * 0.16;

  return (
    <group visible={visible}>
      {/* Crimson-Ember Shadow Forge Lighting + Cool Metallic Front Fill */}
      <ambientLight intensity={0.56} color="#585a68" />
      <directionalLight position={[-0.45, 1.6, 2.3]} intensity={1.65} color="#fde68a" />
      <pointLight
        position={[0, 1.55, -1.15]}
        intensity={pulseIntensity * 1.28}
        distance={6.5}
        decay={1.2}
        color="#ff2e3c"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <pointLight position={[-0.58, 1.60, 1.35]} intensity={1.45} distance={4.5} color="#94a3b8" />

      {/* Contrasting Deep Crimson-Ember Forge Backdrop */}
      <mesh position={[0, 1.45, -1.68]}>
        <planeGeometry args={[3.8, 3.4]} />
        <meshStandardMaterial
          color="#591119"
          emissive="#450a11"
          emissiveIntensity={0.85}
          roughness={0.9}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <planeGeometry args={[5.0, 5.0]} />
        <meshStandardMaterial color="#12080a" roughness={0.68} />
      </mesh>

      {/* Subtle Dark Iron Forge Anvil Pedestal Below Ingot */}
      <mesh position={[0, 0.42, -0.08]} castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.48, 0.72, 16]} />
        <meshStandardMaterial color="#171920" roughness={0.75} metalness={0.45} />
      </mesh>

      {/* LOOMING SHADOW COUNTERFEITER BEHIND FORGE (head at y=1.96 above cracked ingot) */}
      <group position={[0, 0.0, -0.82]}>
        {/* Cloaked coat torso */}
        <mesh position={[0, 0.92, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.38, 1.72, 20]} />
          <meshStandardMaterial color="#09070a" roughness={0.92} />
        </mesh>
        {/* Broad shadow shoulders */}
        <mesh position={[0, 1.62, 0]} scale={[1.38, 0.48, 0.72]} castShadow>
          <sphereGeometry args={[0.25, 18, 14]} />
          <meshStandardMaterial color="#09070a" roughness={0.92} />
        </mesh>
        {/* Looming Claws Flanking the Cracked Ingot */}
        {([-1, 1] as const).map((side) => (
          <group
            key={`arm_${side}`}
            position={[side * 0.30, 1.44, 0.14]}
            rotation={[-1.08, -side * 0.24, side * 0.14]}
          >
            <mesh castShadow>
              <cylinderGeometry args={[0.062, 0.048, 0.46, 14]} />
              <meshStandardMaterial color="#09070a" roughness={0.92} />
            </mesh>
            <mesh position={[0, -0.24, 0.02]}>
              <sphereGeometry args={[0.052, 12, 10]} />
              <meshStandardMaterial color="#0b080d" roughness={0.9} />
            </mesh>
          </group>
        ))}

        {/* Head sphere (r = 0.190) & crimson-amber slitted eyes strictly OUTSIDE radius (z = 0.196) */}
        <group position={[0, 1.96, 0.02]}>
          <mesh>
            <sphereGeometry args={[0.190, 18, 14]} />
            <meshStandardMaterial color="#070609" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.04, -0.025]}>
            <sphereGeometry args={[0.232, 18, 14, Math.PI * 0.72, Math.PI * 1.56, 0, Math.PI * 0.68]} />
            <meshStandardMaterial color="#0a080d" roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
          {([-1, 1] as const).map((side) => (
            <mesh key={`feye_${side}`} position={[side * 0.062, 0.012, 0.196]} rotation={[0, 0, -side * 0.14]}>
              <boxGeometry args={[0.046, 0.011, 0.010]} />
              <meshBasicMaterial color="#ff4757" />
            </mesh>
          ))}
        </group>
      </group>

      {/* MONUMENTAL FLOATING 25G GOLD BAR CRACKING APART TO EXPOSE DULL IRON CORE */}
      <group position={[0, 1.32, -0.08]} rotation={[-0.08, coreSpinY, 0]}>
        {/* Dark Charcoal Ferromagnetic Iron Core Revealed Inside */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.44, 0.095]} />
          <meshStandardMaterial color="#343a46" roughness={0.82} metalness={0.45} />
        </mesh>
        {/* Brushed Iron Split Seam Accent */}
        <mesh position={[0, 0, 0.049]}>
          <boxGeometry args={[0.022, 0.43, 0.008]} />
          <meshBasicMaterial color="#ff4757" />
        </mesh>

        {/* Left & Right Thin Gold Foil Shells Cracking Symmetrically Outward */}
        <group position={[-shellOffset, 0, 0.024]} rotation={[0, -0.26, 0.06]}>
          <mesh castShadow>
            <boxGeometry args={[0.16, 0.48, 0.016]} />
            <meshStandardMaterial color="#eab308" roughness={0.28} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0, 0.010]} geometry={leftFaceGeo}>
            <meshStandardMaterial map={sealedTex} roughness={0.76} />
          </mesh>
        </group>

        <group position={[shellOffset, 0, 0.024]} rotation={[0, 0.26, -0.06]}>
          <mesh castShadow>
            <boxGeometry args={[0.16, 0.48, 0.016]} />
            <meshStandardMaterial color="#eab308" roughness={0.28} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0, 0.010]} geometry={rightFaceGeo}>
            <meshStandardMaterial map={sealedTex} roughness={0.76} />
          </mesh>
        </group>

        {/* Pulsing Crimson Magnetic Field Rings Around Iron Core */}
        {[0, 1].map((idx) => {
          const ringScale = 0.85 + ((frame * 0.03 + idx * 0.5) % 1) * 0.55;
          return (
            <mesh
              key={`mring_${idx}`}
              position={[0, 0, 0.06]}
              scale={[ringScale, ringScale * 1.25, 1]}
            >
              <ringGeometry args={[0.24, 0.258, 28]} />
              <meshBasicMaterial
                color="#ff3b4d"
                transparent
                opacity={0.48}
                side={THREE.DoubleSide}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};
