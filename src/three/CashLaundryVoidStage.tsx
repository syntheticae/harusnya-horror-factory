import React, { useMemo } from "react";
import * as THREE from "three";
import { getReceiptScrollTexture } from "./proceduralTextures";

export type CashLaundryVoidStageProps = {
  frame: number;
  baseFrame: number;
  visible?: boolean;
};

export const CashLaundryVoidStage: React.FC<CashLaundryVoidStageProps> = ({
  frame,
  baseFrame,
  visible = true,
}) => {
  const ghostReceiptTex = useMemo(() => getReceiptScrollTexture("ghostPrint"), []);

  // Build 4 horizontal top-hinged strips [v: 1 -> 0] for smooth downward waterfall curl
  const stripGeos = useMemo(() => {
    const geos: THREE.PlaneGeometry[] = [];
    const w = 0.34;
    const totalH = 0.56;
    const stripH = totalH / 4;
    for (let i = 0; i < 4; i++) {
      // Slight +5% height overlap keeps cascading thermal roll continuous without hairline gaps
      const geo = new THREE.PlaneGeometry(w, stripH * 1.05, 1, 1);
      // Pivot from top edge (y = +stripH/2 -> 0) so each segment drapes downward without center Z clipping
      geo.translate(0, -stripH * 0.5, 0);
      const vTop = 1.0 - i * 0.25;
      const vBot = 1.0 - (i + 1) * 0.25;
      const uv = geo.attributes.uv;
      uv.setXY(0, 0, vTop);
      uv.setXY(1, 1, vTop);
      uv.setXY(2, 0, vBot);
      uv.setXY(3, 1, vBot);
      uv.needsUpdate = true;
      geos.push(geo);
    }
    return geos;
  }, []);

  const localF = Math.max(0, frame - baseFrame);
  const cascade = Math.min(1.0, Math.max(0.18, localF / 110));
  const pulseIntensity = 3.8 + Math.sin(frame * 0.28) * 0.65;
  const orbPhase = (frame * 0.022) % 1;

  return (
    <group visible={visible}>
      {/* Noir-Horror Crimson Void + Cool Crisp Key Fill */}
      <ambientLight intensity={0.56} color="#505c70" />
      <directionalLight position={[-0.4, 1.5, 2.3]} intensity={1.65} color="#e2e8f0" />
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

      {/* Contrasting Deep Crimson Abyss Backdrop */}
      <mesh position={[0, 1.45, -1.68]}>
        <planeGeometry args={[3.8, 3.4]} />
        <meshStandardMaterial
          color="#590d18"
          emissive="#3f0811"
          emissiveIntensity={0.85}
          roughness={0.9}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <planeGeometry args={[5.0, 5.0]} />
        <meshStandardMaterial color="#11070a" roughness={0.68} />
      </mesh>

      {/* DARK SHADOW BOSS SILHOUETTE WITH BRIEFCASE BEHIND PRINTER (head y=1.96) */}
      <group position={[0.14, 0.0, -0.82]}>
        <mesh position={[0, 0.92, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.38, 1.72, 20]} />
          <meshStandardMaterial color="#08070a" roughness={0.92} />
        </mesh>
        <mesh position={[0, 1.62, 0]} scale={[1.35, 0.48, 0.72]} castShadow>
          <sphereGeometry args={[0.25, 18, 14]} />
          <meshStandardMaterial color="#08070a" roughness={0.92} />
        </mesh>
        {/* Outstretched Shadow Arm Catching Laundered Orbs */}
        <group position={[0.25, 1.48, 0.10]} rotation={[-1.02, 0.28, -0.16]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.064, 0.048, 0.46, 14]} />
            <meshStandardMaterial color="#08070a" roughness={0.92} />
          </mesh>
          <mesh position={[0, -0.25, 0.02]}>
            <sphereGeometry args={[0.052, 12, 10]} />
            <meshStandardMaterial color="#09070b" roughness={0.9} />
          </mesh>
        </group>

        {/* Head sphere (r = 0.190) & glowing crimson slitted eyes strictly OUTSIDE radius (z = 0.196) */}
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
            <mesh key={`be_${side}`} position={[side * 0.062, 0.012, 0.196]} rotation={[0, 0, -side * 0.14]}>
              <boxGeometry args={[0.044, 0.011, 0.010]} />
              <meshBasicMaterial color="#ff3b4d" />
            </mesh>
          ))}
        </group>
      </group>

      {/* Laundry Stream: Red Dirty-Cash Orbs Turning Emerald/Gold Clean Toward Boss */}
      {[0, 1, 2, 3, 4, 5].map((idx) => {
        const prog = (orbPhase + idx / 6) % 1;
        const oz = -0.04 - prog * 0.54;
        const ox = -0.04 + prog * 0.36 + Math.sin(prog * Math.PI * 2 + idx) * 0.04;
        const oy = 1.24 + prog * 0.28 + Math.cos(prog * Math.PI * 2 + idx) * 0.04;
        const isClean = prog > 0.45;
        return (
          <mesh key={`lorb_${idx}`} position={[ox, oy, oz]}>
            <sphereGeometry args={[0.028, 10, 8]} />
            <meshBasicMaterial color={isClean ? "#34d399" : "#ef4444"} />
          </mesh>
        );
      })}

      {/* Crimson Conduit Bars Leading Behind Printer */}
      {[-0.08, 0.04, 0.16].map((fy, idx) => (
        <mesh
          key={`lfil_${idx}`}
          position={[0.14, 1.28 + fy * 0.6, -0.32]}
          rotation={[Math.PI / 2 - 0.32, 0, -0.36]}
        >
          <cylinderGeometry args={[0.005, 0.010, 0.68, 8]} />
          <meshBasicMaterial color="#ff2e43" transparent opacity={0.68} />
        </mesh>
      ))}

      {/* MONUMENTAL THERMAL POS PRINTER + CASCADING 4-STRIP RECEIPT WATERFALL */}
      <group position={[-0.14, 1.38, -0.06]} scale={[0.94, 0.94, 0.94]} rotation={[0.04, 0.12, 0]}>
        {/* Heavy Obsidian Thermal Printer Block */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.22, 0.34]} />
          <meshStandardMaterial color="#11161f" roughness={0.45} metalness={0.55} />
        </mesh>
        {/* Glowing Crimson Paper Slot Light */}
        <mesh position={[0, -0.05, 0.172]}>
          <boxGeometry args={[0.36, 0.024, 0.012]} />
          <meshBasicMaterial color="#ff3b4d" />
        </mesh>

        {/* 4 Top-Hinged Curving Thermal Receipt Strips Flowing Downward */}
        <group position={[0, -0.06, 0.18]}>
          {stripGeos.map((geo, i) => {
            const stripH = 0.56 / 4;
            const prevCurve = Array.from({ length: i }).reduce<number>((acc, _, j) => {
              return acc + cascade * (0.14 + j * 0.12);
            }, 0);
            const curCurve = cascade * (0.14 + i * 0.12);
            let py = 0;
            let pz = 0;
            for (let j = 0; j < i; j++) {
              const ang = Array.from({ length: j + 1 }).reduce<number>(
                (a, _, k) => a + cascade * (0.14 + k * 0.12),
                0
              );
              py -= stripH * Math.cos(ang);
              pz += stripH * Math.sin(ang);
            }
            return (
              <mesh
                key={`rcpt_${i}`}
                geometry={geo}
                position={[0, py, pz]}
                rotation={[prevCurve + curCurve, 0, 0]}
              >
                <meshStandardMaterial
                  map={ghostReceiptTex}
                  emissive="#ffffff"
                  emissiveMap={ghostReceiptTex}
                  emissiveIntensity={0.46}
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
