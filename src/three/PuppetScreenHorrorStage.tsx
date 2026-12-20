import React, { useMemo } from "react";
import * as THREE from "three";
import { getApkPhoneTexture } from "./proceduralTextures";

export type PuppetScreenHorrorStageProps = {
  frame: number;
  tapBaseFrame: number;
  visible?: boolean;
};

export const PuppetScreenHorrorStage: React.FC<PuppetScreenHorrorStageProps> = ({
  frame,
  tapBaseFrame,
  visible = true,
}) => {
  const otpTex = useMemo(() => getApkPhoneTexture("hijackedOtp"), []);

  const localF = frame - tapBaseFrame;
  const tapWave =
    Math.exp(-Math.pow((localF - 5) / 2.8, 2)) +
    Math.exp(-Math.pow((localF - 15) / 2.8, 2)) +
    Math.exp(-Math.pow((localF - 27) / 2.8, 2)) +
    Math.exp(-Math.pow((localF - 35) / 2.8, 2));

  const handDip = Math.sin(frame * 0.14) * 0.035 + tapWave * 0.03;
  const pulseIntensity = 3.8 + Math.sin(frame * 0.28) * 0.7;

  return (
    <group visible={visible}>
      {/* CONTRASTING GLOWING CRIMSON VOID BACKDROP + ICY FRONT BLUE SCREEN FILL */}
      <ambientLight intensity={0.56} color="#4c5d75" />
      <directionalLight position={[-0.4, 1.5, 2.3]} intensity={1.65} color="#bfdbfe" />
      <pointLight
        position={[0, 1.45, -1.15]}
        intensity={pulseIntensity * 1.25}
        distance={6.5}
        decay={1.2}
        color="#ff243c"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <pointLight position={[-0.55, 1.65, 1.25]} intensity={1.75} distance={4.5} color="#38bdf8" />

      {/* Contrasting Deep Crimson Abyss Backdrop (ensures puppet hands read razor-sharp) */}
      <mesh position={[0, 1.35, -1.65]}>
        <planeGeometry args={[3.6, 3.2]} />
        <meshStandardMaterial
          color="#6b1020"
          emissive="#4a0915"
          emissiveIntensity={0.85}
          roughness={0.9}
        />
      </mesh>
      {/* Subtle dark cyber grid floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <planeGeometry args={[5.0, 5.0]} />
        <meshStandardMaterial color="#12090e" roughness={0.65} />
      </mesh>

      {/* Piercing Pale Unblinking Entity Eyes Watching From Behind Void */}
      <group position={[0, 2.00, -0.78]}>
        <mesh position={[0, 0.02, -0.05]}>
          <sphereGeometry args={[0.19, 16, 14]} />
          <meshStandardMaterial color="#09070a" roughness={0.88} />
        </mesh>
        {([-1, 1] as const).map((side) => (
          <mesh key={side} position={[side * 0.062, 0.03, 0.145]}>
            <sphereGeometry args={[0.015, 10, 8]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
        ))}
      </group>

      {/* GIANT FLOATING HIJACKED SMARTPHONE (lifted cleanly above bottom captions) */}
      <group position={[0, 1.32, -0.10]} rotation={[-0.08, 0.04, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.46, 0.80, 0.035]} />
          <meshStandardMaterial color="#0d1118" roughness={0.32} metalness={0.78} />
        </mesh>
        <mesh position={[0, 0, 0.019]}>
          <planeGeometry args={[0.42, 0.74]} />
          <meshStandardMaterial
            map={otpTex}
            emissive="#ffffff"
            emissiveMap={otpTex}
            emissiveIntensity={0.86}
            roughness={0.78}
          />
        </mesh>
        {/* Ghostly Tap Ripples On Hijacked Glass */}
        {tapWave > 0.12 && (
          <mesh position={[0.04, -0.14, 0.024]} scale={[1 + tapWave * 1.3, 1 + tapWave * 1.3, 1]}>
            <ringGeometry args={[0.035, 0.048, 22]} />
            <meshBasicMaterial color="#ff4757" transparent opacity={tapWave * 0.65} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>

      {/* ARTICULATED SHADOW PUPPET-MASTER HANDS EMERGING ABOVE & CONTROLLING SCREEN */}
      {([-1, 1] as const).map((side) => (
        <group
          key={side}
          position={[side * 0.22, 1.82 - handDip * (side > 0 ? 1 : -0.6), 0.06]}
          rotation={[0.25, side * -0.18, side * 0.12]}
        >
          {/* Wrist & Forearm disappearing upward */}
          <mesh position={[0, 0.22, -0.06]}>
            <cylinderGeometry args={[0.042, 0.052, 0.36, 14]} />
            <meshStandardMaterial color="#0b0e14" roughness={0.82} />
          </mesh>
          {/* Sculpted Shadow Palm */}
          <mesh scale={[1.0, 1.15, 0.45]}>
            <sphereGeometry args={[0.058, 16, 12]} />
            <meshStandardMaterial color="#111622" roughness={0.75} />
          </mesh>
          {/* 4 Elongated Clay Puppet Fingers + Glowing Red Data Threads Down To Phone */}
          {[-0.036, -0.012, 0.012, 0.036].map((fx, fi) => (
            <group key={fi} position={[fx, -0.06, 0.025]} rotation={[0.45 + fi * 0.05, 0, 0]}>
              <mesh position={[0, -0.04, 0]}>
                <capsuleGeometry args={[0.0085, 0.075, 6, 8]} />
                <meshStandardMaterial color="#181f2e" roughness={0.7} />
              </mesh>
              {/* Crimson Puppet String Connecting Finger To Hijacked Screen */}
              <mesh position={[0, -0.22, -0.03]}>
                <cylinderGeometry args={[0.0028, 0.0028, 0.38, 6]} />
                <meshBasicMaterial color="#ff3b4d" />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
};
