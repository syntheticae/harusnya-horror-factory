import React, { useMemo } from "react";
import { CashLaundryVoidStage } from "./CashLaundryVoidStage";
import {
  getMaisonSignTexture,
  getPosMonitorTexture,
  getReceiptScrollTexture,
  getWoodPlankTexture,
} from "./proceduralTextures";

export type Ep10StageMode =
  | "hook_macro"
  | "horror_cutaway"
  | "restaurant"
  | "twist_macro"
  | "finance"
  | "punchline";

export type Ep10DioramaProps = {
  frame: number;
  stageMode: Ep10StageMode;
  cutawayBaseFrame: number;
  showHookShadowEyes?: boolean;
  scanProgress?: number;
  isFinanceMode?: boolean;
  showWallSign?: boolean;
  lampIntensity?: number;
};

export const Ep10Diorama: React.FC<Ep10DioramaProps> = ({
  frame,
  stageMode,
  cutawayBaseFrame,
  showHookShadowEyes = false,
  scanProgress = 0,
  isFinanceMode = false,
  showWallSign = true,
  lampIntensity = 1.65,
}) => {
  const ghostReceiptTex = useMemo(() => getReceiptScrollTexture("ghostPrint"), []);
  const laundryReceiptTex = useMemo(() => getReceiptScrollTexture("laundry28b"), []);
  const posMonitorTex = useMemo(() => getPosMonitorTexture(), []);
  const maisonSignTex = useMemo(() => getMaisonSignTexture(), []);
  const woodTex = useMemo(() => getWoodPlankTexture(3, 3), []);

  const isHookGlitch = frame >= 22 && frame <= 36;
  // Subtle feed motion as thermal printer spits out midnight receipts
  const feedStepY = -0.02 + Math.sin(frame * 0.24) * 0.014 - Math.min(0.06, frame * 0.0004);
  const forensicScanY = 1.44 - scanProgress * 0.62;
  const showInterior = stageMode === "restaurant" || stageMode === "finance";

  return (
    <group>
      {/* ================================================================= */}
      {/* STAGE A: 00:14 WIB MACRO THERMAL PRINTER PRINTING ALONE HOOK      */}
      {/* ================================================================= */}
      <group visible={stageMode === "hook_macro"}>
        <ambientLight intensity={0.48} color="#586475" />
        <directionalLight position={[0.45, 1.5, 1.45]} intensity={1.38} color="#e2e8f0" />
        <pointLight
          position={[-0.36, 0.72, 0.65]}
          intensity={isHookGlitch ? 3.2 : 2.5}
          distance={4.5}
          decay={1.2}
          color={isHookGlitch ? "#ef4444" : "#f59e0b"}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />

        {/* Dark Marble Cashier Surface + Empty Luxury Hall Backdrop */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]} receiveShadow>
          <planeGeometry args={[4.4, 4.4]} />
          <meshStandardMaterial color="#12151d" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.65, -1.25]}>
          <planeGeometry args={[4.4, 2.8]} />
          <meshStandardMaterial color="#090b10" roughness={0.92} />
        </mesh>

        {/* Subtle Silhouette Eyes Flash Behind Glass Partition */}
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
              <mesh key={`pe_${side}`} position={[side * 0.054, 0.28, 0.166]}>
                <boxGeometry args={[0.036, 0.010, 0.008]} />
                <meshBasicMaterial color="#ff3b4d" />
              </mesh>
            ))}
          </group>
        )}

        {/* Hero Thermal POS Printer + Spilling Receipt Strip (raised cleanly above captions) */}
        <group position={[0, 0.07, 0.02]} rotation={[0.06, 0.14, 0]}>
          {/* Matte Obsidian Printer Housing */}
          <mesh position={[0, 0.19, -0.04]} castShadow receiveShadow>
            <boxGeometry args={[0.30, 0.18, 0.26]} />
            <meshStandardMaterial color="#181e29" roughness={0.42} metalness={0.62} />
          </mesh>
          {/* Crimson Activity LED Strip */}
          <mesh position={[0, 0.22, 0.092]}>
            <boxGeometry args={[0.22, 0.016, 0.008]} />
            <meshBasicMaterial color="#ff3b4d" />
          </mesh>
          {/* Printed Receipt Paper Spilling Out Forward */}
          <group position={[0, 0.04 + feedStepY, 0.11]} rotation={[-0.22, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.22, 0.34, 0.008]} />
              <meshStandardMaterial color="#e7e5e4" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0, 0.006]}>
              <planeGeometry args={[0.205, 0.32]} />
              <meshStandardMaterial
                map={ghostReceiptTex}
                emissive="#ffffff"
                emissiveMap={ghostReceiptTex}
                emissiveIntensity={0.44}
                roughness={0.78}
              />
            </mesh>
          </group>
        </group>

        {/* Empty Wine Glass Silhouette On Counter Edge */}
        <mesh position={[-0.25, -0.14, -0.10]} castShadow>
          <cylinderGeometry args={[0.045, 0.038, 0.16, 14]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.5} transparent opacity={0.45} />
        </mesh>
      </group>

      {/* ================================================================= */}
      {/* STAGE B: NOIR-HORROR CUTAWAY (RECEIPT WATERFALL & SHADOW BOSS)    */}
      {/* ================================================================= */}
      <CashLaundryVoidStage
        frame={frame}
        baseFrame={cutawayBaseFrame}
        visible={stageMode === "horror_cutaway"}
      />

      {/* ================================================================= */}
      {/* STAGE C: EMPTY LUXURY RESTAURANT MAISON NOIR (SCENE 3, 4B, 5)     */}
      {/* ================================================================= */}
      <group visible={showInterior}>
        <ambientLight intensity={isFinanceMode ? 0.44 : 0.60} color="#586475" />
        <directionalLight position={[-0.7, 2.0, 2.4]} intensity={1.65} color="#fde68a" />
        <pointLight
          position={[-0.45, 1.40, 0.32]}
          intensity={isFinanceMode ? 2.6 : lampIntensity * 1.9}
          distance={6.8}
          decay={1.2}
          color={isFinanceMode ? "#ef4444" : "#fcd34d"}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        {isFinanceMode && (
          <pointLight position={[0.52, 1.95, 1.55]} intensity={1.2} distance={4.5} color="#f59e0b" />
        )}

        {/* Polished Dark Herringbone Floor & Obsidian Dining Wall */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[6.5, 6.5]} />
          <meshStandardMaterial map={woodTex} color="#171920" roughness={0.68} />
        </mesh>
        <mesh position={[0, 1.45, -1.35]} receiveShadow>
          <planeGeometry args={[6.5, 3.1]} />
          <meshStandardMaterial color={isFinanceMode ? "#240c12" : "#11131a"} roughness={0.86} />
        </mesh>

        {/* Gold MAISON NOIR Wall Fascia & Empty White-Linen Tables (hidden in Scene 5; sign hidden under Scene 4 alert card) */}
        <group visible={!isFinanceMode}>
          <mesh position={[0, 2.24, -1.30]} visible={showWallSign}>
            <planeGeometry args={[1.18, 0.42]} />
            <meshStandardMaterial
              map={maisonSignTex}
              emissive="#fbbf24"
              emissiveMap={maisonSignTex}
              emissiveIntensity={0.38}
              roughness={0.78}
            />
          </mesh>
          {/* Two Empty Ghostly Candlelit Tables in Background */}
          {[-0.68, 0.68].map((tx, tid) => (
            <group key={`etable_${tid}`} position={[tx, 0, -0.96]}>
              <mesh position={[0, 0.72, 0]}>
                <cylinderGeometry args={[0.30, 0.30, 0.04, 18]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.36, 0]}>
                <cylinderGeometry args={[0.04, 0.06, 0.72, 12]} />
                <meshStandardMaterial color="#1e293b" roughness={0.5} />
              </mesh>
              {/* Small Warm Candle */}
              <mesh position={[0, 0.77, 0]}>
                <cylinderGeometry args={[0.022, 0.022, 0.06, 10]} />
                <meshBasicMaterial color="#fbbf24" />
              </mesh>
            </group>
          ))}
        </group>

        {/* 0.54m Black Marble Cashier Counter (hidden in Scene 5 finance takeover) */}
        <group position={[0, 0, 0]} visible={!isFinanceMode}>
          <mesh position={[0, 0.37, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.22, 0.74, 0.50]} />
            <meshStandardMaterial color="#101319" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.755, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.26, 0.042, 0.54]} />
            <meshStandardMaterial color="#1e2430" roughness={0.52} />
          </mesh>
          {/* POS Monitor Facing Camera/Chef */}
          <group position={[-0.14, 0.89, 0.04]} rotation={[-0.12, 0.14, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.28, 0.18, 0.018]} />
              <meshStandardMaterial color="#0f141c" roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.011]}>
              <planeGeometry args={[0.255, 0.158]} />
              <meshStandardMaterial
                map={posMonitorTex}
                emissive="#ffffff"
                emissiveMap={posMonitorTex}
                emissiveIntensity={0.65}
                roughness={0.78}
              />
            </mesh>
          </group>
          {/* Compact Thermal Printer Beside Monitor */}
          <mesh position={[0.16, 0.82, 0.06]} castShadow>
            <boxGeometry args={[0.14, 0.09, 0.16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE D1: TWIST MACRO VERTICAL STACK (SCENE 4A)                   */}
      {/* ================================================================= */}
      <group visible={stageMode === "twist_macro"}>
        <ambientLight intensity={0.56} color="#586475" />
        <directionalLight position={[0.38, 1.75, 1.85]} intensity={1.5} color="#e2e8f0" />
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
          <meshStandardMaterial color="#0b0d12" roughness={0.88} />
        </mesh>

        {/* TOP SLOT (y = 1.25, x = -0.02): POS Monitor ("0 / 24 MEJA • 420 TRANSAKSI • Rp 93.400.000") */}
        <group position={[-0.02, 1.25, 0.02]} rotation={[-0.05, 0.08, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.32, 0.21, 0.020]} />
            <meshStandardMaterial color="#0f141c" roughness={0.35} metalness={0.72} />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[0.295, 0.185]} />
            <meshStandardMaterial
              map={posMonitorTex}
              emissive="#ffffff"
              emissiveMap={posMonitorTex}
              emissiveIntensity={0.68}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Crimson Forensic Conduit */}
        <mesh position={[0.01, 1.12, 0.02]} rotation={[0, 0, 0.24]}>
          <cylinderGeometry args={[0.005, 0.005, 0.12, 8]} />
          <meshBasicMaterial color="#ff3b4d" />
        </mesh>

        {/* BOTTOM SLOT (y = 0.96, x = +0.04): Forensic Audit Receipt ("OMZET Rp 2.8M / PENCUCIAN UANG GELAP") */}
        <group position={[0.04, 0.96, 0.04]} rotation={[-0.05, -0.10, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.195, 0.285, 0.016]} />
            <meshStandardMaterial color="#181115" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.010]}>
            <planeGeometry args={[0.18, 0.265]} />
            <meshStandardMaterial
              map={laundryReceiptTex}
              emissive="#ffffff"
              emissiveMap={laundryReceiptTex}
              emissiveIntensity={0.65}
              roughness={0.78}
            />
          </mesh>
        </group>

        <mesh position={[0, forensicScanY, 0.12]}>
          <boxGeometry args={[0.42, 0.006, 0.008]} />
          <meshBasicMaterial color="#ff3b4d" />
        </mesh>
      </group>

      {/* ================================================================= */}
      {/* STAGE D2: PUNCHLINE BACKLIT DOORWAY & BLACK BRIEFCASE VISITOR     */}
      {/* ================================================================= */}
      <group visible={stageMode === "punchline"}>
        <ambientLight intensity={0.42} color="#3b4557" />
        <directionalLight position={[-0.4, 1.5, 2.0]} intensity={0.78} color="#94a3b8" />
        <pointLight
          position={[0.0, 1.72, -1.25]}
          intensity={4.8}
          distance={6.2}
          decay={1.2}
          color="#ff2a3c"
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />

        {/* Dark Restaurant Entry Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[5.5, 5.5]} />
          <meshStandardMaterial map={woodTex} color="#171920" roughness={0.72} />
        </mesh>
        {/* Crimson-Amber Night Street Glow Outside Entrance */}
        <mesh position={[0, 1.35, -1.55]}>
          <planeGeometry args={[2.6, 3.0]} />
          <meshStandardMaterial color="#6b101d" emissive="#4d0a14" emissiveIntensity={0.75} roughness={0.9} />
        </mesh>

        {/* Left, Right & Header Obsidian Door Walls */}
        <mesh position={[-1.44, 1.5, -0.45]} receiveShadow>
          <boxGeometry args={[2.0, 3.0, 0.14]} />
          <meshStandardMaterial color="#12151d" roughness={0.86} />
        </mesh>
        <mesh position={[1.44, 1.5, -0.45]} receiveShadow>
          <boxGeometry args={[2.0, 3.0, 0.14]} />
          <meshStandardMaterial color="#12151d" roughness={0.86} />
        </mesh>
        <mesh position={[0, 2.55, -0.45]} receiveShadow>
          <boxGeometry args={[0.96, 0.9, 0.14]} />
          <meshStandardMaterial color="#12151d" roughness={0.86} />
        </mesh>

        {/* Gold Brass Entrance Trim Posts & Swing-Open Glass Door Leaf */}
        {[-0.45, 0.45].map((dx, idx) => (
          <mesh key={`epost_${idx}`} position={[dx, 1.05, -0.45]}>
            <boxGeometry args={[0.055, 2.1, 0.16]} />
            <meshStandardMaterial color="#b48a28" roughness={0.35} metalness={0.78} />
          </mesh>
        ))}
        <group position={[-0.42, 0, -0.45]} rotation={[0, 0.56, 0]}>
          <mesh position={[0.42, 1.04, 0]}>
            <boxGeometry args={[0.84, 2.08, 0.035]} />
            <meshStandardMaterial color="#1e293b" transparent opacity={0.38} roughness={0.2} />
          </mesh>
          {/* Brass Pull Handle */}
          <mesh position={[0.72, 1.02, 0.04]}>
            <cylinderGeometry args={[0.015, 0.015, 0.42, 10]} />
            <meshStandardMaterial color="#eab308" roughness={0.28} metalness={0.88} />
          </mesh>
        </group>

        {/* Brass Entrance Doorbell Ringing At Upper Transom */}
        <mesh position={[0.28, 2.04, -0.42]} rotation={[0, 0, Math.sin(frame * 0.45) * 0.18]}>
          <sphereGeometry args={[0.042, 14, 12]} />
          <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={0.45} roughness={0.28} metalness={0.85} />
        </mesh>
      </group>
    </group>
  );
};
