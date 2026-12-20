import React, { useMemo } from "react";
import * as THREE from "three";
import { getQrisStickerTexture } from "./proceduralTextures";

export type QrisVoidStageProps = {
  frame: number;
  baseFrame: number;
  visible?: boolean;
};

export const QrisVoidStage: React.FC<QrisVoidStageProps> = ({
  frame,
  baseFrame,
  visible = true,
}) => {
  const realTex = useMemo(() => getQrisStickerTexture("realApotek"), []);
  const fakeTex = useMemo(() => getQrisStickerTexture("fakeOverlay"), []);

  // Build 4 vertical PlaneGeometries with exact UVs [i/4 .. (i+1)/4] so fake sticker curls smoothly
  const stripGeos = useMemo(() => {
    const geos: THREE.PlaneGeometry[] = [];
    const totalW = 0.44;
    const totalH = 0.58;
    const stripW = totalW / 4;
    for (let i = 0; i < 4; i++) {
      const geo = new THREE.PlaneGeometry(stripW, totalH, 1, 1);
      // Offset pivot to left edge of each hinged strip for natural sequential peel
      geo.translate(stripW * 0.5, 0, 0);
      const uMin = i * 0.25;
      const uMax = (i + 1) * 0.25;
      const uv = geo.attributes.uv;
      uv.setXY(0, uMin, 1);
      uv.setXY(1, uMax, 1);
      uv.setXY(2, uMin, 0);
      uv.setXY(3, uMax, 0);
      uv.needsUpdate = true;
      geos.push(geo);
    }
    return geos;
  }, []);

  const localF = Math.max(0, frame - baseFrame);
  const peelWave = Math.min(1.0, Math.max(0.18, localF / 120)) + Math.sin(frame * 0.16) * 0.04;
  const pulseIntensity = 3.8 + Math.sin(frame * 0.28) * 0.65;

  const orbPhase = (frame * 0.022) % 1;

  return (
    <group visible={visible}>
      {/* Contrasting Glowing Crimson Void + Cool Emerald/Blue Key Fill */}
      <ambientLight intensity={0.56} color="#50627a" />
      <directionalLight position={[-0.4, 1.5, 2.3]} intensity={1.65} color="#dbeafe" />
      <pointLight
        position={[0, 1.55, -1.15]}
        intensity={pulseIntensity * 1.28}
        distance={6.5}
        decay={1.2}
        color="#ff243c"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <pointLight position={[-0.58, 1.60, 1.35]} intensity={1.45} distance={4.5} color="#38bdf8" />

      {/* Contrasting Deep Crimson Void Backdrop */}
      <mesh position={[0, 1.45, -1.68]}>
        <planeGeometry args={[3.8, 3.4]} />
        <meshStandardMaterial
          color="#6b0d1a"
          emissive="#4d0814"
          emissiveIntensity={0.85}
          roughness={0.9}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <planeGeometry args={[5.0, 5.0]} />
        <meshStandardMaterial color="#11070a" roughness={0.68} />
      </mesh>

      {/* DARK HOODED SHADOW COLLECTOR LOOMING BEHIND QRIS MONOLITH */}
      <group position={[0.12, 0.0, -0.82]}>
        {/* Cloaked body extending smoothly up to neck */}
        <mesh position={[0, 0.92, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.38, 1.72, 20]} />
          <meshStandardMaterial color="#08070a" roughness={0.92} />
        </mesh>
        {/* Broad shadow shoulders */}
        <mesh position={[0, 1.62, 0]} scale={[1.35, 0.48, 0.72]} castShadow>
          <sphereGeometry args={[0.25, 18, 14]} />
          <meshStandardMaterial color="#08070a" roughness={0.92} />
        </mesh>
        {/* Outstretched Shadow Claw Siphoning Orbs on Right Side */}
        <group position={[0.24, 1.48, 0.10]} rotation={[-1.02, 0.28, -0.16]}>
          <mesh material={undefined} castShadow>
            <cylinderGeometry args={[0.064, 0.048, 0.46, 14]} />
            <meshStandardMaterial color="#08070a" roughness={0.92} />
          </mesh>
          <mesh position={[0, -0.25, 0.02]}>
            <sphereGeometry args={[0.052, 12, 10]} />
            <meshStandardMaterial color="#09070b" roughness={0.9} />
          </mesh>
          {[-0.025, 0, 0.025].map((cx, ci) => (
            <mesh key={`cl_${ci}`} position={[cx, -0.30, 0.05]} rotation={[0.45, 0, 0]}>
              <coneGeometry args={[0.008, 0.06, 8]} />
              <meshStandardMaterial color="#1f1419" roughness={0.75} />
            </mesh>
          ))}
        </group>
        {/* Head sphere (r = 0.190) & glowing crimson slitted eyes strictly OUTSIDE head radius (z = 0.196) */}
        <group position={[0, 1.94, 0.02]}>
          <mesh>
            <sphereGeometry args={[0.190, 18, 14]} />
            <meshStandardMaterial color="#070609" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.04, -0.025]}>
            <sphereGeometry args={[0.232, 18, 14, Math.PI * 0.72, Math.PI * 1.56, 0, Math.PI * 0.68]} />
            <meshStandardMaterial color="#0a080d" roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
          {([-1, 1] as const).map((side) => (
            <mesh key={`eye_${side}`} position={[side * 0.062, 0.012, 0.196]} rotation={[0, 0, -side * 0.14]}>
              <boxGeometry args={[0.044, 0.011, 0.010]} />
              <meshBasicMaterial color="#ff3b4d" />
            </mesh>
          ))}
        </group>
      </group>

      {/* Siphoned Emerald/Gold Rupiah Orbs Streaming Wide Around Right Into Claw */}
      {[0, 1, 2, 3, 4, 5].map((idx) => {
        const prog = (orbPhase + idx / 6) % 1;
        const oz = -0.05 - prog * 0.52;
        const ox = -0.04 + prog * 0.34 + Math.sin(prog * Math.PI * 2 + idx) * 0.05;
        const oy = 1.18 + prog * 0.32 + Math.cos(prog * Math.PI * 2 + idx) * 0.04;
        return (
          <mesh key={`orb_${idx}`} position={[ox, oy, oz]}>
            <sphereGeometry args={[0.028, 10, 8]} />
            <meshBasicMaterial color={idx % 2 === 0 ? "#10b981" : "#f59e0b"} />
          </mesh>
        );
      })}

      {/* Crimson Energy Filaments Connecting Right Edge of QRIS Plate to Collector Claw */}
      {[-0.08, 0.04, 0.16].map((fy, idx) => (
        <mesh
          key={`fil_${idx}`}
          position={[0.14, 1.24 + fy * 0.6, -0.32]}
          rotation={[Math.PI / 2 - 0.36, 0, -0.38]}
        >
          <cylinderGeometry args={[0.005, 0.010, 0.68, 8]} />
          <meshBasicMaterial color="#ff2e43" transparent opacity={0.68} />
        </mesh>
      ))}

      {/* GIANT FLOATING ACRYLIC QRIS MONOLITH (shifted slightly left so right-side siphon reads clear) */}
      <group position={[-0.14, 1.18, -0.06]} scale={[0.92, 0.92, 0.92]} rotation={[-0.04, 0.08, 0]}>
        {/* Dark clear acrylic block */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.50, 0.66, 0.028]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.55} />
        </mesh>

        {/* Bottom Real Store QRIS Layer ("APOTEK TARA 24J") */}
        <mesh position={[0, 0, 0.016]}>
          <planeGeometry args={[0.44, 0.58]} />
          <meshStandardMaterial
            map={realTex}
            emissive="#ffffff"
            emissiveMap={realTex}
            emissiveIntensity={0.48}
            roughness={0.78}
          />
        </mesh>

        {/* Top Fake Overlay Sticker Built in 4 Stepped Hinged Strips Peeling Open */}
        <group position={[-0.22, 0, 0.022]}>
          {stripGeos.map((geo, i) => {
            const localPeel = Math.max(0, peelWave - i * 0.06);
            const curlY = i >= 1 ? localPeel * (0.28 + i * 0.28) : 0;
            const offsetZ = i >= 1 ? localPeel * i * 0.018 : 0;
            const prevAngles = Array.from({ length: i }).reduce<number>((acc, _, j) => {
              const p = Math.max(0, peelWave - j * 0.06);
              return acc + (j >= 1 ? p * (0.28 + j * 0.28) : 0);
            }, 0);
            const stripW = 0.44 / 4;
            let px = 0;
            let pz = offsetZ;
            for (let j = 0; j < i; j++) {
              const ang = Array.from({ length: j + 1 }).reduce<number>((a, _, k) => {
                const pk = Math.max(0, peelWave - k * 0.06);
                return a + (k >= 1 ? pk * (0.28 + k * 0.28) : 0);
              }, 0);
              px += stripW * Math.cos(ang);
              pz += stripW * Math.sin(ang);
            }
            return (
              <mesh
                key={`strip_${i}`}
                geometry={geo}
                position={[px, 0, pz]}
                rotation={[0, -(prevAngles + curlY), 0]}
              >
                <meshStandardMaterial
                  map={fakeTex}
                  emissive="#ffffff"
                  emissiveMap={fakeTex}
                  emissiveIntensity={0.62}
                  roughness={0.78}
                  side={THREE.DoubleSide}
                />
              </mesh>
            );
          })}
        </group>
      </group>
    </group>
  );
};
