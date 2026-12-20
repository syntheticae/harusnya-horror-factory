import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import {
  DriftingFogLayers,
  MoonBackdrop,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getGravestone16Texture,
  getKavlingDeed16Texture,
  getKavlingSign16Texture,
  getMudPlotTexture,
} from "./outdoorTextures";

export type Ep16StageMode = "plot" | "macro_deed";

export type Ep16DioramaProps = {
  frame: number;
  stageMode: Ep16StageMode;
  showSariName?: boolean;
  moonIntensity?: number;
};

const PERIMETER_TREES: Array<{ x: number; z: number; h: number; r: number }> = [
  { x: -1.18, z: 0.9, h: 3.4, r: 0.11 },
  { x: -1.32, z: -0.4, h: 3.9, r: 0.13 },
  { x: -1.06, z: -1.75, h: 3.6, r: 0.12 },
  { x: -1.42, z: -3.1, h: 4.1, r: 0.14 },
  { x: -1.02, z: -4.4, h: 3.5, r: 0.11 },
  { x: -1.55, z: -5.6, h: 4.4, r: 0.15 },
  { x: 1.15, z: 0.7, h: 3.5, r: 0.12 },
  { x: 1.38, z: -0.65, h: 4.0, r: 0.13 },
  { x: 1.05, z: -1.95, h: 3.7, r: 0.11 },
  { x: 1.46, z: -3.25, h: 4.2, r: 0.14 },
  { x: 1.08, z: -4.6, h: 3.6, r: 0.12 },
  { x: 1.52, z: -5.75, h: 4.3, r: 0.15 },
  { x: -0.96, z: -5.9, h: 4.0, r: 0.12 },
  { x: 0.96, z: -6.1, h: 4.1, r: 0.13 },
];

const BACKGROUND_STONES: Array<[number, number, number]> = [
  [0.06, 0, -2.05],
  [-0.10, 0, -2.92],
  [0.24, 0, -3.78],
  [-0.22, 0, -4.55],
];

