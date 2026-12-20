import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, VaultProp } from "./HeroProps";
import {
  DriftingFogLayers,
  MoonBackdrop,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import { getRondaLogbookTexture, getRondaScheduleSignTexture } from "./outdoorTextures";

export type Ep12StageMode = "forest" | "macro_vault";

export type Ep12DioramaProps = {
  frame: number;
  stageMode: Ep12StageMode;
  vaultOpenProgress?: number;
  posBulbIntensity?: number;
};

const FOREST_TREES: Array<{ x: number; z: number; r: number; h: number; lean: number }> = [
  { x: -1.15, z: -2.4, r: 0.14, h: 3.6, lean: 0.05 },
  { x: 1.12, z: -2.6, r: 0.15, h: 3.8, lean: -0.04 },
  { x: -1.55, z: -4.1, r: 0.18, h: 4.0, lean: -0.06 },
  { x: 1.48, z: -3.9, r: 0.16, h: 3.9, lean: 0.05 },
  { x: -0.92, z: -5.4, r: 0.17, h: 4.2, lean: 0.04 },
  { x: 0.96, z: -5.7, r: 0.18, h: 4.1, lean: -0.05 },
  { x: -1.78, z: -1.1, r: 0.15, h: 3.5, lean: 0.07 },
  { x: 1.72, z: -0.9, r: 0.15, h: 3.6, lean: -0.06 },
  { x: -1.42, z: 0.9, r: 0.14, h: 3.4, lean: 0.05 },
  { x: 1.45, z: 1.1, r: 0.15, h: 3.5, lean: -0.05 },
  { x: -1.65, z: 2.6, r: 0.16, h: 3.7, lean: 0.04 },
  { x: 1.62, z: 2.5, r: 0.15, h: 3.6, lean: -0.04 },
];

export const Ep12Diorama: React.FC<Ep12DioramaProps> = ({
  frame,
  stageMode,
  vaultOpenProgress = 0,
  posBulbIntensity = 2.1,
}) => {
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;
  const scheduleTex = useMemo(() => getRondaScheduleSignTexture(), []);
  const logbookTex = useMemo(() => getRondaLogbookTexture(), []);

  const geos = useMemo(() => {
    const slatGeo = new RoundedBoxGeometry(1.28, 0.055, 0.11, 2, 0.01);
    const kentonganGeo = new THREE.CylinderGeometry(0.068, 0.074, 0.56, 18);
    const signBoardGeo = new RoundedBoxGeometry(0.68, 0.34, 0.032, 3, 0.008);
    return { slatGeo, kentonganGeo, signBoardGeo };
  }, []);

  const isMacro = stageMode === "macro_vault";

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#cbd5e1" />
      <directionalLight
        position={[1.4, 3.8, 2.5]}
        intensity={palette.fillIntensity}
        color={palette.fillColor}
      />
      <directionalLight
        position={[-1.8, 4.4, -4.0]}
        intensity={palette.rimIntensity}
        color={palette.rimColor}
      />

      {/* FOREST CLEARING & POS RONDA UJUNG HUTAN */}
      <group visible={!isMacro}>
        {/* Forest Earth Ground & Subtle Dirt Trail */}
        <mesh position={[0, 0, -2.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[12, 16]} />
          <meshStandardMaterial color="#111714" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.006, -1.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.15, 11]} />
          <meshStandardMaterial color="#1d1a16" roughness={0.92} />
        </mesh>

        {/* Distant Cold Moonlight Backdrop */}
        <MoonBackdrop position={[0.42, 2.75, -8.5]} color="#dbeafe" moonRadius={0.46} />

        {/* POS RONDA KAYU (center at z = -0.85, open front +Z) */}
        <group position={[0, 0, -0.85]}>
          {/* Raised Timber Deck */}
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <boxGeometry args={[1.64, 0.08, 1.32]} />
            <meshStandardMaterial color="#2c1d13" roughness={0.86} />
          </mesh>

          {/* 4 Corner Hardwood Posts */}
          {[
            [-0.72, -0.54],
            [0.72, -0.54],
            [-0.72, 0.54],
            [0.72, 0.54],
          ].map(([px, pz], idx) => (
            <mesh key={idx} position={[px, 1.24, pz]} castShadow receiveShadow>
              <boxGeometry args={[0.09, 2.4, 0.09]} />
              <meshStandardMaterial color="#3b2618" roughness={0.84} />
            </mesh>
          ))}

          {/* Top Roof Beams + Corrugated Tin Sloped Roof (above y = 2.42) */}
          <mesh position={[0, 2.46, 0]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[1.88, 0.06, 1.54]} />
            <meshStandardMaterial color="#27303a" roughness={0.55} metalness={0.62} />
          </mesh>

          {/* Back Waist Rail & Wood Slatted Bench */}
          <mesh position={[0, 0.92, -0.54]} castShadow>
            <boxGeometry args={[1.48, 0.08, 0.06]} />
            <meshStandardMaterial color="#3b2618" roughness={0.84} />
          </mesh>
          {[-0.14, 0.0, 0.14].map((bz, bi) => (
            <mesh
              key={bi}
              geometry={geos.slatGeo}
              position={[0, 0.44, -0.32 + bz]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color="#4a311f" roughness={0.82} />
            </mesh>
          ))}
          {[-0.56, 0.56].map((lx, li) => (
            <mesh key={li} position={[lx, 0.24, -0.32]} castShadow>
              <boxGeometry args={[0.06, 0.36, 0.38]} />
              <meshStandardMaterial color="#2b1b11" roughness={0.86} />
            </mesh>
          ))}

          {/* Jadwal Pos Ronda Signboard */}
          <group position={[0.42, 1.52, -0.52]} rotation={[0, -0.14, 0]}>
            <mesh geometry={geos.signBoardGeo} castShadow>
              <meshStandardMaterial color="#291b11" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0, 0.018]}>
              <planeGeometry args={[0.62, 0.29]} />
              <meshStandardMaterial
                map={scheduleTex}
                emissive="#fde68a"
                emissiveMap={scheduleTex}
                emissiveIntensity={0.22}
                roughness={0.84}
              />
            </mesh>
          </group>

          {/* Hanging Hollow Bamboo Kentongan on Front-Left Post */}
          <group position={[-0.64, 1.56, 0.56]}>
            <mesh position={[0, 0.38, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.24, 8]} />
              <meshStandardMaterial color="#a16207" roughness={0.88} />
            </mesh>
            <mesh geometry={geos.kentonganGeo} castShadow>
              <meshStandardMaterial color="#92632b" roughness={0.76} />
            </mesh>
            {/* Dark Vertical Sound Slit */}
            <mesh position={[0, -0.02, 0.068]}>
              <boxGeometry args={[0.026, 0.32, 0.016]} />
              <meshStandardMaterial color="#140c06" roughness={0.92} />
            </mesh>
            {/* Bamboo Nodes */}
            {[-0.22, 0.22].map((ny, ni) => (
              <mesh key={ni} position={[0, ny, 0]}>
                <cylinderGeometry args={[0.075, 0.075, 0.024, 18]} />
                <meshStandardMaterial color="#714b20" roughness={0.78} />
              </mesh>
            ))}
          </group>

          {/* Multi-Part PBR Aged Iron Safe Under Pos Bench */}
          <VaultProp
            position={[0.20, 0.06, -0.08]}
            rotation={[0, 0.34, 0]}
            scale={0.78}
            openProgress={vaultOpenProgress}
            variant="aged"
            showInteriorLedger={true}
          />
          {vaultOpenProgress > 0.05 && (
            <pointLight
              position={[0.28, 0.42, 0.36]}
              color="#fef08a"
              intensity={0.95 * vaultOpenProgress}
              distance={2.2}
              decay={1.2}
            />
          )}

          {/* Hanging Warm Guard-Post Bulb */}
          <group position={[0, 2.24, 0.08]}>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.2, 8]} />
              <meshStandardMaterial color="#111827" roughness={0.7} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.046, 12, 10]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#fef08a"
                emissiveIntensity={posBulbIntensity > 0 ? 2.1 : 0.1}
                roughness={0.3}
              />
            </mesh>
            {posBulbIntensity > 0 && (
              <>
                <VolumetricLightCone
                  position={[0, -1.0, 0]}
                  color="#fef08a"
                  height={2.0}
                  topRadius={0.05}
                  bottomRadius={0.72}
                  opacity={0.08}
                />
                <pointLight
                  position={[0, -0.08, 0.08]}
                  color="#fde68a"
                  intensity={posBulbIntensity}
                  distance={6.5}
                  decay={1.2}
                  castShadow
                />
              </>
            )}
          </group>
        </group>

        {/* Flanking Forest Trees Keeping Center Sightline Clean */}
        {FOREST_TREES.map((tr, i) => (
          <group key={i} position={[tr.x, 0, tr.z]} rotation={[0, 0, tr.lean]}>
            <mesh position={[0, tr.h * 0.5, 0]} castShadow>
              <cylinderGeometry args={[tr.r * 0.65, tr.r, tr.h, 10]} />
              <meshStandardMaterial color="#161412" roughness={0.94} />
            </mesh>
            <mesh position={[0, tr.h * 0.92, 0]}>
              <sphereGeometry args={[0.74, 10, 8]} />
              <meshStandardMaterial color="#0e1714" roughness={0.96} />
            </mesh>
          </group>
        ))}

        {/* Drifting Blue-Silver Forest Fog */}
        <DriftingFogLayers frame={frame} color="#93c5fd" opacity={0.17} />
      </group>

      {/* DEDICATED MACRO VAULT + LOGBOOK REVEAL STAGE */}
      <group visible={isMacro}>
        <pointLight
          position={[0.38, 1.58, 1.35]}
          color="#fef08a"
          intensity={2.45}
          distance={4.8}
          decay={1.2}
        />
        <VolumetricLightCone
          position={[0.26, 1.35, 0.72]}
          rotation={[-Math.PI / 2 - 0.18, 0, 0.22]}
          color="#fef08a"
          height={1.45}
          topRadius={0.04}
          bottomRadius={0.42}
          opacity={0.1}
        />

        {/* Mossy bench backdrop slab */}
        <mesh position={[0, 0.68, -0.25]} receiveShadow>
          <boxGeometry args={[1.6, 0.14, 0.95]} />
          <meshStandardMaterial color="#1a1410" roughness={0.9} />
        </mesh>

        {/* Open Multi-Part PBR Safe behind left */}
        <VaultProp
          position={[-0.14, 0.72, -0.45]}
          rotation={[0.04, 0.38, 0]}
          scale={0.76}
          openProgress={0.88}
          variant="aged"
          showInteriorLedger={false}
        />

        {/* Wax-Sealed Ronda Logbook with repeated DAMAR entries */}
        <LayeredDocumentProp
          texture={logbookTex}
          position={[0.0, 1.04, 0.12]}
          rotation={[-0.1, -0.06, 0.02]}
          width={0.33}
          height={0.42}
          folderColor="#3b1d17"
          waxSeal={true}
        />
      </group>
    </>
  );
};
