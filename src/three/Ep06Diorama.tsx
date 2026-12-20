import React, { useMemo } from "react";
import { PuppetScreenHorrorStage } from "./PuppetScreenHorrorStage";
import {
  getApkPhoneTexture,
  getLaptopWorkTexture,
  getRainyNightWindowTexture,
  getWoodPlankTexture,
} from "./proceduralTextures";

export type Ep06StageMode =
  | "apkHookMacro"
  | "puppetScreen"
  | "livingDeskMain"
  | "otpForensicMacro";

export type Ep06DioramaProps = {
  frame: number;
  stageMode: Ep06StageMode;
  tapBaseFrame: number;
  phoneMode?: "inviteApk" | "hijackedOtp" | "drained64m";
  showHookShadowEyes?: boolean;
  scanProgress?: number;
  isFinanceMode?: boolean;
  lampIntensity?: number;
};

export const Ep06Diorama: React.FC<Ep06DioramaProps> = ({
  frame,
  stageMode,
  tapBaseFrame,
  phoneMode = "inviteApk",
  showHookShadowEyes = false,
  scanProgress = 0,
  isFinanceMode = false,
  lampIntensity = 1.65,
}) => {
  const woodTex = useMemo(() => getWoodPlankTexture(3, 3), []);
  const deskTex = useMemo(() => getWoodPlankTexture(2, 1), []);
  const rainTex = useMemo(() => getRainyNightWindowTexture(), []);
  const laptopTex = useMemo(() => getLaptopWorkTexture(), []);

  const inviteTex = useMemo(() => getApkPhoneTexture("inviteApk"), []);
  const otpTex = useMemo(() => getApkPhoneTexture("hijackedOtp"), []);
  const drainedTex = useMemo(() => getApkPhoneTexture("drained64m"), []);

  const activePhoneTex =
    phoneMode === "drained64m"
      ? drainedTex
      : phoneMode === "hijackedOtp"
        ? otpTex
        : inviteTex;

  const tapRingPulse = frame >= 30 && frame < 110 ? 0.5 + 0.5 * Math.sin(frame * 0.45) : 0;
  const screenDarkGlitch = frame >= 36 && frame <= 44;
  const scanY = 1.44 - scanProgress * 0.60;

  return (
    <group>
      {/* ================================================================= */}
      {/* STAGE A: MACRO 3AM DESK PHONE HOOK (UNDANGAN_NIKAH.APK + AUTOTAP) */}
      {/* ================================================================= */}
      <group visible={stageMode === "apkHookMacro"}>
        <ambientLight intensity={0.46} color="#587086" />
        <directionalLight position={[0.3, 1.6, 1.5]} intensity={1.25} color="#fff1dc" />
        <pointLight
          position={[-0.3, 0.75, 0.65]}
          intensity={screenDarkGlitch ? 0.6 : 3.8}
          distance={4.5}
          decay={1.2}
          color={screenDarkGlitch ? "#ef4444" : "#22c55e"}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />

        {/* Wooden Night Study Desk Surface + Dark Wall */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]} receiveShadow>
          <planeGeometry args={[4.2, 4.2]} />
          <meshStandardMaterial map={woodTex} color="#281d15" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.65, -1.25]}>
          <planeGeometry args={[4.2, 2.8]} />
          <meshStandardMaterial color="#0b1016" roughness={0.92} />
        </mesh>

        {/* Eerie Silhouette Reflection Flash Behind Phone */}
        {showHookShadowEyes && (
          <group position={[0.20, 0.28, -0.78]} scale={[0.70, 0.70, 0.70]}>
            <mesh position={[0, 0.26, 0]}>
              <sphereGeometry args={[0.16, 16, 14]} />
              <meshBasicMaterial color="#07050a" />
            </mesh>
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.14, 0.20, 0.46, 14]} />
              <meshBasicMaterial color="#07050a" />
            </mesh>
            {([-1, 1] as const).map((side) => (
              <mesh key={side} position={[side * 0.054, 0.28, 0.14]}>
                <sphereGeometry args={[0.015, 8, 6]} />
                <meshBasicMaterial color="#ff3b4d" />
              </mesh>
            ))}
          </group>
        )}

        {/* Upright Hero Phone Prop on Stand (center y ~ 0.12) */}
        <group position={[0, 0.10, 0.02]} rotation={[-0.22, -0.04, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.25, 0.44, 0.022]} />
            <meshStandardMaterial color="#0f141c" roughness={0.32} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[0.225, 0.395]} />
            <meshStandardMaterial
              map={screenDarkGlitch ? otpTex : inviteTex}
              emissive="#ffffff"
              emissiveMap={screenDarkGlitch ? otpTex : inviteTex}
              emissiveIntensity={screenDarkGlitch ? 0.32 : 0.85}
              roughness={0.22}
            />
          </mesh>
          {/* Autonomous Ghost Tap Ripple Over INSTALL Button */}
          {tapRingPulse > 0.1 && (
            <mesh position={[0, -0.115, 0.016]} scale={[0.8 + tapRingPulse * 0.7, 0.8 + tapRingPulse * 0.7, 1]}>
              <ringGeometry args={[0.022, 0.032, 20]} />
              <meshBasicMaterial color="#ff4757" transparent opacity={tapRingPulse * 0.85} />
            </mesh>
          )}
        </group>

        {/* Ceramic Coffee Mug Beside Phone */}
        <group position={[0.24, -0.14, -0.12]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.055, 0.048, 0.12, 18]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.35} />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE B: HORROR CUTAWAY (PUPPET MASTER HANDS & CRIMSON OTP VOID)  */}
      {/* ================================================================= */}
      <PuppetScreenHorrorStage
        frame={frame}
        tapBaseFrame={tapBaseFrame}
        visible={stageMode === "puppetScreen"}
      />

      {/* ================================================================= */}
      {/* STAGE C: 3 AM LIVING / STUDY TABLE INTERIOR (SCENE 3, 5)          */}
      {/* ================================================================= */}
      <group visible={stageMode === "livingDeskMain"}>
        <ambientLight intensity={isFinanceMode ? 0.44 : 0.58} color="#4d6075" />
        <directionalLight position={[-0.7, 2.0, 2.4]} intensity={1.65} color="#dbeafe" />
        <pointLight
          position={[-0.44, 1.32, 0.25]}
          intensity={isFinanceMode ? 2.6 : lampIntensity * 1.9}
          distance={6.8}
          decay={1.2}
          color={isFinanceMode ? "#ef4444" : "#ffd6a0"}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        {isFinanceMode && (
          <pointLight position={[0.52, 1.95, 1.55]} intensity={1.15} distance={4.5} color="#f59e0b" />
        )}

        {/* Bedroom Wood Plank Floor & Back Walls */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[6.5, 6.5]} />
          <meshStandardMaterial map={woodTex} color="#3a2b21" roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.35, -1.35]} receiveShadow>
          <planeGeometry args={[6.5, 2.9]} />
          <meshStandardMaterial color={isFinanceMode ? "#2a1216" : "#1c2530"} roughness={0.86} />
        </mesh>

        {/* Rainy 3 AM Window on Back Wall */}
        <group position={[0.52, 1.48, -1.32]}>
          <mesh>
            <boxGeometry args={[0.88, 1.04, 0.05]} />
            <meshStandardMaterial color="#1f2937" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.028]}>
            <planeGeometry args={[0.78, 0.94]} />
            <meshStandardMaterial
              map={rainTex}
              emissive="#1e3a5f"
              emissiveMap={rainTex}
              emissiveIntensity={0.72}
              roughness={0.25}
            />
          </mesh>
        </group>

        {/* Compact Minimalist Desk (hidden during Scene 5 finance takeover for pure studio void) */}
        <group position={[0.0, 0, 0.28]} visible={!isFinanceMode}>
          {/* Tabletop */}
          <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.18, 0.045, 0.54]} />
            <meshStandardMaterial map={deskTex} color="#473325" roughness={0.55} />
          </mesh>
          {/* 4 Slim Matte Metal Table Legs */}
          {[-0.53, 0.53].map((lx) =>
            [-0.22, 0.22].map((lz) => (
              <mesh key={`${lx}_${lz}`} position={[lx, 0.36, lz]} castShadow>
                <boxGeometry args={[0.045, 0.72, 0.045]} />
                <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.65} />
              </mesh>
            ))
          )}

          {/* Architect Desk Lamp (Far Left Corner, clear of Sari's arm/phone) */}
          <group position={[-0.49, 0.765, -0.02]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.068, 0.078, 0.024, 16]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.16, 0]} rotation={[0.18, 0, -0.15]}>
              <cylinderGeometry args={[0.011, 0.011, 0.34, 10]} />
              <meshStandardMaterial color="#1e293b" metalness={0.65} />
            </mesh>
            <mesh position={[0.055, 0.31, 0.035]} rotation={[0.4, 0, -0.4]}>
              <coneGeometry args={[0.068, 0.10, 16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.6} />
            </mesh>
          </group>

          {/* Closed / Muted Late-Night Laptop */}
          <group position={[-0.14, 0.765, 0.02]} rotation={[0, 0.18, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.32, 0.014, 0.22]} />
              <meshStandardMaterial color="#1e293b" roughness={0.38} metalness={0.65} />
            </mesh>
            <mesh position={[0, 0.105, -0.105]} rotation={[-0.22, 0, 0]}>
              <boxGeometry args={[0.32, 0.21, 0.010]} />
              <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0.105, -0.098]} rotation={[-0.22, 0, 0]}>
              <planeGeometry args={[0.295, 0.185]} />
              <meshStandardMaterial map={laptopTex} emissive="#38bdf8" emissiveMap={laptopTex} emissiveIntensity={0.28} />
            </mesh>
          </group>

          {/* Ceramic Mug on Table */}
          <mesh position={[0.34, 0.82, 0.06]} castShadow>
            <cylinderGeometry args={[0.042, 0.036, 0.11, 16]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.38} />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE D: FORENSIC REVEAL VERTICAL STACK MACRO (SCENE 4A)          */}
      {/* ================================================================= */}
      <group visible={stageMode === "otpForensicMacro"}>
        <ambientLight intensity={0.56} color="#587088" />
        <directionalLight position={[0.3, 1.7, 1.8]} intensity={1.55} color="#e2e8f0" />
        <pointLight
          position={[-0.22, 1.35, 0.85]}
          intensity={3.6}
          distance={4.2}
          decay={1.2}
          color="#ef4444"
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />

        {/* Slate Forensic Backdrop */}
        <mesh position={[0, 1.18, -0.36]}>
          <planeGeometry args={[3.2, 2.8]} />
          <meshStandardMaterial color="#0b0e14" roughness={0.88} />
        </mesh>

        {/* TOP (y = 1.32): Hijacked M-Banking Phone Showing -Rp 64.500.000 (clean below alert card) */}
        <group position={[-0.08, 1.32, 0.02]} rotation={[-0.06, 0.14, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.19, 0.31, 0.018]} />
            <meshStandardMaterial color="#0f141c" roughness={0.3} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.010]}>
            <planeGeometry args={[0.17, 0.28]} />
            <meshStandardMaterial
              map={activePhoneTex}
              emissive="#ffffff"
              emissiveMap={activePhoneTex}
              emissiveIntensity={0.86}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Glowing Crimson Intercept Beam + OTP Card Module (y = 0.99, clean above subtitles) */}
        <mesh position={[0.02, 1.15, 0.02]} rotation={[0, 0, 0.32]}>
          <cylinderGeometry args={[0.006, 0.006, 0.20, 8]} />
          <meshBasicMaterial color="#ff3b4d" />
        </mesh>

        <group position={[0.08, 0.99, 0.04]} rotation={[-0.08, -0.16, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.21, 0.29, 0.018]} />
            <meshStandardMaterial color="#1a090e" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.010]}>
            <planeGeometry args={[0.19, 0.265]} />
            <meshStandardMaterial
              map={otpTex}
              emissive="#ffffff"
              emissiveMap={otpTex}
              emissiveIntensity={0.84}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Animated Red Forensic Laser Scan Line */}
        <mesh position={[0, scanY, 0.12]}>
          <boxGeometry args={[0.42, 0.006, 0.008]} />
          <meshBasicMaterial color="#ff3b4d" />
        </mesh>
      </group>
    </group>
  );
};
