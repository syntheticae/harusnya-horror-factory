import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, VaultProp } from "./HeroProps";
import { DriftingFogLayers, OUTDOOR_PALETTES, VolumetricLightCone } from "./OutdoorAtmosphere";
import {
  getAuctionLotBoard15Texture,
  getDebtDeed15Texture,
  getWarehouseFloorTexture,
} from "./outdoorTextures";

export type Ep15StageMode = "yard" | "macro_deed";

export type Ep15DioramaProps = {
  frame: number;
  stageMode: Ep15StageMode;
  vaultOpenProgress?: number;
  shutterCloseProgress?: number;
  isTwistBoard?: boolean;
  lampIntensity?: number;
};

export const Ep15Diorama: React.FC<Ep15DioramaProps> = ({
  frame,
  stageMode,
  vaultOpenProgress = 0,
  shutterCloseProgress = 0,
  isTwistBoard = false,
  lampIntensity = 2.6,
}) => {
  const palette = OUTDOOR_PALETTES.P4_SEPIA_NOIR;
  const floorTex = useMemo(() => getWarehouseFloorTexture(3, 3), []);
  const normalBoardTex = useMemo(() => getAuctionLotBoard15Texture(false), []);
  const twistBoardTex = useMemo(() => getAuctionLotBoard15Texture(true), []);
  const debtDeedTex = useMemo(() => getDebtDeed15Texture(), []);

  const geos = useMemo(() => {
    const palletPlankGeo = new RoundedBoxGeometry(0.86, 0.035, 0.14, 2, 0.008);
    const podiumBodyGeo = new RoundedBoxGeometry(0.36, 0.98, 0.32, 3, 0.015);
    const boardFrameGeo = new RoundedBoxGeometry(1.30, 0.46, 0.06, 3, 0.014);
    return { palletPlankGeo, podiumBodyGeo, boardFrameGeo };
  }, []);

  const isMacro = stageMode === "macro_deed";
  const clampedShutter = Math.max(0.05, Math.min(1, shutterCloseProgress));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#ffd8a8" />
      <directionalLight
        position={[1.8, 3.8, 3.5]}
        intensity={palette.fillIntensity}
        color={palette.fillColor}
      />
      <directionalLight
        position={[-2.0, 3.8, -3.2]}
        intensity={palette.rimIntensity}
        color={palette.rimColor}
      />

      {/* SEMI-OUTDOOR WAREHOUSE AUCTION YARD */}
      <group visible={!isMacro}>
        {/* Concrete Slab Floor */}
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 10]} />
          <meshStandardMaterial map={floorTex} roughness={0.78} />
        </mesh>

        {/* Weathered Back Warehouse Wall & Open Bay Doorway (x: -0.62..+0.62, y: 0..2.12) */}
        <mesh position={[-1.46, 1.8, -2.12]} castShadow receiveShadow>
          <boxGeometry args={[1.68, 3.6, 0.18]} />
          <meshStandardMaterial color="#211a14" roughness={0.9} />
        </mesh>
        <mesh position={[1.46, 1.8, -2.12]} castShadow receiveShadow>
          <boxGeometry args={[1.68, 3.6, 0.18]} />
          <meshStandardMaterial color="#211a14" roughness={0.9} />
        </mesh>
        <mesh position={[0, 2.86, -2.12]} castShadow receiveShadow>
          <boxGeometry args={[1.32, 1.48, 0.18]} />
          <meshStandardMaterial color="#211a14" roughness={0.9} />
        </mesh>

        {/* Dark Interior Void Behind Warehouse Bay */}
        <mesh position={[0, 1.06, -2.65]}>
          <planeGeometry args={[1.45, 2.25]} />
          <meshBasicMaterial color="#070504" />
        </mesh>

        {/* Rolling Steel Shutter Drum Housing */}
        <mesh position={[0, 2.16, -2.03]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.11, 0.11, 1.32, 16]} />
          <meshStandardMaterial color="#374151" roughness={0.46} metalness={0.76} />
        </mesh>

        {/* Animated Corrugated Steel Rolling Shutter (slides strictly downward inside doorway frame) */}
        <group position={[0, 2.12, -2.05]} scale={[1, clampedShutter, 1]}>
          <mesh position={[0, -1.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.26, 2.12, 0.04]} />
            <meshStandardMaterial color="#475569" roughness={0.44} metalness={0.82} />
          </mesh>
          {Array.from({ length: 9 }).map((_, idx) => (
            <mesh key={idx} position={[0, -0.14 - idx * 0.23, 0.025]}>
              <boxGeometry args={[1.24, 0.035, 0.018]} />
              <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.85} />
            </mesh>
          ))}
        </group>

        {/* Illuminated Overhead Auction Lot Board (mounted high above shutter at y = 2.66) */}
        <group position={[0, 2.66, -1.99]}>
          <mesh geometry={geos.boardFrameGeo} castShadow>
            <meshStandardMaterial color="#292524" roughness={0.62} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[1.20, 0.39]} />
            <meshStandardMaterial
              map={isTwistBoard ? twistBoardTex : normalBoardTex}
              emissive="#ffffff"
              emissiveMap={isTwistBoard ? twistBoardTex : normalBoardTex}
              emissiveIntensity={isTwistBoard ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Multi-Part Wooden Pallet Supporting Sealed Steel Safe */}
        <group position={[-0.36, 0, -0.58]} rotation={[0, 0.22, 0]}>
          {[-0.24, 0, 0.24].map((rz, idx) => (
            <mesh key={`base_${idx}`} position={[0, 0.045, rz]} castShadow receiveShadow>
              <boxGeometry args={[0.82, 0.09, 0.1]} />
              <meshStandardMaterial color="#3b2618" roughness={0.9} />
            </mesh>
          ))}
          {[-0.28, -0.1, 0.08, 0.26].map((pz, idx) => (
            <mesh
              key={`top_${idx}`}
              geometry={geos.palletPlankGeo}
              position={[0, 0.125, pz]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color="#523522" roughness={0.86} />
            </mesh>
          ))}
        </group>

        {/* Hero Multi-Part Steel Vault with Hinged Door & Red-Sealed Interior Ledger */}
        <VaultProp
          position={[-0.36, 0.14, -0.58]}
          rotation={[0, 0.22, 0]}
          scale={1.38}
          openProgress={vaultOpenProgress}
          variant="aged"
          showInteriorLedger={true}
          ledgerTexture={debtDeedTex}
        />
        {vaultOpenProgress > 0.2 && (
          <pointLight
            position={[-0.32, 0.64, -0.44]}
            color="#fde68a"
            intensity={1.35}
            distance={1.8}
            decay={1.2}
          />
        )}

        {/* Wooden Auction Podium + Brass Bell/Gavel Stand on Right */}
        <group position={[0.64, 0, -1.16]} rotation={[0, -0.26, 0]}>
          <mesh geometry={geos.podiumBodyGeo} position={[0, 0.49, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#2e1d14" roughness={0.82} />
          </mesh>
          <mesh position={[0, 1.0, 0]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.42, 0.04, 0.36]} />
            <meshStandardMaterial color="#42281b" roughness={0.76} />
          </mesh>
          {/* Miniature Wooden Auction Gavel */}
          <group position={[0.04, 1.045, 0.04]} rotation={[0, 0.4, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.012, 0.012, 0.16, 10]} />
              <meshStandardMaterial color="#5c3822" roughness={0.72} />
            </mesh>
            <mesh position={[0.06, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.024, 0.024, 0.075, 12]} />
              <meshStandardMaterial color="#3b2113" roughness={0.68} />
            </mesh>
          </group>
        </group>

        {/* Hanging Warm Tungsten Industrial Lamp Above Yard */}
        <group position={[-0.08, 2.74, -0.45]}>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 1.1, 8]} />
            <meshStandardMaterial color="#18181b" roughness={0.5} metalness={0.7} />
          </mesh>
          <mesh>
            <coneGeometry args={[0.24, 0.16, 18, 1, true]} />
            <meshStandardMaterial color="#27272a" roughness={0.45} metalness={0.78} side={2} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <sphereGeometry args={[0.052, 12, 10]} />
            <meshStandardMaterial
              color="#ffd8a8"
              emissive="#fb923c"
              emissiveIntensity={lampIntensity > 0 ? 1.85 : 0.1}
              roughness={0.3}
            />
          </mesh>
          {lampIntensity > 0 && (
            <>
              <VolumetricLightCone
                position={[0, -1.28, 0]}
                color="#fbbf24"
                height={2.45}
                topRadius={0.07}
                bottomRadius={0.92}
                opacity={0.09}
              />
              <pointLight
                position={[0, -0.14, 0.08]}
                color="#fb923c"
                intensity={lampIntensity}
                distance={6.8}
                decay={1.2}
                castShadow
                shadow-mapSize={[512, 512]}
              />
            </>
          )}
        </group>

        <DriftingFogLayers frame={frame} color="#ffd8a8" opacity={0.11} />
      </group>

      {/* DEDICATED MACRO STAGE: Layered Debt Transfer Deed ("AKTA PENGALIHAN UTANG RP 4,8 M") */}
      <group visible={isMacro}>
        <pointLight
          position={[0.35, 1.48, 1.28]}
          color="#fde68a"
          intensity={2.3}
          distance={4.8}
          decay={1.2}
        />
        <pointLight
          position={[-0.55, 1.15, -0.4]}
          color="#cbd5e1"
          intensity={1.15}
          distance={3.8}
          decay={1.2}
        />
        <LayeredDocumentProp
          texture={debtDeedTex}
          position={[0, 0.96, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#3b1d17"
          waxSeal={true}
        />
      </group>
    </>
  );
};
