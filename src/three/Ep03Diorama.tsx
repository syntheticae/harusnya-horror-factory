import React, { useMemo } from "react";
import {
  getAgedWallTexture,
  getCheckeredTileTexture,
  getForSaleSignTexture,
  getRainyNightWindowTexture,
  getShmCertificateTexture,
  getWoodPlankTexture,
} from "./proceduralTextures";
import { GhostBalconyStage } from "./GhostBalconyStage";

export type Ep03StageMode = "macroHook" | "ghostBalcony" | "houseInterior" | "certScanMacro";

export type Ep03DioramaProps = {
  frame: number;
  stageMode: Ep03StageMode;
  showHookGhostShadow?: boolean;
  folderSlideProgress?: number;
  scanProgress?: number;
  lampIntensity?: number;
  forensicMode?: boolean;
};

export const Ep03Diorama: React.FC<Ep03DioramaProps> = ({
  frame,
  stageMode,
  showHookGhostShadow = false,
  folderSlideProgress = 0,
  scanProgress = 0,
  lampIntensity = 1.6,
  forensicMode = false,
}) => {
  const woodTex = useMemo(() => getWoodPlankTexture(3, 3), []);
  const tableTex = useMemo(() => getWoodPlankTexture(2, 1), []);
  const wallTex = useMemo(() => getAgedWallTexture(), []);
  const tileTex = useMemo(() => getCheckeredTileTexture(4, 4), []);
  const rainyTex = useMemo(() => getRainyNightWindowTexture(), []);
  const signTex = useMemo(() => getForSaleSignTexture(), []);
  const shmNormalTex = useMemo(() => getShmCertificateTexture(false), []);
  const shmForensicTex = useMemo(() => getShmCertificateTexture(true), []);

  const signBobY = Math.sin(frame * 0.09) * 0.008;
  const scanX = -0.34 + scanProgress * 0.68;

  return (
    <group>
      {/* ================================================================= */}
      {/* STAGE A: MACRO HOOK ("DIJUAL CEPAT Rp 300 JT" + HOUSE WINDOW)    */}
      {/* ================================================================= */}
      <group visible={stageMode === "macroHook"}>
        <ambientLight intensity={0.44} color="#6b889c" />
        <pointLight
          position={[-0.36, 0.72, 0.55]}
          intensity={5.6}
          distance={4.8}
          decay={1.2}
          color="#ff6b6b"
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        <pointLight position={[0.45, 0.65, 0.42]} intensity={3.8} distance={4.2} color="#38bdf8" />
        <directionalLight position={[0.1, 1.8, 1.4]} intensity={1.35} color="#fff1dc" />

        {/* Wet Dark Asphalt Yard Ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[4.5, 4.5]} />
          <meshStandardMaterial map={woodTex} color="#1a2228" roughness={0.44} metalness={0.12} />
        </mesh>

        {/* Haunted Colonial House Silhouette Behind Yard (with subtle moonlit pillars/facade + downstairs dim porch) */}
        <group position={[0, 0.76, -1.72]}>
          <mesh>
            <boxGeometry args={[2.15, 1.7, 0.35]} />
            <meshStandardMaterial color="#18222d" roughness={0.88} />
          </mesh>
          {/* Pitched Colonial Roof */}
          <mesh position={[0, 1.08, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.60, 0.62, 4]} />
            <meshStandardMaterial color="#101720" roughness={0.92} />
          </mesh>
          {/* Moonlit Colonial Pillars framing facade */}
          {[-0.78, 0.78].map((px, idx) => (
            <mesh key={idx} position={[px, -0.1, 0.20]}>
              <boxGeometry args={[0.14, 1.5, 0.12]} />
              <meshStandardMaterial color="#273545" roughness={0.8} />
            </mesh>
          ))}
          {/* Window Frame + Dim Glowing Upstairs Window (positioned cleanly below hook pill) */}
          <mesh position={[0.02, 0.18, 0.19]}>
            <planeGeometry args={[0.42, 0.54]} />
            <meshBasicMaterial color={showHookGhostShadow ? "#99f6e4" : "#f59e0b"} />
          </mesh>
          {/* Brief Pale Ghost Silhouette Flashing in Upstairs Window */}
          {showHookGhostShadow && (
            <group position={[0.02, 0.08, 0.21]}>
              <mesh position={[0, 0.14, 0]}>
                <sphereGeometry args={[0.068, 14, 12]} />
                <meshBasicMaterial color="#090d10" />
              </mesh>
              <mesh position={[0, -0.02, 0]}>
                <cylinderGeometry args={[0.055, 0.095, 0.26, 12]} />
                <meshBasicMaterial color="#090d10" />
              </mesh>
            </group>
          )}
        </group>

        {/* Tilted Hero Property Sign Facing Camera (+Z) */}
        <group position={[-0.02, 0.16 + signBobY, 0.08]} rotation={[-0.14, 0.12, 0.04]}>
          <mesh position={[0, -0.22, -0.02]} castShadow>
            <boxGeometry args={[0.045, 0.42, 0.045]} />
            <meshStandardMaterial map={woodTex} color="#3a2518" roughness={0.85} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[0.46, 0.23, 0.024]} />
            <meshStandardMaterial map={signTex} roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE B: CREEPY 3D HAUNTED BALCONY CUTAWAY                        */}
      {/* ================================================================= */}
      <GhostBalconyStage frame={frame} visible={stageMode === "ghostBalcony"} />

      {/* ================================================================= */}
      {/* STAGE C: AGED COLONIAL HOUSE LIVING ROOM (DAMAR & BROKER)         */}
      {/* ================================================================= */}
      <group visible={stageMode === "houseInterior"}>
        <ambientLight intensity={0.52} color="#8ba6b2" />
        <hemisphereLight args={["#73a8b8", "#221812", 0.62]} />

        {/* Warm Brass Table Lamp Key (decay=1.2) */}
        <pointLight
          position={[-0.65, 1.72, 0.65]}
          intensity={lampIntensity * 7.5}
          distance={7.5}
          decay={1.2}
          color="#ffba6a"
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
          shadow-bias={-0.0005}
        />
        {/* Soft Front Face Fill */}
        <directionalLight position={[0.35, 1.8, 2.7]} intensity={0.85} color="#ffe7c8" />
        {/* Cool Moonlight Rim Through Tall Window */}
        <directionalLight position={[1.45, 2.25, -1.45]} intensity={1.35} color="#58c7e8" />

        {/* Checkered Marble Tile Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.3]} receiveShadow>
          <planeGeometry args={[7, 7]} />
          <meshStandardMaterial map={tileTex} roughness={0.62} metalness={0.05} />
        </mesh>

        {/* Aged Back Walls Flanking Tall Rainy Midnight Window */}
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

        {/* Tall Colonial Night Window + Curtain Frame */}
        <group position={[0.60, 1.25, -2.28]}>
          <mesh>
            <planeGeometry args={[1.22, 1.98]} />
            <meshStandardMaterial map={rainyTex} roughness={0.28} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.04, 1.98, 0.03]} />
            <meshStandardMaterial color="#1f1814" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.20, 0.02]}>
            <boxGeometry args={[1.22, 0.04, 0.03]} />
            <meshStandardMaterial color="#1f1814" roughness={0.8} />
          </mesh>
        </group>

        {/* Framed Portrait & Colonial Wall Sconce on Back Left Wall */}
        <mesh position={[-1.08, 1.65, -2.21]} castShadow>
          <boxGeometry args={[0.56, 0.72, 0.04]} />
          <meshStandardMaterial color="#2b211a" roughness={0.75} />
        </mesh>
        <mesh position={[-1.08, 1.65, -2.18]}>
          <planeGeometry args={[0.44, 0.60]} />
          <meshStandardMaterial color="#3c4648" roughness={0.85} />
        </mesh>

        {/* Teak Guest Table (top at y = 0.86, center z = 0.20, narrower depth = 0.58 so hands stay clear) */}
        <group position={[0, 0, 0.20]}>
          <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.15, 0.06, 0.58]} />
            <meshStandardMaterial map={tableTex} roughness={0.62} />
          </mesh>
          {[
            [-0.95, -0.22],
            [0.95, -0.22],
            [-0.95, 0.22],
            [0.95, 0.22],
          ].map(([lx, lz], idx) => (
            <mesh key={idx} position={[lx, 0.41, lz]} castShadow receiveShadow>
              <boxGeometry args={[0.08, 0.82, 0.08]} />
              <meshStandardMaterial map={tableTex} roughness={0.75} />
            </mesh>
          ))}

          {/* Vintage Brass Desk Lamp on Left Edge */}
          <group position={[-0.78, 0.87, -0.10]}>
            <mesh position={[0, 0.03, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.10, 0.06, 16]} />
              <meshStandardMaterial color="#926a2b" roughness={0.35} metalness={0.75} />
            </mesh>
            <mesh position={[0, 0.19, 0]} castShadow>
              <cylinderGeometry args={[0.018, 0.022, 0.30, 12]} />
              <meshStandardMaterial color="#926a2b" roughness={0.35} metalness={0.75} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <coneGeometry args={[0.16, 0.16, 18, 1, true]} />
              <meshStandardMaterial
                color="#f59e0b"
                emissive="#f59e0b"
                emissiveIntensity={lampIntensity * 0.45}
                roughness={0.6}
                side={2}
              />
            </mesh>
          </group>

          {/* Sliding Green-Gold SHM Folder across Teak Table */}
          {folderSlideProgress > 0 && (
            <group
              position={[
                0.08 - folderSlideProgress * 0.18,
                0.878,
                0.18 - folderSlideProgress * 0.24,
              ]}
              rotation={[0, -0.12 + folderSlideProgress * 0.22, 0]}
            >
              <mesh castShadow>
                <boxGeometry args={[0.28, 0.016, 0.20]} />
                <meshStandardMaterial color="#153d2e" roughness={0.68} />
              </mesh>
              <mesh position={[0, 0.010, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.25, 0.16]} />
                <meshStandardMaterial map={shmNormalTex} roughness={0.52} />
              </mesh>
            </group>
          )}
        </group>
      </group>

      {/* ================================================================= */}
      {/* STAGE D: BPN FORENSIC CERTIFICATE SCAN MACRO                      */}
      {/* ================================================================= */}
      <group visible={stageMode === "certScanMacro"}>
        <ambientLight intensity={forensicMode ? 0.42 : 0.72} color={forensicMode ? "#5c2532" : "#aebcc8"} />
        <directionalLight
          position={[0.25, 1.6, 0.9]}
          intensity={forensicMode ? 0.65 : 1.45}
          color={forensicMode ? "#fda4af" : "#fff1db"}
        />

        {/* Sweeping Red Forensic Laser Bar */}
        <pointLight
          position={[scanX, 0.36, 0.04]}
          intensity={forensicMode ? 6.2 : 1.8}
          distance={2.6}
          decay={1.2}
          color="#ff3b4d"
        />
        <group position={[scanX, 0.28, 0]}>
          <mesh>
            <boxGeometry args={[0.045, 0.025, 0.68]} />
            <meshStandardMaterial color="#181b20" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.015, 0]}>
            <boxGeometry args={[0.022, 0.012, 0.64]} />
            <meshBasicMaterial color="#ff4757" />
          </mesh>
          <mesh position={[0, -0.14, 0]}>
            <boxGeometry args={[0.14, 0.26, 0.62]} />
            <meshBasicMaterial color="#ff3b4d" transparent opacity={forensicMode ? 0.18 : 0.05} />
          </mesh>
        </group>

        {/* BPN Desk Surface */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[3.5, 3.5]} />
          <meshStandardMaterial map={woodTex} roughness={0.72} />
        </mesh>

        {/* Hero SHM Certificate Sized Cleanly Inside 9:16 Portrait Macro Margin */}
        <mesh position={[0.0, 0.018, 0.02]} rotation={[-Math.PI / 2, 0, -0.02]} receiveShadow>
          <planeGeometry args={[0.42, 0.26]} />
          <meshStandardMaterial
            map={forensicMode ? shmForensicTex : shmNormalTex}
            roughness={0.44}
          />
        </mesh>
      </group>
    </group>
  );
};
