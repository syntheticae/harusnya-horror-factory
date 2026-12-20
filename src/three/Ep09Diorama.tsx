import React, { useMemo } from "react";
import { DebtHouseMetaphorStage } from "./DebtHouseMetaphorStage";
import {
  getBankPhoneAlertTexture,
  getPassbookTexture,
  getWillDocumentTexture,
  getWoodPlankTexture,
} from "./proceduralTextures";

export type Ep09StageMode =
  | "hook_macro"
  | "metaphor_cutaway"
  | "notary_room"
  | "twist_macro"
  | "finance"
  | "punchline";

export type Ep09DioramaProps = {
  frame: number;
  stageMode: Ep09StageMode;
  cutawayBaseFrame: number;
  scanProgress?: number;
  isFinanceMode?: boolean;
  lampIntensity?: number;
};

export const Ep09Diorama: React.FC<Ep09DioramaProps> = ({
  frame,
  stageMode,
  cutawayBaseFrame,
  scanProgress = 0,
  isFinanceMode = false,
  lampIntensity = 1.65,
}) => {
  const houseWillTex = useMemo(() => getWillDocumentTexture("house4b"), []);
  const debtBankTex = useMemo(() => getWillDocumentTexture("debt47b"), []);
  const oldPassbookTex = useMemo(() => getPassbookTexture("old50k"), []);
  const vaultCertTex = useMemo(() => getPassbookTexture("vault32b"), []);
  const phoneCallTex = useMemo(() => getBankPhoneAlertTexture(), []);
  const woodTex = useMemo(() => getWoodPlankTexture(3, 3), []);

  const hookFlash = frame >= 22 && frame <= 32;
  const forensicScanY = 1.44 - scanProgress * 0.62;
  const showInterior = stageMode === "notary_room" || stageMode === "finance";

  return (
    <group>
      {/* ================================================================= */}
      {/* STAGE A: MACRO NOTARY WILL Rp 4M VS OLD PASSBOOK Rp 50K HOOK      */}
      {/* ================================================================= */}
      <group visible={stageMode === "hook_macro"}>
        <ambientLight intensity={0.48} color="#5e5a6e" />
        <directionalLight position={[0.45, 1.5, 1.45]} intensity={1.38} color="#fde68a" />
        <pointLight
          position={[-0.38, 0.75, 0.65]}
          intensity={hookFlash ? 3.2 : 2.6}
          distance={4.5}
          decay={1.2}
          color={hookFlash ? "#ef4444" : "#f59e0b"}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />

        {/* Dark Mahogany Notary Desk + Midnight Wood Wall */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]} receiveShadow>
          <planeGeometry args={[4.4, 4.4]} />
          <meshStandardMaterial map={woodTex} color="#281a14" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.65, -1.25]}>
          <planeGeometry args={[4.4, 2.8]} />
          <meshStandardMaterial color="#0d0b10" roughness={0.92} />
        </mesh>

        {/* Left/Upper: Official Akta Wasiat Rumah Rp 4M + Brass House Key */}
        <group position={[-0.08, 0.16, -0.02]} rotation={[-0.22, 0.16, 0.04]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.25, 0.33, 0.016]} />
            <meshStandardMaterial color="#d6d3d1" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.010]}>
            <planeGeometry args={[0.23, 0.305]} />
            <meshStandardMaterial
              map={houseWillTex}
              emissive="#ffffff"
              emissiveMap={houseWillTex}
              emissiveIntensity={0.42}
              roughness={0.78}
            />
          </mesh>
          {/* Brass House Key Resting Clearly On Left Corner */}
          <group position={[-0.08, -0.05, 0.025]} rotation={[0.1, 0, -0.35]} scale={[0.66, 0.66, 0.66]}>
            <mesh>
              <torusGeometry args={[0.042, 0.010, 8, 18]} />
              <meshStandardMaterial color="#eab308" roughness={0.28} metalness={0.88} />
            </mesh>
            <mesh position={[0, -0.08, 0]}>
              <cylinderGeometry args={[0.009, 0.009, 0.10, 8]} />
              <meshStandardMaterial color="#eab308" roughness={0.28} metalness={0.88} />
            </mesh>
          </group>
        </group>

        {/* Right/Lower: Worn Passbook Rp 50.000 + Folded Slip */}
        <group position={[0.10, -0.02, 0.08]} rotation={[-0.26, -0.14, -0.05]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.23, 0.30, 0.018]} />
            <meshStandardMaterial color="#3b4d3e" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.21, 0.275]} />
            <meshStandardMaterial
              map={oldPassbookTex}
              emissive="#ffffff"
              emissiveMap={oldPassbookTex}
              emissiveIntensity={0.42}
              roughness={0.78}
            />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE B: DARK-THRILLER METAPHOR CUTAWAY (CRACKED VILLA & CHAINS)   */}
      {/* ================================================================= */}
      <DebtHouseMetaphorStage
        frame={frame}
        baseFrame={cutawayBaseFrame}
        visible={stageMode === "metaphor_cutaway"}
      />

      {/* ================================================================= */}
      {/* STAGE C: COLD NOTARY OFFICE INTERIOR (SCENE 3, 4B, 5)             */}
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

        {/* Dark Parquet Floor & Walnut Paneled Back Wall */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[6.5, 6.5]} />
          <meshStandardMaterial map={woodTex} color="#281d16" roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.45, -1.35]} receiveShadow>
          <planeGeometry args={[6.5, 3.1]} />
          <meshStandardMaterial color={isFinanceMode ? "#240c12" : "#15161c"} roughness={0.86} />
        </mesh>

        {/* Rear Law Bookshelf & Centered Warm Sconce (hidden in Scene 5 finance takeover) */}
        <group visible={!isFinanceMode}>
          <group position={[0, 0, -1.24]}>
            <mesh position={[0, 0.96, 0]} receiveShadow>
              <boxGeometry args={[1.68, 1.66, 0.14]} />
              <meshStandardMaterial color="#1f1612" roughness={0.78} />
            </mesh>
            {[0.68, 1.04, 1.40].map((sy, rIdx) => (
              <group key={`shelf_${rIdx}`} position={[0, sy, 0.08]}>
                <mesh>
                  <boxGeometry args={[1.56, 0.025, 0.12]} />
                  <meshStandardMaterial color="#3a281d" roughness={0.6} />
                </mesh>
                {[-0.56, -0.34, -0.10, 0.14, 0.36, 0.56].map((bx, cIdx) => (
                  <mesh key={`bk_${rIdx}_${cIdx}`} position={[bx, 0.09, 0]}>
                    <boxGeometry args={[0.10, 0.16, 0.08]} />
                    <meshStandardMaterial
                      color={(rIdx + cIdx) % 3 === 0 ? "#451a1f" : (rIdx + cIdx) % 2 === 0 ? "#1e293b" : "#3f3224"}
                      roughness={0.75}
                    />
                  </mesh>
                ))}
              </group>
            ))}
          </group>

          {/* Subtle Warm Brass Wall Sconces Flanking Outer Corners (Clean of Center Cards) */}
          {[-0.68, 0.68].map((sx, sIdx) => (
            <mesh key={`ws_${sIdx}`} position={[sx, 2.02, -1.26]} visible={showInterior && !isFinanceMode}>
              <boxGeometry args={[0.14, 0.18, 0.05]} />
              <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.65} roughness={0.45} />
            </mesh>
          ))}
        </group>

        {/* 0.54m Mahogany Notary Desk (hidden in Scene 5 finance takeover) */}
        <group position={[0, 0, 0]} visible={!isFinanceMode}>
          <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.24, 0.045, 0.54]} />
            <meshStandardMaterial map={woodTex} color="#3a241b" roughness={0.55} />
          </mesh>
          {[-0.56, 0.56].map((lx) =>
            [-0.22, 0.22].map((lz) => (
              <mesh key={`${lx}_${lz}`} position={[lx, 0.36, lz]} castShadow>
                <boxGeometry args={[0.045, 0.72, 0.045]} />
                <meshStandardMaterial color="#18181b" roughness={0.45} metalness={0.65} />
              </mesh>
            ))
          )}
          {/* Sealed Will Portfolio & Passbook Resting Near Center */}
          <mesh position={[-0.14, 0.775, 0.05]} rotation={[-Math.PI / 2, 0, 0.08]} castShadow>
            <boxGeometry args={[0.16, 0.22, 0.014]} />
            <meshStandardMaterial color="#1e293b" roughness={0.68} />
          </mesh>
          <mesh position={[0.14, 0.775, 0.06]} rotation={[-Math.PI / 2, 0, -0.10]} castShadow>
            <boxGeometry args={[0.11, 0.15, 0.012]} />
            <meshStandardMaterial map={oldPassbookTex} roughness={0.72} />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE D1: TWIST MACRO VERTICAL STACK (SCENE 4A)                   */}
      {/* ================================================================= */}
      <group visible={stageMode === "twist_macro"}>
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
          <meshStandardMaterial color="#0b0d12" roughness={0.88} />
        </mesh>

        {/* TOP SLOT (y = 1.25, x = -0.04): Bank Foreclosure Debt Notice (-Rp 700 JUTA / Rp 4,7M Utang) */}
        <group position={[-0.04, 1.25, 0.02]} rotation={[-0.05, 0.10, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.205, 0.27, 0.016]} />
            <meshStandardMaterial color="#450a0a" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.010]}>
            <planeGeometry args={[0.19, 0.252]} />
            <meshStandardMaterial
              map={debtBankTex}
              emissive="#ffffff"
              emissiveMap={debtBankTex}
              emissiveIntensity={0.52}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Gold-Amber Vertical Link */}
        <mesh position={[0.01, 1.11, 0.02]} rotation={[0, 0, 0.26]}>
          <cylinderGeometry args={[0.005, 0.005, 0.13, 8]} />
          <meshBasicMaterial color="#fbbf24" />
        </mesh>

        {/* BOTTOM SLOT (y = 0.96, x = +0.05): Vault #409 Private Deposit Certificate (+Rp 3,2M) */}
        <group position={[0.05, 0.96, 0.04]} rotation={[-0.05, -0.12, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.205, 0.27, 0.016]} />
            <meshStandardMaterial color="#064e3b" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.010]}>
            <planeGeometry args={[0.19, 0.252]} />
            <meshStandardMaterial
              map={vaultCertTex}
              emissive="#ffffff"
              emissiveMap={vaultCertTex}
              emissiveIntensity={0.62}
              roughness={0.78}
            />
          </mesh>
        </group>

        <mesh position={[0, forensicScanY, 0.12]}>
          <boxGeometry args={[0.42, 0.006, 0.008]} />
          <meshBasicMaterial color="#fbbf24" />
        </mesh>
      </group>

      {/* ================================================================= */}
      {/* STAGE D2: PUNCHLINE CLOSE-UP (14 MISSED CALLS + FATHER'S QUOTE)   */}
      {/* ================================================================= */}
      <group visible={stageMode === "punchline"}>
        <ambientLight intensity={0.56} color="#586475" />
        <directionalLight position={[0.40, 1.75, 1.85]} intensity={1.45} color="#fde68a" />
        <pointLight
          position={[-0.40, 1.42, 0.92]}
          intensity={2.8}
          distance={4.2}
          decay={1.2}
          color="#ef4444"
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />

        <mesh position={[0, 1.24, -0.42]}>
          <planeGeometry args={[3.4, 2.9]} />
          <meshStandardMaterial color="#090b10" roughness={0.88} />
        </mesh>

        {/* Center Hero Phone Framed Cleanly Above Bottom Captions */}
        <group position={[0.0, 1.32, 0.04]} rotation={[-0.04, -0.06, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.23, 0.39, 0.020]} />
            <meshStandardMaterial color="#0f141c" roughness={0.32} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[0.21, 0.355]} />
            <meshStandardMaterial
              map={phoneCallTex}
              emissive="#ffffff"
              emissiveMap={phoneCallTex}
              emissiveIntensity={0.78}
              roughness={0.78}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};
