import React, { useMemo } from "react";
import {
  getAgedWallTexture,
  getAtmCardTexture,
  getPhoneScreenTexture,
  getRainyNightWindowTexture,
  getWoodPlankTexture,
} from "./proceduralTextures";
import { ShadowCollectorStage } from "./ShadowCollectorStage";

export type Ep04StageMode = "phoneHookMacro" | "shadowDoorway" | "bedroomMain" | "bankAlertMacro";

export type Ep04DioramaProps = {
  frame: number;
  stageMode: Ep04StageMode;
  knockBaseFrame: number;
  showHookShadowEyes?: boolean;
  scanProgress?: number;
  operatorMode?: boolean;
  dueMode?: boolean;
  lampIntensity?: number;
};

export const Ep04Diorama: React.FC<Ep04DioramaProps> = ({
  frame,
  stageMode,
  knockBaseFrame,
  showHookShadowEyes = false,
  scanProgress = 0,
  operatorMode = false,
  dueMode = false,
  lampIntensity = 1.6,
}) => {
  const woodTex = useMemo(() => getWoodPlankTexture(3, 3), []);
  const deskTex = useMemo(() => getWoodPlankTexture(2, 1), []);
  const wallTex = useMemo(() => getAgedWallTexture(), []);
  const rainyTex = useMemo(() => getRainyNightWindowTexture(), []);
  const phoneTransferTex = useMemo(() => getPhoneScreenTexture("transfer50m"), []);
  const phoneBlockedTex = useMemo(() => getPhoneScreenTexture("blocked72m"), []);
  const phoneDueTex = useMemo(() => getPhoneScreenTexture("dueNow"), []);
  const atmTex = useMemo(() => getAtmCardTexture(), []);

  const vibX = stageMode === "phoneHookMacro" && frame < 20 ? Math.sin(frame * 2.4) * 0.008 : 0;
  const vibY = stageMode === "phoneHookMacro" && frame < 20 ? Math.cos(frame * 2.1) * 0.005 : 0;
  const scanY = 0.24 - scanProgress * 0.48;

  return (
    <group>
      {/* ================================================================= */}
      {/* STAGE A: MACRO PHONE HOOK (+Rp 50.000.000 AT 01:17 WIB + SHADOW)  */}
      {/* ================================================================= */}
      <group visible={stageMode === "phoneHookMacro"}>
        <ambientLight intensity={0.44} color="#587084" />
        <pointLight
          position={[-0.35, 0.65, 0.75]}
          intensity={4.2}
          distance={4.5}
          decay={1.2}
          color="#22c55e"
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        <pointLight position={[0.42, 0.60, 0.55]} intensity={3.2} distance={4.0} color="#38bdf8" />
        <directionalLight position={[0.1, 1.5, 1.5]} intensity={1.1} color="#fff1dc" />

        {/* Night Desk Surface & Dim Bedroom Wall */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.25, 0]} receiveShadow>
          <planeGeometry args={[4, 4]} />
          <meshStandardMaterial map={woodTex} color="#261c14" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.6, -1.25]}>
          <planeGeometry args={[4, 2.5]} />
          <meshStandardMaterial color="#0b1117" roughness={0.92} />
        </mesh>

        {/* Brief Crimson-Eyed Shadow Looming Behind in Dim Bedroom Mirror/Glass */}
        {showHookShadowEyes && (
          <group position={[0.20, 0.28, -0.78]} scale={[0.70, 0.70, 0.70]}>
            <mesh position={[0, 0.26, 0]}>
              <sphereGeometry args={[0.16, 16, 14]} />
              <meshBasicMaterial color="#070508" />
            </mesh>
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.14, 0.20, 0.46, 14]} />
              <meshBasicMaterial color="#070508" />
            </mesh>
            {([-1, 1] as const).map((side) => (
              <mesh key={side} position={[side * 0.055, 0.28, 0.14]}>
                <sphereGeometry args={[0.015, 8, 6]} />
                <meshBasicMaterial color="#ff3b4d" />
              </mesh>
            ))}
          </group>
        )}

        {/* Upright Hero Smartphone Tilted Toward Camera (+Z) */}
        <group position={[vibX, 0.14 + vibY, 0.05]} rotation={[-0.22, 0.06, 0.02]}>
          <mesh castShadow>
            <boxGeometry args={[0.24, 0.46, 0.024]} />
            <meshStandardMaterial color="#11151c" roughness={0.32} metalness={0.72} />
          </mesh>
          <mesh position={[0, 0, 0.014]}>
            <planeGeometry args={[0.218, 0.425]} />
            <meshStandardMaterial
              map={phoneTransferTex}
              emissive="#ffffff"
              emissiveMap={phoneTransferTex}
              emissiveIntensity={0.88}
              roughness={0.22}
            />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE B: CREEPY DOORWAY SHADOW COLLECTOR CUTAWAY                  */}
      {/* ================================================================= */}
      <ShadowCollectorStage
        frame={frame}
        knockBaseFrame={knockBaseFrame}
        visible={stageMode === "shadowDoorway"}
      />

      {/* ================================================================= */}
      {/* STAGE C: MIDNIGHT KOST BEDROOM / SYNDICATE DESK                   */}
      {/* ================================================================= */}
      <group visible={stageMode === "bedroomMain"}>
        <ambientLight intensity={operatorMode ? 0.42 : 0.52} color={operatorMode ? "#7f5460" : "#8ba6b2"} />
        <hemisphereLight args={[operatorMode ? "#f43f5e" : "#73a8b8", "#1e1612", 0.62]} />

        {/* Key Light (Warm Kost Lamp vs Crimson Syndicate Screen Spill) */}
        <pointLight
          position={[-0.62, 1.72, 0.68]}
          intensity={operatorMode ? 9.5 : lampIntensity * 7.2}
          distance={7.5}
          decay={1.2}
          color={operatorMode ? "#ff4d6d" : "#ffba6a"}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
          shadow-bias={-0.0005}
        />
        {/* Soft Front Face Fill */}
        <directionalLight position={[0.35, 1.8, 2.7]} intensity={0.85} color="#ffe7c8" />
        {/* Cool Moonlight Rim Through Night Window */}
        <directionalLight position={[1.45, 2.25, -1.45]} intensity={1.35} color="#58c7e8" />

        {/* Floor & Walls */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.3]} receiveShadow>
          <planeGeometry args={[7, 7]} />
          <meshStandardMaterial map={woodTex} roughness={0.78} />
        </mesh>
        <mesh position={[-1.45, 1.55, -2.30]} receiveShadow>
          <boxGeometry args={[2.8, 3.1, 0.12]} />
          <meshStandardMaterial map={wallTex} roughness={0.88} />
        </mesh>
        <mesh position={[1.95, 1.55, -2.30]} receiveShadow>
          <boxGeometry args={[1.4, 3.1, 0.12]} />
          <meshStandardMaterial map={wallTex} roughness={0.88} />
        </mesh>
        <mesh position={[0.60, 2.68, -2.30]}>
          <boxGeometry args={[1.3, 0.85, 0.12]} />
          <meshStandardMaterial map={wallTex} roughness={0.88} />
        </mesh>

        {/* Rainy Midnight Bedroom Window */}
        <group position={[0.60, 1.25, -2.28]}>
          <mesh>
            <planeGeometry args={[1.22, 1.98]} />
            <meshStandardMaterial map={rainyTex} roughness={0.28} metalness={0.12} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.04, 1.98, 0.03]} />
            <meshStandardMaterial color="#1f1814" roughness={0.8} />
          </mesh>
        </group>

        {/* Digital Clock 01:19 on Back Left Wall */}
        <group position={[-1.22, 2.10, -2.22]}>
          <mesh>
            <boxGeometry args={[0.40, 0.15, 0.05]} />
            <meshStandardMaterial color="#12161a" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.028]}>
            <planeGeometry args={[0.32, 0.09]} />
            <meshBasicMaterial color="#ff3b4d" />
          </mesh>
        </group>

        {/* Narrow Study / Kost Desk (top at y = 0.84, center z = 0.22, depth = 0.52 so arms never clip) */}
        <group position={[0, 0, 0.22]}>
          <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.10, 0.05, 0.52]} />
            <meshStandardMaterial map={deskTex} roughness={0.62} />
          </mesh>
          {[
            [-0.92, -0.20],
            [0.92, -0.20],
            [-0.92, 0.20],
            [0.92, 0.20],
          ].map(([lx, lz], idx) => (
            <mesh key={idx} position={[lx, 0.40, lz]} castShadow receiveShadow>
              <boxGeometry args={[0.075, 0.80, 0.075]} />
              <meshStandardMaterial map={deskTex} roughness={0.75} />
            </mesh>
          ))}

          {/* Desk Lamp */}
          <group position={[-0.78, 0.85, -0.10]}>
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.07, 0.09, 0.06, 14]} />
              <meshStandardMaterial color="#374151" roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0.18, 0]}>
              <cylinderGeometry args={[0.016, 0.018, 0.28, 10]} />
              <meshStandardMaterial color="#374151" roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0.32, 0]}>
              <coneGeometry args={[0.14, 0.14, 16, 1, true]} />
              <meshStandardMaterial
                color={operatorMode ? "#ff4d6d" : "#fbbf24"}
                emissive={operatorMode ? "#e11d48" : "#f59e0b"}
                emissiveIntensity={0.65}
                roughness={0.5}
                side={2}
              />
            </mesh>
          </group>

          {/* Glowing Open Laptop on Right Desk Corner */}
          <group position={[0.66, 0.85, 0.0]} rotation={[0, -0.32, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.32, 0.016, 0.22]} />
              <meshStandardMaterial color="#1f2937" roughness={0.4} metalness={0.65} />
            </mesh>
            <mesh position={[0, 0.11, -0.10]} rotation={[-0.22, 0, 0]}>
              <boxGeometry args={[0.32, 0.21, 0.014]} />
              <meshStandardMaterial color="#1f2937" roughness={0.4} metalness={0.65} />
            </mesh>
            <mesh position={[0, 0.11, -0.09]} rotation={[-0.22, 0, 0]}>
              <planeGeometry args={[0.29, 0.18]} />
              <meshBasicMaterial color={operatorMode ? "#ff3b4d" : "#38bdf8"} />
            </mesh>
          </group>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE D: BANK BLOCKED / DUE NOW MACRO (VERTICAL PORTRAIT STACK)   */}
      {/* ================================================================= */}
      <group visible={stageMode === "bankAlertMacro"}>
        <ambientLight intensity={0.42} color="#5e2432" />
        <directionalLight position={[0.25, 1.5, 1.4]} intensity={0.95} color="#fda4af" />
        <pointLight
          position={[0.0, scanY, 0.38]}
          intensity={5.4}
          distance={2.6}
          decay={1.2}
          color="#ff3b4d"
        />

        {/* Sweeping Crimson Alert Laser Bar (only during forensic scan, clean in punchline) */}
        {!dueMode && (
          <group position={[0, scanY, 0.18]}>
            <mesh>
              <boxGeometry args={[0.42, 0.022, 0.032]} />
              <meshStandardMaterial color="#181b20" roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0, -0.012]}>
              <boxGeometry args={[0.38, 0.010, 0.016]} />
              <meshBasicMaterial color="#ff4757" />
            </mesh>
          </group>
        )}

        {/* Dark Desk Backdrop */}
        <mesh position={[0, 0, -0.22]} receiveShadow>
          <planeGeometry args={[3.5, 3.5]} />
          <meshStandardMaterial map={woodTex} color="#281d18" roughness={0.72} />
        </mesh>

        {/* Upper Smartphone Displaying BLOCKED or DUE NOW Screen (comfortably clear of top alert card) */}
        <group position={[-0.02, dueMode ? 0.12 : 0.04, 0.02]} rotation={[-0.12, 0.06, -0.02]}>
          <mesh castShadow>
            <boxGeometry args={[0.21, 0.40, 0.022]} />
            <meshStandardMaterial color="#11151c" roughness={0.35} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.013]}>
            <planeGeometry args={[0.19, 0.37]} />
            <meshStandardMaterial
              map={dueMode ? phoneDueTex : phoneBlockedTex}
              emissive="#ffffff"
              emissiveMap={dueMode ? phoneDueTex : phoneBlockedTex}
              emissiveIntensity={0.86}
              roughness={0.22}
            />
          </mesh>
        </group>

        {/* Lower Angled Charcoal ATM Card Next to Phone (during Scene 4 forensic check) */}
        {!dueMode && (
          <mesh position={[0.06, -0.22, 0.08]} rotation={[-0.18, -0.08, 0.06]} castShadow>
            <boxGeometry args={[0.24, 0.15, 0.008]} />
            <meshStandardMaterial map={atmTex} roughness={0.44} metalness={0.28} />
          </mesh>
        )}
      </group>
    </group>
  );
};
