import React, { useMemo } from "react";
import * as THREE from "three";
import {
  getApotekSignTexture,
  getQrisPhoneTexture,
  getQrisStickerTexture,
  getWoodPlankTexture,
} from "./proceduralTextures";
import { QrisVoidStage } from "./QrisVoidStage";

export type Ep07StageMode =
  | "hook_macro"
  | "horror_cutaway"
  | "pharmacy"
  | "forensic_macro"
  | "finance"
  | "punchline";

export type Ep07DioramaProps = {
  frame: number;
  stageMode: Ep07StageMode;
  cutawayBaseFrame: number;
  phoneMode?: "zeroBalance" | "mutasiDrain";
  showHookShadowEyes?: boolean;
  scanProgress?: number;
  isFinanceMode?: boolean;
  lampIntensity?: number;
};

export const Ep07Diorama: React.FC<Ep07DioramaProps> = ({
  frame,
  stageMode,
  cutawayBaseFrame,
  phoneMode = "mutasiDrain",
  showHookShadowEyes = false,
  scanProgress = 0,
  isFinanceMode = false,
  lampIntensity = 1.65,
}) => {
  const realQrisTex = useMemo(() => getQrisStickerTexture("realApotek"), []);
  const fakeQrisTex = useMemo(() => getQrisStickerTexture("fakeOverlay"), []);
  const apotekSignTex = useMemo(() => getApotekSignTexture(), []);
  const woodTex = useMemo(() => getWoodPlankTexture(3, 3), []);

  const zeroPhoneTex = useMemo(() => getQrisPhoneTexture("zeroBalance"), []);
  const mutasiPhoneTex = useMemo(() => getQrisPhoneTexture("mutasiDrain"), []);
  const activePhoneTex = phoneMode === "mutasiDrain" ? mutasiPhoneTex : zeroPhoneTex;

  const isHookGlitch = frame >= 22 && frame <= 38;
  const hookScanY = 0.28 - ((frame % 54) / 54) * 0.36;
  const hookCurlAngle = 0.22 + Math.sin(frame * 0.18) * 0.10;
  const forensicScanY = 1.44 - scanProgress * 0.62;

  const showInterior = stageMode === "pharmacy" || stageMode === "finance";
  const showForensic = stageMode === "forensic_macro" || stageMode === "punchline";

  return (
    <group>
      {/* ================================================================= */}
      {/* STAGE A: 23:14 WIB MACRO QRIS STANDEE HOOK                        */}
      {/* ================================================================= */}
      <group visible={stageMode === "hook_macro"}>
        <ambientLight intensity={0.48} color="#587086" />
        <directionalLight position={[0.45, 1.5, 1.4]} intensity={1.35} color="#e2e8f0" />
        <pointLight
          position={[-0.36, 0.72, 0.62]}
          intensity={isHookGlitch ? 0.9 : 3.2}
          distance={4.5}
          decay={1.2}
          color={isHookGlitch ? "#ef4444" : "#10b981"}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />

        {/* Pharmacy Marble/Granite Counter Surface + Midnight Pharmacy Wall */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]} receiveShadow>
          <planeGeometry args={[4.4, 4.4]} />
          <meshStandardMaterial color="#18232c" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.65, -1.25]}>
          <planeGeometry args={[4.4, 2.8]} />
          <meshStandardMaterial color="#091118" roughness={0.92} />
        </mesh>

        {/* Emerald Pharmacy Cross Glow in Midnight Background */}
        <group position={[-0.38, 0.34, -1.16]}>
          <mesh>
            <boxGeometry args={[0.08, 0.26, 0.02]} />
            <meshBasicMaterial color="#059669" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.26, 0.08, 0.02]} />
            <meshBasicMaterial color="#059669" />
          </mesh>
        </group>

        {/* Eerie Silhouette Reflection Flash Behind QRIS Standee (eyes strictly > r=0.16) */}
        {showHookShadowEyes && (
          <group position={[0.22, 0.28, -0.78]} scale={[0.72, 0.72, 0.72]}>
            <mesh position={[0, 0.26, 0]}>
              <sphereGeometry args={[0.16, 16, 14]} />
              <meshBasicMaterial color="#07050a" />
            </mesh>
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.14, 0.20, 0.46, 14]} />
              <meshBasicMaterial color="#07050a" />
            </mesh>
            {([-1, 1] as const).map((side) => (
              <mesh key={`he_${side}`} position={[side * 0.054, 0.28, 0.166]}>
                <boxGeometry args={[0.036, 0.010, 0.008]} />
                <meshBasicMaterial color="#ff3b4d" />
              </mesh>
            ))}
          </group>
        )}

        {/* Slanted Acrylic QRIS Standee (center y ~ 0.14) */}
        <group position={[0, 0.10, 0.02]} rotation={[-0.14, 0.05, 0]}>
          {/* Dark Aluminum Base Foot */}
          <mesh position={[0, -0.21, 0.02]} castShadow>
            <boxGeometry args={[0.31, 0.045, 0.10]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.7} />
          </mesh>
          {/* Clear/Dark Acrylic Plaque */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.28, 0.37, 0.022]} />
            <meshStandardMaterial color="#111827" roughness={0.38} metalness={0.45} />
          </mesh>
          {/* Real QRIS Underneath */}
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[0.245, 0.325]} />
            <meshStandardMaterial map={realQrisTex} roughness={0.78} />
          </mesh>
          {/* Fake Top Sticker Overlay Hinged at Left Edge So Right Edge Peels Cleanly Forward (+Z) */}
          <group position={[-0.1225, 0, 0.017]} rotation={[0, -hookCurlAngle, 0.03]}>
            <mesh position={[0.1225, 0.004, 0]}>
              <planeGeometry args={[0.245, 0.325]} />
              <meshStandardMaterial
                map={fakeQrisTex}
                emissive="#ffffff"
                emissiveMap={fakeQrisTex}
                emissiveIntensity={0.44}
                roughness={0.78}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
          {/* Animated Laser Scan Beam */}
          <mesh position={[0, hookScanY - 0.10, 0.09]}>
            <boxGeometry args={[0.28, 0.007, 0.008]} />
            <meshBasicMaterial color={isHookGlitch ? "#ff3b4d" : "#10b981"} />
          </mesh>
        </group>

        {/* Thermal Receipt Edge Beside Standee */}
        <mesh position={[0.24, -0.18, -0.06]} rotation={[-Math.PI / 2, 0, -0.25]} castShadow>
          <boxGeometry args={[0.10, 0.16, 0.004]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
        </mesh>
      </group>

      {/* ================================================================= */}
      {/* STAGE B: HORROR CUTAWAY (QRIS VOID & SIPHON CONDUIT STAGE)        */}
      {/* ================================================================= */}
      <QrisVoidStage
        frame={frame}
        baseFrame={cutawayBaseFrame}
        visible={stageMode === "horror_cutaway"}
      />

      {/* ================================================================= */}
      {/* STAGE C: 24-HOUR APOTEK TARA INTERIOR (SCENE 3, 5)                */}
      {/* ================================================================= */}
      <group visible={showInterior}>
        <ambientLight intensity={isFinanceMode ? 0.44 : 0.62} color="#546b7d" />
        <directionalLight position={[-0.7, 2.1, 2.5]} intensity={1.65} color="#e2e8f0" />
        <pointLight
          position={[-0.45, 1.45, 0.35]}
          intensity={isFinanceMode ? 2.6 : lampIntensity * 1.9}
          distance={6.8}
          decay={1.2}
          color={isFinanceMode ? "#ef4444" : "#d8f3ee"}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        {isFinanceMode && (
          <pointLight position={[0.52, 1.95, 1.55]} intensity={1.2} distance={4.5} color="#f59e0b" />
        )}

        {/* Clinical Slate Floor & Back Pharmacy Wall */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[6.5, 6.5]} />
          <meshStandardMaterial map={woodTex} color="#1a242c" roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.45, -1.35]} receiveShadow>
          <planeGeometry args={[6.5, 3.1]} />
          <meshStandardMaterial color={isFinanceMode ? "#261015" : "#0d1920"} roughness={0.86} />
        </mesh>

        {/* Apotek Illuminated Fascia & Emerald Cross Sign (above Tara headroom & hidden in finance takeover) */}
        <mesh position={[0.06, 2.24, -1.31]} visible={!isFinanceMode}>
          <planeGeometry args={[1.15, 0.40]} />
          <meshStandardMaterial
            map={apotekSignTex}
            emissive="#10b981"
            emissiveMap={apotekSignTex}
            emissiveIntensity={0.42}
            roughness={0.78}
          />
        </mesh>
        <group position={[-0.68, 2.24, -1.30]} visible={!isFinanceMode}>
          <mesh>
            <boxGeometry args={[0.07, 0.24, 0.025]} />
            <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={1.1} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.24, 0.07, 0.025]} />
            <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={1.1} />
          </mesh>
        </group>

        {/* Rear Pharmacy Medicine Shelves (z = -1.24, clean behind Tara) */}
        <group position={[0, 0, -1.24]} visible={!isFinanceMode}>
          <mesh position={[0, 0.92, 0]} receiveShadow>
            <boxGeometry args={[1.65, 1.62, 0.14]} />
            <meshStandardMaterial color="#15222b" roughness={0.78} />
          </mesh>
          {[0.65, 1.00, 1.35].map((sy, rIdx) => (
            <group key={`sh_${rIdx}`} position={[0, sy, 0.08]}>
              <mesh>
                <boxGeometry args={[1.56, 0.025, 0.12]} />
                <meshStandardMaterial color="#334155" roughness={0.55} />
              </mesh>
              {[-0.58, -0.34, -0.10, 0.14, 0.38, 0.58].map((bx, cIdx) => (
                <mesh key={`box_${rIdx}_${cIdx}`} position={[bx, 0.08, 0]}>
                  <boxGeometry args={[0.13, 0.13, 0.07]} />
                  <meshStandardMaterial
                    color={(rIdx + cIdx) % 3 === 0 ? "#0f766e" : (rIdx + cIdx) % 2 === 0 ? "#1e3a8a" : "#cbd5e1"}
                    roughness={0.65}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>

        {/* Pharmacy Cashier Counter (depth = 0.54m, hidden in Scene 5 finance takeover) */}
        <group position={[0.0, 0, 0.0]} visible={!isFinanceMode}>
          {/* Matte Front Base */}
          <mesh position={[0, 0.37, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.22, 0.74, 0.50]} />
            <meshStandardMaterial color="#122129" roughness={0.72} />
          </mesh>
          {/* Clinical Stone Countertop */}
          <mesh position={[0, 0.755, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.26, 0.042, 0.54]} />
            <meshStandardMaterial color="#253540" roughness={0.55} />
          </mesh>

          {/* Hero Acrylic QRIS Standee on Counter (x = -0.10, z = 0.05) */}
          <group position={[-0.10, 0.90, 0.05]} rotation={[-0.10, 0.24, 0]}>
            <mesh position={[0, -0.11, 0]} castShadow>
              <boxGeometry args={[0.17, 0.024, 0.06]} />
              <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.6} />
            </mesh>
            <mesh castShadow>
              <boxGeometry args={[0.16, 0.21, 0.015]} />
              <meshStandardMaterial color="#0f172a" roughness={0.38} />
            </mesh>
            <mesh position={[0, 0, 0.009]}>
              <planeGeometry args={[0.14, 0.185]} />
              <meshStandardMaterial
                map={fakeQrisTex}
                emissive="#ffffff"
                emissiveMap={fakeQrisTex}
                emissiveIntensity={0.40}
                roughness={0.78}
              />
            </mesh>
          </group>

          {/* Compact Desk Lamp at Far Outer Corner (x = -0.52) */}
          <group position={[-0.52, 0.78, -0.04]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.06, 0.07, 0.022, 14]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.16, 0]} rotation={[0.14, 0, -0.12]}>
              <cylinderGeometry args={[0.010, 0.010, 0.34, 10]} />
              <meshStandardMaterial color="#334155" metalness={0.65} />
            </mesh>
            <mesh position={[0.045, 0.31, 0.03]} rotation={[0.35, 0, -0.35]}>
              <coneGeometry args={[0.06, 0.09, 14]} />
              <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.6} />
            </mesh>
          </group>

          {/* Small POS Receipt Box on Right Edge */}
          <mesh position={[0.42, 0.82, 0.04]} castShadow>
            <boxGeometry args={[0.15, 0.11, 0.14]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE D: FORENSIC REVEAL VERTICAL STACK MACRO (SCENE 4A, 6)       */}
      {/* ================================================================= */}
      <group visible={showForensic}>
        <ambientLight intensity={0.56} color="#587088" />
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

        {/* Slate Forensic Backdrop */}
        <mesh position={[0, 1.16, -0.38]}>
          <planeGeometry args={[3.4, 2.9]} />
          <meshStandardMaterial color="#0b0e14" roughness={0.88} />
        </mesh>

        {/* TOP SLOT (y = 1.25, x = -0.08): Peeled QRIS Standee ("TOKO ABADI 99" peeled cleanly aside revealing "APOTEK TARA 24J") */}
        <group position={[-0.08, 1.25, 0.02]} rotation={[-0.04, 0.10, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.285, 0.018]} />
            <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.65} />
          </mesh>
          {/* Underlying Real Apotek QRIS Clearly Visible Left/Center */}
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.19, 0.25]} />
            <meshStandardMaterial
              map={realQrisTex}
              emissive="#ffffff"
              emissiveMap={realQrisTex}
              emissiveIntensity={0.52}
              roughness={0.78}
            />
          </mesh>
          {/* Peeled Fake Overlay Lifted Clear Off Right-Top Side (Zero Clipping) */}
          <group position={[0.095, 0.018, 0.028]} rotation={[0.05, -0.34, -0.14]}>
            <mesh>
              <planeGeometry args={[0.175, 0.23]} />
              <meshStandardMaterial
                map={fakeQrisTex}
                emissive="#ffffff"
                emissiveMap={fakeQrisTex}
                emissiveIntensity={0.50}
                roughness={0.78}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        </group>

        {/* Glowing Crimson Alert Conduit */}
        <mesh position={[0.01, 1.11, 0.02]} rotation={[0, 0, 0.26]}>
          <cylinderGeometry args={[0.005, 0.005, 0.14, 8]} />
          <meshBasicMaterial color="#ff3b4d" />
        </mesh>

        {/* BOTTOM SLOT (y = 0.96, x = +0.07): Tilted Phone Showing Mutasi Drain (-Rp 14.800.000 HILANG) */}
        <group position={[0.07, 0.96, 0.04]} rotation={[-0.06, -0.14, 0]}>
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
