import React, { useMemo } from "react";
import * as THREE from "three";
import { HollowGoldForgeStage } from "./HollowGoldForgeStage";
import {
  getGoldCertiTexture,
  getGoldVerifyPhoneTexture,
  getWoodPlankTexture,
} from "./proceduralTextures";

export type Ep08StageMode =
  | "hook_macro"
  | "horror_cutaway"
  | "living_desk"
  | "forensic_macro"
  | "finance"
  | "punchline";

export type Ep08DioramaProps = {
  frame: number;
  stageMode: Ep08StageMode;
  cutawayBaseFrame: number;
  phoneMode?: "fakeSite" | "loss42m";
  showHookShadowEyes?: boolean;
  scanProgress?: number;
  isFinanceMode?: boolean;
  lampIntensity?: number;
};

export const Ep08Diorama: React.FC<Ep08DioramaProps> = ({
  frame,
  stageMode,
  cutawayBaseFrame,
  phoneMode = "loss42m",
  showHookShadowEyes = false,
  scanProgress = 0,
  isFinanceMode = false,
  lampIntensity = 1.65,
}) => {
  const sealedGoldTex = useMemo(() => getGoldCertiTexture("sealedFront"), []);
  const peeledFakeTex = useMemo(() => getGoldCertiTexture("peeledFake"), []);
  const woodTex = useMemo(() => getWoodPlankTexture(3, 3), []);

  const fakeSiteTex = useMemo(() => getGoldVerifyPhoneTexture("fakeSite"), []);
  const loss42mTex = useMemo(() => getGoldVerifyPhoneTexture("loss42m"), []);
  const activePhoneTex = phoneMode === "loss42m" ? loss42mTex : fakeSiteTex;

  // Hook animation: magnet slides in cleanly (0..22), gold bar twitches & jumps onto magnet (18..28)
  const magSlideP = Math.min(1.0, Math.max(0.0, (frame - 4) / 18));
  const magnetX = 0.24 - magSlideP * 0.13;
  const snapP = Math.min(1.0, Math.max(0.0, (frame - 18) / 8));
  const snapEase = snapP * snapP * (3 - 2 * snapP);
  const goldBarX = -0.10 + snapEase * 0.105;
  const goldTiltZ = snapEase * -0.12;
  const isSnapFlash = frame >= 20 && frame <= 38;
  const forensicScanY = 1.44 - scanProgress * 0.62;

  const showInterior = stageMode === "living_desk" || stageMode === "finance";
  const showForensic = stageMode === "forensic_macro" || stageMode === "punchline";

  return (
    <group>
      {/* ================================================================= */}
      {/* STAGE A: 23:08 WIB MACRO GOLD + NEODYMIUM MAGNET HOOK             */}
      {/* ================================================================= */}
      <group visible={stageMode === "hook_macro"}>
        <ambientLight intensity={0.48} color="#586475" />
        <directionalLight position={[0.45, 1.5, 1.45]} intensity={1.38} color="#fde68a" />
        <pointLight
          position={[-0.36, 0.72, 0.65]}
          intensity={isSnapFlash ? 3.2 : 2.6}
          distance={4.5}
          decay={1.2}
          color={isSnapFlash ? "#ef4444" : "#f59e0b"}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />

        {/* Dark Walnut Table Surface + Midnight Wall */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]} receiveShadow>
          <planeGeometry args={[4.4, 4.4]} />
          <meshStandardMaterial map={woodTex} color="#261c15" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.65, -1.25]}>
          <planeGeometry args={[4.4, 2.8]} />
          <meshStandardMaterial color="#0b0e14" roughness={0.92} />
        </mesh>

        {/* Eerie Silhouette Reflection Flash Behind Tray (eyes cleanly below alert pill & > r=0.16) */}
        {showHookShadowEyes && (
          <group position={[0.20, 0.14, -0.78]} scale={[0.72, 0.72, 0.72]}>
            <mesh position={[0, 0.26, 0]}>
              <sphereGeometry args={[0.16, 16, 14]} />
              <meshBasicMaterial color="#07050a" />
            </mesh>
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.14, 0.20, 0.46, 14]} />
              <meshBasicMaterial color="#07050a" />
            </mesh>
            {([-1, 1] as const).map((side) => (
              <mesh key={`ge_${side}`} position={[side * 0.054, 0.28, 0.166]}>
                <boxGeometry args={[0.036, 0.010, 0.008]} />
                <meshBasicMaterial color="#ff3b4d" />
              </mesh>
            ))}
          </group>
        )}

        {/* Obsidian Velvet Display Tray at Center */}
        <mesh position={[0, -0.19, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 0.04, 0.42]} />
          <meshStandardMaterial color="#12141c" roughness={0.90} />
        </mesh>

        {/* Sealed 25g Gold CertiCard Bar Jumping Toward Magnet */}
        <group position={[goldBarX, 0.02, 0.02]} rotation={[-0.24, 0.08, goldTiltZ]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.22, 0.33, 0.022]} />
            <meshStandardMaterial color="#eab308" roughness={0.32} metalness={0.82} />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[0.20, 0.30]} />
            <meshStandardMaterial
              map={sealedGoldTex}
              emissive="#ffffff"
              emissiveMap={sealedGoldTex}
              emissiveIntensity={0.40}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Brushed-Steel Neodymium Magnet Block Sliding In & Snapping Gold Bar */}
        <group position={[magnetX, 0.00, 0.05]} rotation={[-0.18, -0.14, 0.08]}>
          <mesh castShadow>
            <boxGeometry args={[0.085, 0.20, 0.065]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.28} metalness={0.86} />
          </mesh>
          {/* Red South-Pole Indicator Band */}
          <mesh position={[-0.036, 0, 0]}>
            <boxGeometry args={[0.018, 0.202, 0.066]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.42} />
          </mesh>
        </group>

        {/* Magnetic Impact Spark Ring at Snap */}
        {isSnapFlash && (
          <mesh position={[0.045, 0.02, 0.09]} scale={[1.0 + (frame - 20) * 0.06, 1.0 + (frame - 20) * 0.06, 1]}>
            <ringGeometry args={[0.035, 0.048, 22]} />
            <meshBasicMaterial color="#ff4757" transparent opacity={0.75} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>

      {/* ================================================================= */}
      {/* STAGE B: HORROR CUTAWAY (CRACKED HOLLOW GOLD FORGE STAGE)         */}
      {/* ================================================================= */}
      <HollowGoldForgeStage
        frame={frame}
        baseFrame={cutawayBaseFrame}
        visible={stageMode === "horror_cutaway"}
      />

      {/* ================================================================= */}
      {/* STAGE C: WARM-NOIR LIVING DESK INTERIOR (SCENE 3, 5)              */}
      {/* ================================================================= */}
      <group visible={showInterior}>
        <ambientLight intensity={isFinanceMode ? 0.44 : 0.60} color="#586475" />
        <directionalLight position={[-0.7, 2.0, 2.4]} intensity={1.65} color="#fde68a" />
        <pointLight
          position={[-0.45, 1.40, 0.32]}
          intensity={isFinanceMode ? 2.6 : lampIntensity * 1.9}
          distance={6.8}
          decay={1.2}
          color={isFinanceMode ? "#ef4444" : "#ffd6a0"}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        {isFinanceMode && (
          <pointLight position={[0.52, 1.95, 1.55]} intensity={1.2} distance={4.5} color="#f59e0b" />
        )}

        {/* Dark Wood Floor & Matte Charcoal Back Wall */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[6.5, 6.5]} />
          <meshStandardMaterial map={woodTex} color="#2c2119" roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.45, -1.35]} receiveShadow>
          <planeGeometry args={[6.5, 3.1]} />
          <meshStandardMaterial color={isFinanceMode ? "#261015" : "#151820"} roughness={0.86} />
        </mesh>

        {/* Warm-Noir Dark Walnut Wall Slats (hidden in Scene 5 finance takeover) */}
        <group visible={!isFinanceMode}>
          {[-1.25, -0.95, -0.65, -0.35, -0.05, 0.25, 0.55, 0.85, 1.15].map((wx, idx) => (
            <mesh key={`slat_${idx}`} position={[wx, 1.45, -1.31]} receiveShadow>
              <boxGeometry args={[0.14, 2.8, 0.04]} />
              <meshStandardMaterial color="#241913" roughness={0.78} />
            </mesh>
          ))}
          {/* Warm Amber Brass Wall Sconce Centered Symmetrically High Above Characters */}
          <group position={[0.0, 2.22, -1.26]}>
            <mesh>
              <boxGeometry args={[0.22, 0.16, 0.05]} />
              <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.85} roughness={0.45} />
            </mesh>
          </group>
        </group>

        {/* 0.54m Living Desk (hidden in Scene 5 finance takeover) */}
        <group position={[0.0, 0, 0.0]} visible={!isFinanceMode}>
          <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.24, 0.045, 0.54]} />
            <meshStandardMaterial map={woodTex} color="#3a281d" roughness={0.55} />
          </mesh>
          {[-0.56, 0.56].map((lx) =>
            [-0.22, 0.22].map((lz) => (
              <mesh key={`${lx}_${lz}`} position={[lx, 0.36, lz]} castShadow>
                <boxGeometry args={[0.045, 0.72, 0.045]} />
                <meshStandardMaterial color="#1e2430" roughness={0.45} metalness={0.65} />
              </mesh>
            ))
          )}

          {/* Low-Profile Brass Jeweler Loupe & Digital Pocket Scale (Far Right Edge, Clear of Hands) */}
          <group position={[0.42, 0.775, 0.08]}>
            <mesh castShadow>
              <boxGeometry args={[0.13, 0.018, 0.16]} />
              <meshStandardMaterial color="#18181b" roughness={0.45} metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.012, -0.02]}>
              <boxGeometry args={[0.09, 0.008, 0.08]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.28} metalness={0.85} />
            </mesh>
          </group>

          {/* Obsidian Velvet Display Tray + Gold Bar + Magnet on Table Center */}
          <group position={[0.02, 0.77, 0.06]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.38, 0.022, 0.26]} />
              <meshStandardMaterial color="#0f1117" roughness={0.9} />
            </mesh>
            {/* Sealed Gold Card Lying Flat */}
            <mesh position={[-0.05, 0.016, 0.01]} rotation={[-Math.PI / 2, 0, 0.12]} castShadow>
              <boxGeometry args={[0.11, 0.16, 0.012]} />
              <meshStandardMaterial map={sealedGoldTex} roughness={0.65} />
            </mesh>
            {/* Cylinder Neodymium Magnet Beside Tray */}
            <mesh position={[0.10, 0.025, 0.02]} castShadow>
              <cylinderGeometry args={[0.028, 0.028, 0.036, 16]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.28} metalness={0.88} />
            </mesh>
          </group>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE D: FORENSIC REVEAL VERTICAL STACK MACRO (SCENE 4A, 6)       */}
      {/* ================================================================= */}
      <group visible={showForensic}>
        <ambientLight intensity={0.56} color="#586475" />
        <directionalLight position={[0.38, 1.75, 1.85]} intensity={1.5} color="#fde68a" />
        <pointLight
          position={[-0.36, 1.38, 0.88]}
          intensity={3.2}
          distance={4.2}
          decay={1.2}
          color="#ef4444"
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />

        <mesh position={[0, 1.16, -0.38]}>
          <planeGeometry args={[3.4, 2.9]} />
          <meshStandardMaterial color="#0b0e14" roughness={0.88} />
        </mesh>

        {/* TOP SLOT (y = 1.25, x = -0.04): Cracked CertiCard Showing QR CLONE + Iron Core Stuck to Magnet */}
        <group position={[-0.04, 1.25, 0.02]} rotation={[-0.05, 0.10, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.20, 0.295, 0.018]} />
            <meshStandardMaterial color="#eab308" roughness={0.35} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.185, 0.275]} />
            <meshStandardMaterial
              map={peeledFakeTex}
              emissive="#ffffff"
              emissiveMap={peeledFakeTex}
              emissiveIntensity={0.48}
              roughness={0.78}
            />
          </mesh>
          {/* Steel Magnet Snapped Onto Iron Edge of Ingot */}
          <group position={[0.125, -0.03, 0.022]} rotation={[0, 0, 0.14]}>
            <mesh castShadow>
              <boxGeometry args={[0.055, 0.145, 0.045]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.28} metalness={0.88} />
            </mesh>
            <mesh position={[-0.024, 0, 0]}>
              <boxGeometry args={[0.012, 0.147, 0.046]} />
              <meshStandardMaterial color="#b91c1c" roughness={0.42} />
            </mesh>
          </group>
        </group>

        {/* Crimson Forensic Conduit */}
        <mesh position={[0.01, 1.10, 0.02]} rotation={[0, 0, 0.26]}>
          <cylinderGeometry args={[0.005, 0.005, 0.13, 8]} />
          <meshBasicMaterial color="#ff3b4d" />
        </mesh>

        {/* BOTTOM SLOT (y = 0.96, x = +0.05): Tilted Phone (Domain Palsu -> -Rp 42.000.000) */}
        <group position={[0.05, 0.96, 0.04]} rotation={[-0.06, -0.14, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.185, 0.295, 0.018]} />
            <meshStandardMaterial color="#0f141c" roughness={0.32} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.010]}>
            <planeGeometry args={[0.165, 0.265]} />
            <meshStandardMaterial
              map={activePhoneTex}
              emissive="#ffffff"
              emissiveMap={activePhoneTex}
              emissiveIntensity={0.82}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Animated Red Forensic Laser Scan Line */}
        <mesh position={[0, forensicScanY, 0.12]}>
          <boxGeometry args={[0.42, 0.006, 0.008]} />
          <meshBasicMaterial color="#ff3b4d" />
        </mesh>
      </group>
    </group>
  );
};
