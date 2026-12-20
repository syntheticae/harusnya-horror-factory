import React, { useMemo } from "react";
import * as THREE from "three";
import { getClayBumpTexture, getCounterfeit100kTexture, getWoodPlankTexture } from "./proceduralTextures";

export type TuyulHorrorStageProps = {
  frame: number;
  visible?: boolean;
};

export const TuyulHorrorStage: React.FC<TuyulHorrorStageProps> = ({
  frame,
  visible = true,
}) => {
  const clayBump = useMemo(() => getClayBumpTexture(), []);
  const woodTex = useMemo(() => getWoodPlankTexture(3, 3), []);
  const note100kTex = useMemo(() => getCounterfeit100kTexture("XKA 882419", false), []);

  const skinMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#8ca394",
        roughness: 0.78,
        metalness: 0.02,
        bumpMap: clayBump,
        bumpScale: 0.008,
      }),
    [clayBump]
  );

  // Subtle creeping crouch & eerie head tilt driven by frame
  const breathe = Math.sin(frame * 0.10) * 0.015;
  const headTiltZ = Math.sin(frame * 0.04) * 0.06 + 0.10;
  const headPitch = Math.sin(frame * 0.05) * 0.05 - 0.12;
  const eyePulse = 2.0 + Math.sin(frame * 0.22) * 0.45;

  return (
    <group visible={visible}>
      {/* EERIE UNDER-COUNTER HORROR LIGHTING */}
      <ambientLight intensity={0.28} color="#284640" />
      <pointLight
        position={[-0.35, 0.55, 0.85]}
        intensity={4.2}
        distance={5.5}
        decay={1.2}
        color="#38d9b8"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <directionalLight position={[1.2, 1.4, -1.2]} intensity={1.8} color="#9be7ff" />
      <pointLight position={[0.1, 0.25, 0.45]} intensity={1.6} distance={3.5} color="#ffcf70" />

      {/* DARK UNDER-TABLE FLOOR & COUNTER LEG SETTING */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[5, 5]} />
        <meshStandardMaterial map={woodTex} color="#3a4540" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.2, -1.6]} receiveShadow>
        <planeGeometry args={[5, 3]} />
        <meshStandardMaterial color="#0b1412" roughness={0.95} />
      </mesh>
      {/* Heavy Wooden Counter Underside & Leg framing the Tuyul */}
      <mesh position={[-0.56, 0.55, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 1.15, 0.16]} />
        <meshStandardMaterial map={woodTex} color="#4d3a2c" roughness={0.8} />
      </mesh>
      <mesh position={[0.1, 1.12, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.12, 0.95]} />
        <meshStandardMaterial map={woodTex} color="#3d2d22" roughness={0.85} />
      </mesh>

      {/* SCATTERED GOLD COINS & STOLEN BILLS ON FLOOR */}
      {[
        [-0.22, 0.012, 0.34],
        [-0.14, 0.012, 0.40],
        [0.18, 0.012, 0.38],
        [0.24, 0.012, 0.31],
        [0.21, 0.024, 0.35],
      ].map(([cx, cy, cz], idx) => (
        <mesh key={idx} position={[cx, cy, cz]} castShadow>
          <cylinderGeometry args={[0.026, 0.026, 0.012, 14]} />
          <meshStandardMaterial color="#eab308" roughness={0.28} metalness={0.88} />
        </mesh>
      ))}

      {/* CREEPY SEAMLESS 3D TUYUL FIGURE (crouching low, bald dome, glowing amber eyes) */}
      <group position={[0.02, 0, -0.05]}>
        {/* Crouched Legs & Feet */}
        {([-1, 1] as const).map((side) => (
          <group key={side} position={[side * 0.12, 0.18, 0.06]} rotation={[-0.7, side * 0.18, 0]}>
            <mesh material={skinMat} castShadow>
              <capsuleGeometry args={[0.068, 0.22, 8, 12]} />
            </mesh>
            <mesh position={[0, -0.15, 0.06]} scale={[0.9, 0.55, 1.4]} material={skinMat} castShadow>
              <sphereGeometry args={[0.058, 12, 10]} />
            </mesh>
          </group>
        ))}

        {/* Small Hunched Seamless Torso + Shorts */}
        <group position={[0, 0.34 + breathe, 0]} rotation={[0.28, 0, 0]}>
          <mesh material={skinMat} castShadow receiveShadow scale={[1.05, 1.0, 0.86]}>
            <capsuleGeometry args={[0.145, 0.24, 10, 18]} />
          </mesh>
          {/* Traditional Dark Cloth Wrap */}
          <mesh position={[0, -0.08, 0]} castShadow>
            <cylinderGeometry args={[0.152, 0.156, 0.14, 18]} />
            <meshStandardMaterial color="#181b1e" roughness={0.9} />
          </mesh>

          {/* Seamless Arms clutching stolen cash */}
          <group position={[-0.128, 0.10, 0.02]} rotation={[-0.72, 0, 0.16]}>
            <mesh material={skinMat} castShadow>
              <sphereGeometry args={[0.045, 12, 10]} />
            </mesh>
            <mesh position={[0, -0.13, 0]} material={skinMat} castShadow>
              <capsuleGeometry args={[0.043, 0.21, 8, 12]} />
            </mesh>
          </group>
          <group position={[0.128, 0.10, 0.02]} rotation={[-0.92, 0, -0.18]}>
            <mesh material={skinMat} castShadow>
              <sphereGeometry args={[0.045, 12, 10]} />
            </mesh>
            <mesh position={[0, -0.13, 0]} material={skinMat} castShadow>
              <capsuleGeometry args={[0.043, 0.21, 8, 12]} />
            </mesh>
            {/* Stolen Rp100k crumpled slightly in Tuyul claw */}
            <mesh position={[-0.03, -0.25, 0.07]} rotation={[0.45, -0.2, 0.3]} castShadow>
              <boxGeometry args={[0.20, 0.10, 0.005]} />
              <meshStandardMaterial map={note100kTex} roughness={0.65} />
            </mesh>
          </group>

          {/* Seamless Neck */}
          <mesh position={[0, 0.24, 0.02]} material={skinMat} castShadow>
            <cylinderGeometry args={[0.072, 0.095, 0.14, 16]} />
          </mesh>

          {/* Bald Dome Head + Pointed Ears + Furrowed Creepy Brows + Glowing Eyes */}
          <group position={[0, 0.44, 0.05]} rotation={[headPitch, 0, headTiltZ]}>
            <mesh scale={[1.04, 0.98, 0.95]} material={skinMat} castShadow receiveShadow>
              <sphereGeometry args={[0.245, 24, 20]} />
            </mesh>
            {/* Pointed Elfin/Tuyul Ears */}
            {([-1, 1] as const).map((side) => (
              <mesh
                key={side}
                position={[side * 0.245, 0.01, -0.02]}
                rotation={[0, 0, -side * 1.15]}
                material={skinMat}
                castShadow
              >
                <coneGeometry args={[0.048, 0.13, 12]} />
              </mesh>
            ))}

            {/* Shadowed Brow Ridge */}
            {([-1, 1] as const).map((side) => (
              <mesh
                key={`tb_${side}`}
                position={[side * 0.088, 0.085, 0.215]}
                rotation={[0, 0, Math.PI / 2 - side * 0.28]}
              >
                <capsuleGeometry args={[0.012, 0.055, 6, 10]} />
                <meshStandardMaterial color="#1f2d27" roughness={0.8} />
              </mesh>
            ))}

            {/* Deep Shadowed Eye Sockets + Glowing Pale Amber Pinprick Irises */}
            {([-1, 1] as const).map((side) => (
              <group key={side} position={[side * 0.088, 0.02, 0.205]}>
                <mesh scale={[1.0, 1.15, 0.55]}>
                  <sphereGeometry args={[0.054, 16, 14]} />
                  <meshStandardMaterial color="#070a09" roughness={0.18} />
                </mesh>
                <mesh position={[0, 0.004, 0.025]}>
                  <sphereGeometry args={[0.018, 12, 10]} />
                  <meshStandardMaterial
                    color="#ffe9a3"
                    emissive="#ffcf4d"
                    emissiveIntensity={eyePulse}
                    roughness={0.2}
                  />
                </mesh>
              </group>
            ))}

            {/* Eerie Thin Shadow Smile */}
            <mesh position={[0, -0.095, 0.222]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.008, 0.075, 6, 10]} />
              <meshStandardMaterial color="#16211c" roughness={0.8} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
