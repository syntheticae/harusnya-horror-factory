import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import { DriftingFogLayers, OUTDOOR_PALETTES, VolumetricLightCone } from "./OutdoorAtmosphere";
import {
  getCobbleStone20Texture,
  getMarketSign22Texture,
  getMirrorGlass22Texture,
  getMirrorTag22Texture,
} from "./outdoorTextures";

export type Ep22StageMode = "alley" | "macro_tag";

export type Ep22DioramaProps = {
  frame: number;
  stageMode: Ep22StageMode;
  isGrinTwist?: boolean;
  stallVanishProgress?: number;
  isTwistSign?: boolean;
  lanternIntensity?: number;
};

/** Multi-part carved mahogany antique standing mirror anchored on brass pedestal feet. */
const HeroAntiqueMirrorProp: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isGrinTwist?: boolean;
}> = ({ position = [0, 0, 0], rotationY = 0, isGrinTwist = false }) => {
  const dimMirrorTex = useMemo(() => getMirrorGlass22Texture(false), []);
  const grinMirrorTex = useMemo(() => getMirrorGlass22Texture(true), []);

  const geos = useMemo(() => {
    const pedestalGeo = new RoundedBoxGeometry(0.76, 0.14, 0.32, 3, 0.025);
    const frameGeo = new RoundedBoxGeometry(0.70, 1.16, 0.075, 3, 0.015);
    const crownGeo = new RoundedBoxGeometry(0.56, 0.12, 0.085, 3, 0.02);
    return { pedestalGeo, frameGeo, crownGeo };
  }, []);

  const activeTex = isGrinTwist ? grinMirrorTex : dimMirrorTex;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Heavy Stone & Brass Floor Pedestal (keeps mirror firmly anchored even after stall dissolves) */}
      <mesh geometry={geos.pedestalGeo} position={[0, 0.07, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1f1612" roughness={0.84} />
      </mesh>
      {[-0.28, 0.28].map((lx, idx) => (
        <mesh key={idx} position={[lx, 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.036, 0.044, 0.28, 12]} />
          <meshStandardMaterial color="#92400e" roughness={0.42} metalness={0.62} />
        </mesh>
      ))}

      {/* Main Ornate Mahogany Frame (center y = 0.96 -> top = 1.54, clean below overhead alley board) */}
      <group position={[0, 0.96, 0]}>
        <mesh geometry={geos.frameGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#451a03" roughness={0.64} metalness={0.14} />
        </mesh>
        {/* Top Carved Crown Crest */}
        <mesh geometry={geos.crownGeo} position={[0, 0.62, 0]} castShadow>
          <meshStandardMaterial color="#78350f" roughness={0.48} metalness={0.32} />
        </mesh>

        {/* Gilded Brass Corner Finishes */}
        {[
          [-0.31, 0.54],
          [0.31, 0.54],
          [-0.31, -0.54],
          [0.31, -0.54],
        ].map(([cx, cy], idx) => (
          <mesh key={idx} position={[cx, cy, 0.042]}>
            <boxGeometry args={[0.07, 0.07, 0.014]} />
            <meshStandardMaterial color="#d97706" roughness={0.32} metalness={0.86} />
          </mesh>
        ))}

        {/* Reflective Antique Mirror Surface Facing Camera (+Z) */}
        <mesh position={[0, 0, 0.041]}>
          <planeGeometry args={[0.56, 1.02]} />
          <meshStandardMaterial
            map={activeTex}
            emissive={isGrinTwist ? "#cbd5e1" : "#64748b"}
            emissiveMap={activeTex}
            emissiveIntensity={isGrinTwist ? 0.56 : 0.22}
            roughness={0.76}
            metalness={0.18}
          />
        </mesh>

        {/* Burgundy Velvet Drape Accents at Top-Left Frame Corner */}
        <mesh position={[-0.28, 0.50, 0.056]} rotation={[0, 0, -0.35]} castShadow>
          <boxGeometry args={[0.18, 0.24, 0.028]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.92} />
        </mesh>
      </group>
    </group>
  );
};

export const Ep22Diorama: React.FC<Ep22DioramaProps> = ({
  frame,
  stageMode,
  isGrinTwist = false,
  stallVanishProgress = 0,
  isTwistSign = false,
  lanternIntensity = 2.3,
}) => {
  const palette = OUTDOOR_PALETTES.P4_SEPIA_NOIR;
  const cobbleTex = useMemo(() => getCobbleStone20Texture(4, 4), []);
  const normalSignTex = useMemo(() => getMarketSign22Texture(false), []);
  const twistSignTex = useMemo(() => getMarketSign22Texture(true), []);
  const tagTex = useMemo(() => getMirrorTag22Texture(), []);

  const boardFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);
  const isMacro = stageMode === "macro_tag";
  const clampedVanish = Math.max(0, Math.min(1, stallVanishProgress));
  const stallOpacity = Math.max(0, 1 - clampedVanish);
  const showStall = stallOpacity > 0.02;
  const lanternSway = Math.sin(frame * 0.055) * 0.06;

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#fed7aa" />
      <directionalLight
        position={[1.8, 3.8, 3.6]}
        intensity={palette.fillIntensity}
        color={palette.fillColor}
      />
      <directionalLight
        position={[-2.0, 4.0, -3.2]}
        intensity={palette.rimIntensity}
        color={palette.rimColor}
      />

      {/* SEMI-OUTDOOR NIGHT ANTIQUE MARKET ALLEY */}
      <group visible={!isMacro}>
        {/* Cobblestone Alley Pavement */}
        <mesh position={[0, 0, -0.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial map={cobbleTex} roughness={0.86} />
        </mesh>

        {/* Left & Right Old-Town Brick Alley Walls (|x| >= 1.72 leaving center completely open) */}
        <mesh position={[-2.38, 1.6, -1.2]} castShadow receiveShadow>
          <boxGeometry args={[1.32, 3.2, 6.4]} />
          <meshStandardMaterial map={cobbleTex} roughness={0.92} />
        </mesh>
        <mesh position={[2.38, 1.6, -1.2]} castShadow receiveShadow>
          <boxGeometry args={[1.32, 3.2, 6.4]} />
          <meshStandardMaterial map={cobbleTex} roughness={0.92} />
        </mesh>

        {/* Permanent Centerpiece Antique Standing Mirror Grounded on Brass Pedestal */}
        <HeroAntiqueMirrorProp
          position={[-0.14, 0, -1.22]}
          rotationY={0.04}
          isGrinTwist={isGrinTwist}
        />

        {/* Permanent Rear Timber Market Arch + Signboard (stays visible for twist reveal in Scene 6) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.46, 1.18, 0]} castShadow>
            <boxGeometry args={[0.09, 2.36, 0.09]} />
            <meshStandardMaterial color="#2c1d13" roughness={0.88} />
          </mesh>
          <mesh position={[0.46, 1.18, 0]} castShadow>
            <boxGeometry args={[0.09, 2.36, 0.09]} />
            <meshStandardMaterial color="#2c1d13" roughness={0.88} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={boardFrameGeo} castShadow>
            <meshStandardMaterial color="#1f140d" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : normalSignTex}
              emissive={isTwistSign ? "#ef4444" : "#fbbf24"}
              emissiveMap={isTwistSign ? twistSignTex : normalSignTex}
              emissiveIntensity={isTwistSign ? 0.55 : 0.3}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Mirage Market Stall Awning, Curio Crates & Hanging Lantern (fades into mist in Scene 6) */}
        {showStall && (
          <group>
            <mesh position={[0, 2.48, -1.28]} rotation={[-0.18, 0, 0]} castShadow>
              <boxGeometry args={[2.1, 0.06, 1.2]} />
              <meshStandardMaterial
                color="#7c2d12"
                roughness={0.84}
                transparent={stallOpacity < 0.99}
                opacity={stallOpacity}
              />
            </mesh>
            {/* Vintage Crates Flanking Stall (x = -0.86 & +0.76) */}
            <mesh position={[-0.86, 0.24, -1.22]} castShadow>
              <boxGeometry args={[0.46, 0.48, 0.44]} />
              <meshStandardMaterial
                color="#452715"
                roughness={0.88}
                transparent={stallOpacity < 0.99}
                opacity={stallOpacity}
              />
            </mesh>
            <mesh position={[0.76, 0.2, -1.28]} castShadow>
              <boxGeometry args={[0.42, 0.4, 0.42]} />
              <meshStandardMaterial
                color="#3b2011"
                roughness={0.88}
                transparent={stallOpacity < 0.99}
                opacity={stallOpacity}
              />
            </mesh>

            {/* Swaying Warm Brass Hanging Lantern */}
            {lanternIntensity > 0 && (
              <group position={[0.46, 2.38, -1.06]} rotation={[0, 0, lanternSway]}>
                <mesh position={[0, -0.14, 0]}>
                  <cylinderGeometry args={[0.008, 0.008, 0.28, 8]} />
                  <meshStandardMaterial color="#18181b" />
                </mesh>
                <mesh position={[0, -0.32, 0]} castShadow>
                  <cylinderGeometry args={[0.065, 0.055, 0.14, 12]} />
                  <meshStandardMaterial
                    color="#fde68a"
                    emissive="#f59e0b"
                    emissiveIntensity={1.5 * stallOpacity}
                    roughness={0.3}
                    transparent={stallOpacity < 0.99}
                    opacity={stallOpacity}
                  />
                </mesh>
                <VolumetricLightCone
                  position={[0, -1.25, 0]}
                  color="#fed7aa"
                  height={2.1}
                  topRadius={0.09}
                  bottomRadius={0.88}
                  opacity={0.085 * stallOpacity}
                />
                <pointLight
                  position={[0, -0.36, 0.08]}
                  color="#ffd8a8"
                  intensity={lanternIntensity * stallOpacity}
                  distance={6.4}
                  decay={1.2}
                  castShadow
                  shadow-mapSize={[512, 512]}
                />
              </group>
            )}
          </group>
        )}

        <DriftingFogLayers frame={frame} color="#cbd5e1" opacity={0.14 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Yellow Auction Tag ("PEMILIK LAMA 4 ORANG • MENUNGGU BERTUKAR TEMPAT") */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#ffd8a8" intensity={2.25} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#94a3b8" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={tagTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#431407"
          waxSeal={true}
        />
      </group>
    </>
  );
};
