import React, { useMemo } from "react";
import {
  getAgedWallTexture,
  getBanknoteTexture,
  getCounterfeit100kTexture,
  getLeafTexture,
  getNeonSignTexture,
  getRainyNightWindowTexture,
  getWoodPlankTexture,
} from "./proceduralTextures";
import { TuyulHorrorStage } from "./TuyulHorrorStage";

export type Ep02StageMode = "macroHook" | "tuyulHorror" | "minimarketMain" | "uvScanMacro";

export type Ep02DioramaProps = {
  frame: number;
  stageMode: Ep02StageMode;
  showHookTuyulShadow?: boolean;
  billSlideProgress?: number;
  uvBeamProgress?: number;
  neonIntensity?: number;
  uvMode?: boolean;
};

export const Ep02Diorama: React.FC<Ep02DioramaProps> = ({
  frame,
  stageMode,
  showHookTuyulShadow = false,
  billSlideProgress = 0,
  uvBeamProgress = 0,
  neonIntensity = 1.6,
  uvMode = false,
}) => {
  const woodTex = useMemo(() => getWoodPlankTexture(3, 3), []);
  const counterTex = useMemo(() => getWoodPlankTexture(2, 1), []);
  const wallTex = useMemo(() => getAgedWallTexture(), []);
  const fake100kNormal = useMemo(() => getCounterfeit100kTexture("XKA 882419", false), []);
  const fake100kUv = useMemo(() => getCounterfeit100kTexture("XKA 882419", true), []);
  const real50kTex = useMemo(() => getBanknoteTexture("50k"), []);
  const neonTex = useMemo(() => getNeonSignTexture(), []);
  const rainyTex = useMemo(() => getRainyNightWindowTexture(), []);
  const leafTex = useMemo(() => getLeafTexture(), []);

  const hookFloatY = 0.04 + Math.sin(frame * 0.11) * 0.012;
  const hookTiltZ = Math.sin(frame * 0.08) * 0.04;
  const uvX = -0.34 + uvBeamProgress * 0.68;

  return (
    <group>
      {/* ================================================================= */}
      {/* STAGE A: MACRO 0-3s HOOK (Floating Rp100k + Dead Leaves + Flash)    */}
      {/* ================================================================= */}
      <group visible={stageMode === "macroHook"}>
        <ambientLight intensity={0.42} color="#688496" />
        <pointLight
          position={[-0.35, 0.65, 0.45]}
          intensity={5.5}
          distance={4.5}
          decay={1.2}
          color="#ff4d6d"
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        <pointLight position={[0.45, 0.55, 0.35]} intensity={3.8} distance={4.0} color="#38bdf8" />
        <directionalLight position={[0.1, 1.8, 1.2]} intensity={1.45} color="#ffe7cb" />

        {/* Glossy Dark Wet Counter Surface */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[3.5, 3.5]} />
          <meshStandardMaterial map={woodTex} roughness={0.42} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.7, -1.2]}>
          <planeGeometry args={[3.5, 2.0]} />
          <meshStandardMaterial color="#060b10" roughness={0.95} />
        </mesh>

        {/* Hero Crimson Rp100.000 Note tilted TOWARD camera (+0.42 rad) */}
        <mesh position={[0.0, hookFloatY + 0.08, 0.04]} rotation={[0.42, 0.12, hookTiltZ]} castShadow>
          <boxGeometry args={[0.46, 0.005, 0.23]} />
          <meshStandardMaterial map={fake100kNormal} roughness={0.45} />
        </mesh>

        {/* 3 Curled Dry Dead Leaves beside the note */}
        {[
          { p: [-0.26, 0.015, 0.12] as [number, number, number], r: [0.1, 0.45, 0.12] as [number, number, number] },
          { p: [0.27, 0.016, -0.06] as [number, number, number], r: [-0.08, -0.65, 0.15] as [number, number, number] },
          { p: [-0.14, 0.014, -0.15] as [number, number, number], r: [0.12, 1.1, -0.1] as [number, number, number] },
        ].map((lf, idx) => (
          <mesh key={idx} position={lf.p} rotation={lf.r} castShadow>
            <boxGeometry args={[0.13, 0.004, 0.08]} />
            <meshStandardMaterial map={leafTex} roughness={0.85} />
          </mesh>
        ))}

        {/* Brief Eerie Tuyul Silhouette Looming in Fog Behind (frames 24..44) */}
        {showHookTuyulShadow && (
          <group position={[0.04, 0.02, -0.82]} scale={[0.72, 0.72, 0.72]}>
            <mesh position={[0, 0.28, 0]}>
              <sphereGeometry args={[0.16, 16, 14]} />
              <meshBasicMaterial color="#050b09" />
            </mesh>
            {([-1, 1] as const).map((side) => (
              <mesh key={side} position={[side * 0.055, 0.30, 0.14]}>
                <sphereGeometry args={[0.014, 8, 6]} />
                <meshBasicMaterial color="#ffd54a" />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* ================================================================= */}
      {/* STAGE B: CREEPY 3D TUYUL HORROR CUTAWAY                           */}
      {/* ================================================================= */}
      <TuyulHorrorStage frame={frame} visible={stageMode === "tuyulHorror"} />

      {/* ================================================================= */}
      {/* STAGE C: 24-HOUR RAINY NEON MINIMARKET COUNTER                    */}
      {/* ================================================================= */}
      <group visible={stageMode === "minimarketMain"}>
        <ambientLight intensity={0.52} color="#8ba6b2" />
        <hemisphereLight args={["#73a8b8", "#201712", 0.62]} />

        {/* Warm Counter Tungsten Key */}
        <pointLight
          position={[-0.65, 1.65, 0.72]}
          intensity={12.0}
          distance={7.5}
          decay={1.2}
          color="#ffba6a"
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
          shadow-bias={-0.0005}
        />
        {/* Front Face Fill */}
        <directionalLight position={[0.35, 1.8, 2.7]} intensity={0.85} color="#ffe7c8" />
        {/* Pink-Cyan Midnight Neon Spill from "BUKA 24 JAM" window */}
        <pointLight
          position={[0.72, 1.78, -1.65]}
          intensity={neonIntensity * 3.2}
          distance={6.5}
          decay={1.2}
          color="#ff4d7d"
        />
        <directionalLight position={[1.4, 2.3, -1.4]} intensity={1.3} color="#58c7e8" />

        {/* Floor & Walls */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.4]} receiveShadow>
          <planeGeometry args={[7, 7]} />
          <meshStandardMaterial map={woodTex} roughness={0.78} />
        </mesh>
        <mesh position={[-1.4, 1.55, -2.35]} receiveShadow>
          <boxGeometry args={[2.8, 3.1, 0.12]} />
          <meshStandardMaterial map={wallTex} roughness={0.88} />
        </mesh>
        <mesh position={[1.95, 1.55, -2.35]} receiveShadow>
          <boxGeometry args={[1.4, 3.1, 0.12]} />
          <meshStandardMaterial map={wallTex} roughness={0.88} />
        </mesh>
        <mesh position={[0.62, 2.65, -2.35]}>
          <boxGeometry args={[1.3, 0.9, 0.12]} />
          <meshStandardMaterial map={wallTex} roughness={0.88} />
        </mesh>

        {/* Rainy Midnight Street Window + Glowing "BUKA 24 JAM" Neon Sign */}
        <group position={[0.62, 1.25, -2.32]}>
          <mesh>
            <planeGeometry args={[1.22, 1.95]} />
            <meshStandardMaterial map={rainyTex} roughness={0.28} metalness={0.12} />
          </mesh>
          {/* Neon Window Frame */}
          <mesh position={[0, 0.42, 0.04]}>
            <boxGeometry args={[0.72, 0.38, 0.03]} />
            <meshStandardMaterial
              map={neonTex}
              emissive="#ff4d79"
              emissiveMap={neonTex}
              emissiveIntensity={neonIntensity}
              roughness={0.3}
            />
          </mesh>
        </group>

        {/* Back Wall Shelves + Digital Clock reading 03:02 */}
        {[1.18, 1.62].map((sy, idx) => (
          <mesh key={idx} position={[-1.25, sy, -2.18]} castShadow>
            <boxGeometry args={[1.18, 0.045, 0.28]} />
            <meshStandardMaterial map={counterTex} roughness={0.78} />
          </mesh>
        ))}
        {[
          { x: -1.55, y: 1.30, c: "#b93829" },
          { x: -1.32, y: 1.31, c: "#2b6cb0" },
          { x: -1.08, y: 1.29, c: "#d69e2e" },
          { x: -1.50, y: 1.74, c: "#2f855a" },
          { x: -1.24, y: 1.75, c: "#805ad5" },
        ].map((box, idx) => (
          <mesh key={idx} position={[box.x, box.y, -2.18]} castShadow>
            <boxGeometry args={[0.16, 0.20, 0.14]} />
            <meshStandardMaterial color={box.c} roughness={0.72} />
          </mesh>
        ))}
        {/* Digital Clock housing */}
        <group position={[-1.22, 2.15, -2.26]}>
          <mesh>
            <boxGeometry args={[0.42, 0.16, 0.05]} />
            <meshStandardMaterial color="#12161a" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.028]}>
            <planeGeometry args={[0.34, 0.095]} />
            <meshBasicMaterial color="#ff3b4d" />
          </mesh>
        </group>

        {/* Kasir Counter (top at y = 0.94, z = 0.34) */}
        <group position={[0, 0, 0.34]}>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.65, 0.90, 0.68]} />
            <meshStandardMaterial map={counterTex} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.915, 0.02]} castShadow receiveShadow>
            <boxGeometry args={[2.78, 0.05, 0.78]} />
            <meshStandardMaterial map={counterTex} roughness={0.62} />
          </mesh>
        </group>

        {/* UV Counterfeit Detector Machine on Counter Left */}
        <group position={[-0.64, 0.94, 0.36]}>
          <mesh position={[0, 0.08, -0.05]} castShadow>
            <boxGeometry args={[0.32, 0.16, 0.18]} />
            <meshStandardMaterial color="#1f262e" roughness={0.48} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0.15, 0.02]}>
            <boxGeometry args={[0.26, 0.022, 0.04]} />
            <meshStandardMaterial color="#a855f7" emissive="#9333ea" emissiveIntensity={2.0} />
          </mesh>
        </group>

        {/* Cash Register & Red-Lid Toples */}
        <group position={[0.68, 0.94, 0.25]} rotation={[0, -0.22, 0]}>
          <mesh position={[0, 0.09, 0]} castShadow>
            <boxGeometry args={[0.40, 0.18, 0.30]} />
            <meshStandardMaterial color="#8c8679" roughness={0.55} />
          </mesh>
          <mesh position={[0.06, 0.22, -0.04]}>
            <boxGeometry args={[0.16, 0.08, 0.05]} />
            <meshStandardMaterial color="#1f2326" roughness={0.45} />
          </mesh>
        </group>
        <group position={[-0.28, 0.94, 0.56]}>
          <mesh position={[0, 0.10, 0]}>
            <cylinderGeometry args={[0.075, 0.072, 0.20, 18]} />
            <meshPhysicalMaterial color="#d4e2dc" transparent opacity={0.4} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.21, 0]}>
            <cylinderGeometry args={[0.078, 0.078, 0.032, 18]} />
            <meshStandardMaterial color="#b92b27" roughness={0.48} />
          </mesh>
        </group>

        {/* Sliding Counterfeit Rp100k Note across Counter */}
        {billSlideProgress > 0 && (
          <mesh
            position={[
              0.08 - billSlideProgress * 0.16,
              0.945,
              0.56 - billSlideProgress * 0.24,
            ]}
            rotation={[-Math.PI / 2, 0, 0.12]}
            castShadow
          >
            <planeGeometry args={[0.22, 0.11]} />
            <meshStandardMaterial map={fake100kNormal} roughness={0.6} />
          </mesh>
        )}

        {/* Open Cash Drawer Tray with Blue Rp50k notes */}
        <group position={[0.16, 0.94, 0.42]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <boxGeometry args={[0.32, 0.06, 0.22]} />
            <meshStandardMaterial color="#3c464a" roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh position={[-0.04, 0.063, 0]} rotation={[-Math.PI / 2, 0, 0.05]}>
            <planeGeometry args={[0.16, 0.08]} />
            <meshStandardMaterial map={real50kTex} roughness={0.6} />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE D: UV SCANNER MACRO (3 Identical Serial Notes XKA 882419)   */}
      {/* ================================================================= */}
      <group visible={stageMode === "uvScanMacro"}>
        <ambientLight intensity={uvMode ? 0.35 : 0.65} color={uvMode ? "#4c1d95" : "#9fb2c0"} />
        <directionalLight
          position={[0.3, 1.5, 0.8]}
          intensity={uvMode ? 0.45 : 1.35}
          color={uvMode ? "#8b5cf6" : "#fff1db"}
        />

        {/* Sweeping UV Violet Light & Scanner Bar */}
        <pointLight
          position={[uvX, 0.34, 0.02]}
          intensity={uvMode ? 6.5 : 1.5}
          distance={2.5}
          decay={1.2}
          color="#a855f7"
        />
        <group position={[uvX, 0.26, 0]}>
          <mesh>
            <boxGeometry args={[0.045, 0.025, 0.62]} />
            <meshStandardMaterial color="#181b20" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.015, 0]}>
            <boxGeometry args={[0.022, 0.012, 0.58]} />
            <meshBasicMaterial color="#c084fc" />
          </mesh>
          {/* Soft translucent violet light cone */}
          <mesh position={[0, -0.13, 0]}>
            <boxGeometry args={[0.14, 0.24, 0.56]} />
            <meshBasicMaterial color="#9333ea" transparent opacity={uvMode ? 0.20 : 0.05} />
          </mesh>
        </group>

        {/* Dark Wood Desk Surface */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[3.5, 3.5]} />
          <meshStandardMaterial map={woodTex} roughness={0.72} />
        </mesh>

        {/* 3 Fanned Rp100k Notes with IDENTICAL XKA 882419 Serial */}
        {[
          { x: -0.18, y: 0.008, z: 0.14, r: -0.08 },
          { x: 0.02, y: 0.012, z: 0.0, r: 0.02 },
          { x: 0.20, y: 0.016, z: -0.14, r: 0.09 },
        ].map((n, idx) => (
          <mesh
            key={idx}
            position={[n.x, n.y, n.z]}
            rotation={[-Math.PI / 2, 0, n.r]}
            castShadow
            receiveShadow
          >
            <planeGeometry args={[0.42, 0.21]} />
            <meshStandardMaterial
              map={uvMode ? fake100kUv : fake100kNormal}
              roughness={0.42}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};
