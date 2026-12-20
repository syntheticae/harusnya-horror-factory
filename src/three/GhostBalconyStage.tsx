import React, { useMemo } from "react";
import * as THREE from "three";
import { getAgedWallTexture, getClayBumpTexture, getWoodPlankTexture } from "./proceduralTextures";

export type GhostBalconyStageProps = {
  frame: number;
  visible?: boolean;
};

export const GhostBalconyStage: React.FC<GhostBalconyStageProps> = ({
  frame,
  visible = true,
}) => {
  const clayBump = useMemo(() => getClayBumpTexture(), []);
  const woodTex = useMemo(() => getWoodPlankTexture(3, 3), []);
  const wallTex = useMemo(() => getAgedWallTexture(), []);

  const gownGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.32, 0.02),
      new THREE.Vector2(0.24, 0.30),
      new THREE.Vector2(0.17, 0.60),
      new THREE.Vector2(0.145, 0.80),
      new THREE.Vector2(0.185, 0.93),
      new THREE.Vector2(0.155, 1.02),
      new THREE.Vector2(0.095, 1.08),
      new THREE.Vector2(0.0, 1.08),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  const skinMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#b7c4cc",
        roughness: 0.78,
        bumpMap: clayBump,
        bumpScale: 0.006,
      }),
    [clayBump]
  );

  const gownMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#cdd9e2",
        roughness: 0.86,
        bumpMap: clayBump,
        bumpScale: 0.008,
      }),
    [clayBump]
  );

  const hairMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0b0d10",
        roughness: 0.88,
      }),
    []
  );

  const floatY = Math.sin(frame * 0.085) * 0.032;
  const headTiltZ = Math.sin(frame * 0.045) * 0.06 + 0.14;
  const headPitch = -0.10 + Math.cos(frame * 0.05) * 0.04;
  const lanternSwing = Math.sin(frame * 0.07) * 0.14;
  const eyeGlow = 2.0 + Math.sin(frame * 0.24) * 0.45;

  const mistSeeds = useMemo(
    () => [
      [-0.55, 0.38, 0.35],
      [0.48, 0.52, 0.28],
      [-0.32, 0.92, -0.22],
      [0.62, 1.12, -0.18],
      [-0.68, 1.36, 0.14],
      [0.24, 1.48, -0.35],
      [-0.18, 0.26, 0.55],
      [0.36, 0.82, 0.42],
    ],
    []
  );

  return (
    <group visible={visible}>
      {/* EERIE MOONLIGHT + SWINGING LANTERN HORROR RIG */}
      <ambientLight intensity={0.32} color="#3a5968" />
      <pointLight
        position={[-0.45, 1.38, 0.92]}
        intensity={5.0}
        distance={6.0}
        decay={1.2}
        color="#4de3d8"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <directionalLight position={[1.4, 1.8, -1.3]} intensity={1.7} color="#9be7ff" />
      <directionalLight position={[0.1, 1.4, 1.8]} intensity={0.75} color="#cbd5e1" />

      {/* COLONIAL BALCONY FLOOR & AGED WALL + CRACKED DOUBLE DOORWAY */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[5.5, 5.5]} />
        <meshStandardMaterial map={woodTex} color="#343d44" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.5, -1.15]} receiveShadow>
        <planeGeometry args={[5.2, 3.4]} />
        <meshStandardMaterial map={wallTex} color="#28353a" roughness={0.92} />
      </mesh>
      {/* Tall Haunted French Balcony Doorway Behind Silhouette */}
      <group position={[0, 1.05, -1.06]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.92, 2.1, 0.08]} />
          <meshStandardMaterial color="#181c20" roughness={0.85} />
        </mesh>
        <mesh position={[-0.22, 0, 0.05]} rotation={[0, 0.18, 0]}>
          <boxGeometry args={[0.38, 1.95, 0.04]} />
          <meshStandardMaterial map={woodTex} color="#2b211c" roughness={0.82} />
        </mesh>
        <mesh position={[0.24, 0, 0.08]} rotation={[0, -0.28, 0]}>
          <boxGeometry args={[0.38, 1.95, 0.04]} />
          <meshStandardMaterial map={woodTex} color="#2b211c" roughness={0.82} />
        </mesh>
      </group>

      {/* FOREGROUND LOW WROUGHT-IRON BALCONY RAILING (y <= 0.44 so upper figure stays clear) */}
      <group position={[0, 0, 0.62]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[2.4, 0.045, 0.06]} />
          <meshStandardMaterial color="#14181c" roughness={0.55} metalness={0.65} />
        </mesh>
        {[-0.85, -0.60, -0.35, 0.35, 0.60, 0.85].map((rx, idx) => (
          <mesh key={idx} position={[rx, 0.21, 0]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.42, 10]} />
            <meshStandardMaterial color="#14181c" roughness={0.5} metalness={0.7} />
          </mesh>
        ))}
        {[-1.02, 1.02].map((px, idx) => (
          <mesh key={`post_${idx}`} position={[px, 0.48, 0]} castShadow>
            <boxGeometry args={[0.14, 0.96, 0.14]} />
            <meshStandardMaterial map={wallTex} color="#343f44" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* SWINGING HANGING LANTERN (Right Foreground High) */}
      <group position={[0.58, 1.85, 0.22]} rotation={[0, 0, lanternSwing]}>
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.36, 8]} />
          <meshStandardMaterial color="#1a1d20" roughness={0.5} metalness={0.7} />
        </mesh>
        <group position={[0, -0.38, 0]}>
          <mesh>
            <cylinderGeometry args={[0.055, 0.042, 0.11, 12]} />
            <meshStandardMaterial
              color="#fde68a"
              emissive="#f59e0b"
              emissiveIntensity={1.6}
              roughness={0.25}
            />
          </mesh>
          <pointLight position={[0, -0.02, 0]} intensity={2.2} distance={3.2} decay={1.2} color="#ffcf70" />
        </group>
      </group>

      {/* DETERMINISTIC DRIFTING MIST MOTES */}
      {mistSeeds.map(([mx, my, mz], idx) => (
        <mesh
          key={idx}
          position={[
            mx + Math.sin(frame * 0.04 + idx) * 0.06,
            my + ((frame * 0.006 + idx * 0.15) % 0.45),
            mz,
          ]}
        >
          <sphereGeometry args={[0.012, 8, 6]} />
          <meshBasicMaterial color="#99f6e4" transparent opacity={0.45} />
        </mesh>
      ))}

      {/* CREEPY SEAMLESS 3D SOSOK PUTIH (HOVERING ON BALCONY) */}
      <group position={[0.0, 0.10 + floatY, -0.08]}>
        <mesh geometry={gownGeo} material={gownMat} castShadow receiveShadow />

        {/* Draped Long Sleeves & Pale Hanging Arms (smoothly blended into gown shoulders) */}
        {([-1, 1] as const).map((side) => (
          <group key={side} position={[side * 0.152, 0.94, 0.02]} rotation={[-0.28, 0, side * 0.08]}>
            <mesh material={gownMat} castShadow scale={[0.95, 0.88, 0.9]}>
              <sphereGeometry args={[0.062, 14, 12]} />
            </mesh>
            <mesh position={[0, -0.20, 0.01]} material={gownMat} castShadow>
              <cylinderGeometry args={[0.056, 0.078, 0.42, 16]} />
            </mesh>
            <mesh position={[0, -0.44, 0.02]} material={skinMat} scale={[0.7, 1.3, 0.6]} castShadow>
              <sphereGeometry args={[0.036, 12, 10]} />
            </mesh>
          </group>
        ))}

        {/* Pale Seamless Neck */}
        <mesh position={[0, 1.13, 0.01]} material={skinMat} castShadow>
          <cylinderGeometry args={[0.072, 0.095, 0.16, 16]} />
        </mesh>

        {/* Haunted Head + Sculpted Cascading Long Black Hair + Glowing Icy Pinprick Eyes */}
        <group position={[0, 1.34, 0.03]} rotation={[headPitch, 0, headTiltZ]}>
          <mesh scale={[0.92, 1.02, 0.9]} material={skinMat} castShadow receiveShadow>
            <sphereGeometry args={[0.205, 22, 18]} />
          </mesh>

          {/* Crown & Back Hair Shell (open on +Z face so shadowed eyes read clearly) */}
          <mesh position={[0, 0.025, -0.035]} material={hairMat} castShadow>
            <sphereGeometry args={[0.224, 22, 16, Math.PI * 0.82, Math.PI * 1.36, 0, Math.PI * 0.78]} />
          </mesh>
          {/* Center-parted Swept Forehead Hair Curtains */}
          {([-1, 1] as const).map((side) => (
            <mesh
              key={`fcurtain_${side}`}
              position={[side * 0.095, 0.145, 0.145]}
              rotation={[0.35, side * 0.25, Math.PI / 2 - side * 0.45]}
              material={hairMat}
              castShadow
            >
              <capsuleGeometry args={[0.044, 0.13, 8, 12]} />
            </mesh>
          ))}
          {/* Tucked Cascading Shoulder Hair Locks (hugging sides & tapering smoothly onto shoulders) */}
          {([-1, 1] as const).map((side) => (
            <mesh
              key={`lock_${side}`}
              position={[side * 0.162, -0.15, -0.015]}
              rotation={[0.08, 0, -side * 0.06]}
              material={hairMat}
              castShadow
            >
              <capsuleGeometry args={[0.048, 0.40, 8, 12]} />
            </mesh>
          ))}

          {/* Deep Shadowed Eye Sockets & Glowing Cold Cyan Pinpricks */}
          {([-1, 1] as const).map((side) => (
            <group key={`ge_${side}`} position={[side * 0.074, 0.018, 0.174]}>
              <mesh scale={[1.0, 1.15, 0.52]}>
                <sphereGeometry args={[0.044, 14, 12]} />
                <meshStandardMaterial color="#050709" roughness={0.2} />
              </mesh>
              <mesh position={[0, 0.002, 0.020]}>
                <sphereGeometry args={[0.014, 10, 8]} />
                <meshStandardMaterial
                  color="#ccfbf1"
                  emissive="#2dd4bf"
                  emissiveIntensity={eyeGlow}
                  roughness={0.2}
                />
              </mesh>
            </group>
          ))}

          {/* Thin Hollow Mouth */}
          <mesh position={[0, -0.088, 0.185]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.008, 0.055, 6, 8]} />
            <meshStandardMaterial color="#0d1115" roughness={0.85} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