export const Ep16Diorama: React.FC<Ep16DioramaProps> = ({
  frame,
  stageMode,
  showSariName = false,
  moonIntensity = 1.65,
}) => {
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;
  const mudTex = useMemo(() => getMudPlotTexture(4, 4), []);
  const signTex = useMemo(() => getKavlingSign16Texture(), []);
  const deedTex = useMemo(() => getKavlingDeed16Texture(), []);
  const stoneBlankTex = useMemo(() => getGravestone16Texture(false), []);
  const stoneNamedTex = useMemo(() => getGravestone16Texture(true), []);

  const geos = useMemo(() => {
    const signBoardGeo = new RoundedBoxGeometry(0.72, 0.46, 0.045, 3, 0.012);
    const stonePlinthGeo = new RoundedBoxGeometry(0.46, 0.14, 0.24, 3, 0.015);
    const stoneBodyGeo = new RoundedBoxGeometry(0.34, 0.54, 0.11, 3, 0.014);
    return { signBoardGeo, stonePlinthGeo, stoneBodyGeo };
  }, []);

  const isMacro = stageMode === "macro_deed";

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#b8d4ff" />
      <directionalLight
        position={[1.8, 3.8, 3.2]}
        intensity={palette.fillIntensity}
        color={palette.fillColor}
      />
      <directionalLight
        position={[-2.0, 4.2, -3.4]}
        intensity={moonIntensity}
        color={palette.rimColor}
      />

      {/* FULL OUTDOOR MISTY LAND PLOT AT NIGHT */}
      <group visible={!isMacro}>
        {/* Damp Mud & Dark Grass Ground */}
        <mesh position={[0, 0, -2.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[14, 14]} />
          <meshStandardMaterial map={mudTex} roughness={0.86} />
        </mesh>

        {/* Distant Pale Moon Backdrop */}
        <MoonBackdrop position={[0.72, 3.2, -7.2]} color="#dbeafe" moonRadius={0.54} />

        {/* Perimeter Silhouette Trees (strictly |x| >= 0.96 keeping central sightline clean) */}
        {PERIMETER_TREES.map((tr, idx) => (
          <group key={idx} position={[tr.x, 0, tr.z]}>
            <mesh position={[0, tr.h * 0.5, 0]} castShadow>
              <cylinderGeometry args={[tr.r * 0.72, tr.r * 1.15, tr.h, 8]} />
              <meshStandardMaterial color="#0e141b" roughness={0.94} />
            </mesh>
            <mesh position={[0, tr.h * 0.88, 0]}>
              <coneGeometry args={[0.56, 1.35, 7]} />
              <meshStandardMaterial color="#0a1017" roughness={0.96} />
            </mesh>
          </group>
        ))}

        {/* Multi-Part Wooden "DIJUAL MURAH" Estate Signboard with Left Rust Lantern (clear of OTS sightline) */}
        <group position={[-0.68, 0, -0.68]} rotation={[0, 0.34, 0]}>
          {[-0.25, 0.25].map((px, idx) => (
            <mesh key={idx} position={[px, 0.72, 0]} castShadow>
              <boxGeometry args={[0.07, 1.44, 0.07]} />
              <meshStandardMaterial color="#3b2618" roughness={0.88} />
            </mesh>
          ))}
          <mesh geometry={geos.signBoardGeo} position={[0, 1.18, 0.04]} castShadow>
            <meshStandardMaterial color="#4a3121" roughness={0.84} />
          </mesh>
          <mesh position={[0, 1.18, 0.066]}>
            <planeGeometry args={[0.66, 0.40]} />
            <meshStandardMaterial
              map={signTex}
              emissive="#cbd5e1"
              emissiveMap={signTex}
              emissiveIntensity={0.22}
              roughness={0.82}
            />
          </mesh>
          {/* Hanging Warm Post Lantern on Left Post */}
          <group position={[-0.36, 1.44, 0.08]}>
            <mesh>
              <cylinderGeometry args={[0.045, 0.055, 0.12, 10]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#fb923c"
                emissiveIntensity={1.6}
                roughness={0.35}
              />
            </mesh>
            <VolumetricLightCone
              position={[0, -0.68, 0]}
              color="#fb923c"
              height={1.3}
              topRadius={0.04}
              bottomRadius={0.44}
              opacity={0.08}
            />
            <pointLight
              position={[0.06, -0.08, 0.12]}
              color="#fb923c"
              intensity={1.5}
              distance={4.2}
              decay={1.2}
            />
          </group>
        </group>

        {/* Receding Background Boundary Markers / Old Stones in Fog */}
        {BACKGROUND_STONES.map(([sx, sy, sz], idx) => (
          <group key={idx} position={[sx, sy, sz]} rotation={[0, idx % 2 === 0 ? 0.12 : -0.1, 0]}>
            <mesh geometry={geos.stonePlinthGeo} position={[0, 0.07, 0]} scale={[0.85, 0.85, 0.85]}>
              <meshStandardMaterial color="#2c323b" roughness={0.9} />
            </mesh>
            <mesh geometry={geos.stoneBodyGeo} position={[0, 0.36, 0]} scale={[0.85, 0.85, 0.85]}>
              <meshStandardMaterial color="#3c434e" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.59, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.85, 0.85, 0.85]}>
              <cylinderGeometry args={[0.17, 0.17, 0.11, 16]} />
              <meshStandardMaterial color="#3c434e" roughness={0.9} />
            </mesh>
          </group>
        ))}

        {/* HERO FRONT GRAVESTONE MARKER (Reveals SARI • PEMILIK #07 • HARI KE-1 in Crimson!) */}
        <group position={[0.16, 0, -1.18]} rotation={[0, -0.14, 0]}>
          <mesh geometry={geos.stonePlinthGeo} position={[0, 0.07, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#2c323b" roughness={0.88} />
          </mesh>
          <mesh geometry={geos.stoneBodyGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#424a56" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.68, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.17, 0.11, 18]} />
            <meshStandardMaterial color="#424a56" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.43, 0.058]}>
            <planeGeometry args={[0.29, 0.44]} />
            <meshStandardMaterial
              map={showSariName ? stoneNamedTex : stoneBlankTex}
              emissive={showSariName ? "#ef4444" : "#000000"}
              emissiveMap={showSariName ? stoneNamedTex : undefined}
              emissiveIntensity={showSariName ? 0.62 : 0}
              roughness={0.82}
            />
          </mesh>
          {showSariName && (
            <pointLight
              position={[0.04, 0.52, 0.38]}
              color="#ef4444"
              intensity={1.35}
              distance={2.6}
              decay={1.2}
            />
          )}
        </group>

        <DriftingFogLayers frame={frame} color="#7dd3fc" opacity={0.16} />
      </group>

      {/* DEDICATED MACRO STAGE: Layered Plot History Deed ("RIWAYAT KAVLING #07") */}
      <group visible={isMacro}>
        <pointLight
          position={[-0.36, 1.48, 1.28]}
          color="#bae6fd"
          intensity={2.25}
          distance={4.8}
          decay={1.2}
        />
        <pointLight
          position={[0.55, 1.15, -0.4]}
          color="#f59e0b"
          intensity={1.1}
          distance={3.8}
          decay={1.2}
        />
        <LayeredDocumentProp
          texture={deedTex}
          position={[0, 0.96, 0]}
          rotation={[-0.08, -0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#0f172a"
          waxSeal={true}
        />
      </group>
    </>
  );
};
