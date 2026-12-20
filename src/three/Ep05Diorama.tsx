import React, { useMemo } from "react";
import { AtmGhostMirrorStage } from "./AtmGhostMirrorStage";
import {
  getAtmCardTexture,
  getAtmScreenTexture,
  getCheckeredTileTexture,
  getFakeStickerTexture,
  getRainyNightWindowTexture,
} from "./proceduralTextures";

export type Ep05StageMode = "atmHookMacro" | "atmGhostMirror" | "boothMain" | "forensicMacro";

export type Ep05DioramaProps = {
  frame: number;
  stageMode: Ep05StageMode;
  tapBaseFrame: number;
  atmScreenMode?: "swallowed" | "drained38m";
  showHookShadowFlash?: boolean;
  scanProgress?: number;
  isFinanceMode?: boolean;
  isPunchCameraClose?: boolean;
  lampIntensity?: number;
};

export const Ep05Diorama: React.FC<Ep05DioramaProps> = ({
  frame,
  stageMode,
  tapBaseFrame,
  atmScreenMode = "swallowed",
  showHookShadowFlash = false,
  scanProgress = 0,
  isFinanceMode = false,
  isPunchCameraClose = false,
  lampIntensity = 1.75,
}) => {
  const tileTex = useMemo(() => getCheckeredTileTexture(), []);
  const rainTex = useMemo(() => getRainyNightWindowTexture(), []);
  const swallowedTex = useMemo(() => getAtmScreenTexture("swallowed"), []);
  const drainedTex = useMemo(() => getAtmScreenTexture("drained38m"), []);
  const stickerTex = useMemo(() => getFakeStickerTexture(), []);
  const atmCardTex = useMemo(() => getAtmCardTexture(), []);

  const atmScreenTex = atmScreenMode === "drained38m" ? drainedTex : swallowedTex;
  const activeLamp = showHookShadowFlash ? 0.45 : lampIntensity;
  const pinholeGlow = 0.65 + 0.55 * Math.sin(frame * 0.45);
  const scanY = 1.48 - scanProgress * 0.62;

  return (
    <group>
      {/* ================================================================= */}
      {/* STAGE A: MACRO HOOK ATM SLOT + KARTU TERTELAN + SHADOW FLASH     */}
      {/* ================================================================= */}
      <group visible={stageMode === "atmHookMacro"}>
        <ambientLight intensity={0.48} color="#587088" />
        <directionalLight position={[-0.4, 1.8, 1.8]} intensity={1.35} color="#cbd5e1" />
        <pointLight
          position={[-0.65, 1.95, 1.15]}
          intensity={activeLamp * 1.9}
          distance={5.2}
          decay={1.2}
          color={showHookShadowFlash ? "#ef4444" : "#93c5fd"}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />

        {/* Back Booth Wall + Glass Window Edge */}
        <mesh position={[0, 1.3, -0.95]}>
          <planeGeometry args={[3.4, 2.8]} />
          <meshStandardMaterial color="#182230" roughness={0.85} />
        </mesh>

        {/* Brief Silhouette Flash Visible Peeking Right Side Beside ATM */}
        {showHookShadowFlash && (
          <group position={[0.27, 1.56, -0.32]} scale={[0.68, 0.68, 0.68]}>
            <mesh position={[0, 0.25, 0]}>
              <sphereGeometry args={[0.16, 16, 14]} />
              <meshBasicMaterial color="#07050a" />
            </mesh>
            <mesh position={[0, -0.06, 0]}>
              <cylinderGeometry args={[0.14, 0.21, 0.46, 14]} />
              <meshBasicMaterial color="#07050a" />
            </mesh>
            {([-1, 1] as const).map((s) => (
              <mesh key={s} position={[s * 0.052, 0.26, 0.156]}>
                <sphereGeometry args={[0.015, 8, 6]} />
                <meshBasicMaterial color="#ef4444" />
              </mesh>
            ))}
          </group>
        )}

        {/* Macro ATM Brushed-Metal Fascia Centered for Narrow 9:16 (width 0.56m) */}
        <group position={[0, 1.28, -0.04]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.58, 1.05, 0.34]} />
            <meshStandardMaterial color="#27323f" roughness={0.42} metalness={0.62} />
          </mesh>
          {/* Screen Frame & Display */}
          <mesh position={[0, 0.25, 0.172]}>
            <boxGeometry args={[0.42, 0.31, 0.016]} />
            <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.25, 0.181]}>
            <planeGeometry args={[0.37, 0.27]} />
            <meshStandardMaterial
              map={atmScreenTex}
              emissive="#ffffff"
              emissiveMap={atmScreenTex}
              emissiveIntensity={0.82}
              roughness={0.78}
            />
          </mesh>

          {/* Suspicious Bright Yellow Call-Center Sticker Taped Left of Keypad */}
          <mesh position={[-0.14, -0.02, 0.174]} rotation={[0, 0, -0.04]}>
            <planeGeometry args={[0.20, 0.105]} />
            <meshStandardMaterial
              map={stickerTex}
              emissive="#facc15"
              emissiveMap={stickerTex}
              emissiveIntensity={0.28}
              roughness={0.35}
            />
          </mesh>

          {/* Chunky Translucent Green Fake Card Skimmer Over Slot + Jammed Edge of Debit Card */}
          <group position={[0.13, -0.02, 0.184]}>
            <mesh castShadow>
              <boxGeometry args={[0.155, 0.085, 0.046]} />
              <meshStandardMaterial
                color="#166534"
                emissive="#15803d"
                emissiveIntensity={0.42}
                roughness={0.32}
              />
            </mesh>
            {/* Jammed Slot & Exposed Edge of Debit Card */}
            <mesh position={[0, 0, 0.024]}>
              <boxGeometry args={[0.105, 0.016, 0.008]} />
              <meshStandardMaterial color="#090b0f" roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.004, 0.038]} rotation={[0.42, 0, 0.04]} castShadow>
              <boxGeometry args={[0.095, 0.005, 0.045]} />
              <meshStandardMaterial map={atmCardTex} roughness={0.45} metalness={0.3} />
            </mesh>
          </group>

          {/* Keypad Privacy Hood + Tiny Blinking Red Pinhole Dot Underneath */}
          <group position={[0, -0.25, 0.20]}>
            {/* Hood Roof & Sides */}
            <mesh position={[0, 0.09, 0.03]}>
              <boxGeometry args={[0.29, 0.018, 0.14]} />
              <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.65} />
            </mesh>
            {[-0.136, 0.136].map((sx, idx) => (
              <mesh key={idx} position={[sx, 0.01, 0.03]}>
                <boxGeometry args={[0.018, 0.16, 0.14]} />
                <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.65} />
              </mesh>
            ))}
            {/* Pinhole Red Dot Hidden Under Right Corner of Hood */}
            <mesh position={[0.10, 0.078, 0.068]}>
              <sphereGeometry args={[0.007, 10, 8]} />
              <meshBasicMaterial color={pinholeGlow > 0.72 ? "#ff2438" : "#5e0e16"} />
            </mesh>
            {/* Sloped Keypad Deck */}
            <mesh position={[0, -0.05, 0.015]} rotation={[-0.45, 0, 0]}>
              <boxGeometry args={[0.24, 0.02, 0.16]} />
              <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.75} />
            </mesh>
            {/* 3x4 Silver Keypad Buttons */}
            {[0, 1, 2, 3].map((r) =>
              [-1, 0, 1].map((c) => (
                <mesh
                  key={`${r}_${c}`}
                  position={[c * 0.052, -0.035 + (1.5 - r) * 0.014, 0.025 + r * 0.026]}
                  rotation={[-0.45, 0, 0]}
                >
                  <boxGeometry args={[0.036, 0.012, 0.020]} />
                  <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.7} />
                </mesh>
              ))
            )}
          </group>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE B: HORROR CUTAWAY (GHOST SHADOW BEHIND GLASS + PINHOLE GLINT) */}
      {/* ================================================================= */}
      <AtmGhostMirrorStage
        frame={frame}
        tapBaseFrame={tapBaseFrame}
        visible={stageMode === "atmGhostMirror"}
      />

      {/* ================================================================= */}
      {/* STAGE C: FULL 24-HOUR ATM BOOTH (SCENE 3, 5, 6)                   */}
      {/* ================================================================= */}
      <group visible={stageMode === "boothMain"}>
        <ambientLight intensity={isFinanceMode ? 0.44 : 0.62} color="#587084" />
        <directionalLight position={[-0.8, 2.2, 2.5]} intensity={1.75} color="#dbeafe" />
        <pointLight
          position={[0.0, 2.35, 0.35]}
          intensity={isFinanceMode ? 2.8 : activeLamp * 2.2}
          distance={7.5}
          decay={1.2}
          color={isFinanceMode ? "#ef4444" : "#bae6fd"}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        {isFinanceMode && (
          <pointLight position={[0.52, 1.58, 1.55]} intensity={1.15} distance={4.5} color="#f59e0b" />
        )}

        {/* Booth Tile Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[6.5, 6.5]} />
          <meshStandardMaterial map={tileTex} color="#4e5964" roughness={0.55} />
        </mesh>

        {/* Left Booth Masonry Wall + Ceiling */}
        <mesh position={[-1.4, 1.35, -0.1]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[4.5, 2.9]} />
          <meshStandardMaterial color={isFinanceMode ? "#2a1216" : "#1f2b38"} roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.65, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.5, 4.5]} />
          <meshStandardMaterial color="#111827" roughness={0.9} />
        </mesh>

        {/* Sleek Architectural Overhead Booth Tube Trim */}
        <group position={[-0.38, 2.18, -0.20]} rotation={[0, 0.52, 0]}>
          <mesh>
            <boxGeometry args={[0.56, 0.06, 0.12]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.6} />
          </mesh>
          <mesh position={[0, -0.032, 0.02]}>
            <boxGeometry args={[0.48, 0.015, 0.04]} />
            <meshBasicMaterial color="#bae6fd" />
          </mesh>
        </group>

        {/* Rainy Back Glass Partition Separating Booth from Dark Exterior Street */}
        <group position={[0.0, 1.25, -0.74]}>
          <mesh position={[0, 0, 0]}>
            <planeGeometry args={[3.4, 2.6]} />
            <meshPhysicalMaterial
              map={rainTex}
              color="#93b4cc"
              transparent
              opacity={0.28}
              roughness={0.22}
              metalness={0.08}
            />
          </mesh>
          {/* Steel Partition Frame */}
          {[-0.56, 0.56].map((gx, i) => (
            <mesh key={i} position={[gx, 0, 0]}>
              <boxGeometry args={[0.06, 2.6, 0.06]} />
              <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, -0.45, 0]}>
            <boxGeometry args={[3.4, 0.05, 0.06]} />
            <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.6} />
          </mesh>
        </group>

        {/* Exterior Night Street Backdrop Behind Glass Partition */}
        <mesh position={[0, 1.35, -2.1]}>
          <planeGeometry args={[4.5, 3.0]} />
          <meshStandardMaterial color="#122132" emissive="#0b1724" emissiveIntensity={0.5} />
        </mesh>

        {/* Full 3D ATM Kiosk Inside Booth (left-foreground, clear gap for Stranger outside) */}
        <group position={[-0.46, 0, -0.18]} rotation={[0, 0.50, 0]}>
          {/* Lower Pedestal & Upper Cabinet */}
          <mesh position={[0, 0.50, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 1.00, 0.42]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.55} />
          </mesh>
          <mesh position={[0, 1.36, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.74, 0.38]} />
            <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.6} />
          </mesh>
          {/* Glowing ATM Display */}
          <mesh position={[0, 1.48, 0.194]}>
            <planeGeometry args={[0.31, 0.23]} />
            <meshStandardMaterial
              map={atmScreenTex}
              emissive="#ffffff"
              emissiveMap={atmScreenTex}
              emissiveIntensity={0.8}
              roughness={0.78}
            />
          </mesh>
          {/* Yellow Fake Call-Center Sticker on Machine */}
          <mesh position={[-0.12, 1.24, 0.194]}>
            <planeGeometry args={[0.16, 0.084]} />
            <meshStandardMaterial map={stickerTex} roughness={0.35} />
          </mesh>
          {/* Green Fake Card Skimmer Cover + Jammed Slot */}
          <group position={[0.11, 1.24, 0.205]}>
            <mesh>
              <boxGeometry args={[0.11, 0.065, 0.032]} />
              <meshStandardMaterial color="#166534" emissive="#15803d" emissiveIntensity={0.38} />
            </mesh>
            <mesh position={[0, 0, 0.017]}>
              <boxGeometry args={[0.075, 0.012, 0.005]} />
              <meshStandardMaterial color="#090b0f" />
            </mesh>
          </group>
          {/* Keypad Shelf + Micro Camera Hood */}
          <mesh position={[0, 1.04, 0.23]} rotation={[-0.28, 0, 0]}>
            <boxGeometry args={[0.26, 0.04, 0.14]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.65} />
          </mesh>
          {/* Pinhole Camera Red Blink Accent (closeup in Punchline) */}
          <group position={[0.11, 1.09, 0.25]}>
            <mesh>
              <boxGeometry args={[0.045, 0.022, 0.03]} />
              <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.6} />
            </mesh>
            <mesh position={[0.012, 0, 0.016]}>
              <sphereGeometry args={[0.0055, 8, 6]} />
              <meshBasicMaterial color={isPunchCameraClose || pinholeGlow > 0.72 ? "#ff2438" : "#6b0f1a"} />
            </mesh>
          </group>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE D: FORENSIC REVEAL VERTICAL STACK MACRO (SCENE 4A)          */}
      {/* ================================================================= */}
      <group visible={stageMode === "forensicMacro"}>
        <ambientLight intensity={0.56} color="#587088" />
        <directionalLight position={[0.3, 1.8, 1.8]} intensity={1.6} color="#e2e8f0" />
        <pointLight
          position={[-0.25, 1.45, 0.85]}
          intensity={3.6}
          distance={4.2}
          decay={1.2}
          color="#ef4444"
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />

        {/* Dark Forensic Evidence Slate Backing */}
        <mesh position={[0, 1.25, -0.35]}>
          <planeGeometry args={[3.2, 2.8]} />
          <meshStandardMaterial color="#0b1016" roughness={0.88} />
        </mesh>

        {/* TOP ITEM (y = 1.44): Keypad Privacy Hood + Exposed Pinhole Camera Lens */}
        <group position={[0, 1.44, 0.02]} rotation={[0.26, -0.14, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.34, 0.04, 0.15]} />
            <meshStandardMaterial color="#1e293b" roughness={0.42} metalness={0.65} />
          </mesh>
          <mesh position={[0.08, -0.03, 0.03]}>
            <boxGeometry args={[0.075, 0.028, 0.05]} />
            <meshStandardMaterial color="#090d14" roughness={0.35} metalness={0.6} />
          </mesh>
          {/* Glowing Spy Lens & Crimson LED */}
          <mesh position={[0.065, -0.03, 0.056]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.011, 0.011, 0.008, 14]} />
            <meshPhysicalMaterial color="#111827" roughness={0.08} metalness={0.9} clearcoat={1} />
          </mesh>
          <mesh position={[0.102, -0.026, 0.056]}>
            <sphereGeometry args={[0.007, 10, 8]} />
            <meshBasicMaterial color="#ff2438" />
          </mesh>
        </group>

        {/* MIDDLE ITEM (y = 1.22): Detached Green Fake Skimmer Cover Exposing Red Microchip PCB */}
        <group position={[0, 1.22, 0.04]} rotation={[-0.18, 0.24, -0.05]}>
          <mesh position={[-0.04, 0.01, 0]} castShadow>
            <boxGeometry args={[0.24, 0.13, 0.055]} />
            <meshStandardMaterial color="#166534" emissive="#15803d" emissiveIntensity={0.35} roughness={0.34} />
          </mesh>
          <mesh position={[-0.04, 0.01, 0.029]}>
            <boxGeometry args={[0.16, 0.020, 0.006]} />
            <meshStandardMaterial color="#090b0f" />
          </mesh>
          <mesh position={[0.10, -0.02, 0.034]} rotation={[0.08, -0.15, 0.12]}>
            <boxGeometry args={[0.105, 0.080, 0.012]} />
            <meshStandardMaterial color="#991b1b" emissive="#7f1d1d" emissiveIntensity={0.4} roughness={0.4} />
          </mesh>
          <mesh position={[0.10, -0.02, 0.041]}>
            <boxGeometry args={[0.034, 0.034, 0.006]} />
            <meshStandardMaterial color="#eab308" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>

        {/* BOTTOM ITEM (y = 1.00): Yellow Fake Call-Center Sticker (cleanly above captions) */}
        <group position={[0, 1.00, 0.04]} rotation={[-0.10, -0.08, 0.03]}>
          <mesh castShadow>
            <boxGeometry args={[0.34, 0.165, 0.010]} />
            <meshStandardMaterial
              map={stickerTex}
              emissive="#facc15"
              emissiveMap={stickerTex}
              emissiveIntensity={0.26}
              roughness={0.35}
            />
          </mesh>
        </group>

        {/* Animated Red Forensic Laser Scan Line */}
        <mesh position={[0, scanY, 0.11]}>
          <boxGeometry args={[0.42, 0.006, 0.008]} />
          <meshBasicMaterial color="#ff3b4d" />
        </mesh>
      </group>
    </group>
  );
};
