import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  RainParticles,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getAlleySign31Texture,
  getTopupReceipt31Texture,
  getTopupScreen31Texture,
  getWetAsphaltTexture,
} from "./outdoorTextures";

export type Ep31StageMode = "alley" | "macro_receipt";

export type Ep31DioramaProps = {
  frame: number;
  stageMode: Ep31StageMode;
  isTwistBooth?: boolean;
  boothVanishProgress?: number;
  isTwistSign?: boolean;
  receiptLength?: number;
};

/** Rainy alley top-up booth counter + glowing LED display + EDC printer spitting long receipt strip. */
const HeroTopupBooth31Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistBooth?: boolean;
  receiptLength?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistBooth = false,
  receiptLength = 0.05,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getTopupScreen31Texture(false), []);
  const twistTex = useMemo(() => getTopupScreen31Texture(true), []);
  const geos = useMemo(() => {
    const baseGeo = new RoundedBoxGeometry(0.92, 0.88, 0.52, 3, 0.016);
    const frameGeo = new RoundedBoxGeometry(0.46, 0.34, 0.05, 3, 0.012);
    const edcGeo = new RoundedBoxGeometry(0.18, 0.09, 0.24, 2, 0.01);
    return { baseGeo, frameGeo, edcGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;
  const stripLen = Math.max(0.05, Math.min(0.42, receiptLength));

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Grounded Matte Painted Counter Base (y = 0..0.88, free of specular hotspot) */}
      <mesh geometry={geos.baseGeo} position={[0, 0.44, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1f1712" metalness={0.28} roughness={0.74} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Left Illuminated Top-Up Promo Screen (top y = 1.38 <= 1.44) */}
      <mesh geometry={geos.frameGeo} position={[-0.20, 1.18, -0.04]} castShadow>
        <meshStandardMaterial color="#111827" roughness={0.70} metalness={0.30} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.20, 1.18, -0.012]}>
        <planeGeometry args={[0.41, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistBooth ? "#ef4444" : "#f59e0b"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistBooth ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Right Tabletop EDC Terminal + Endless Thermal Receipt Strip */}
      <mesh geometry={geos.edcGeo} position={[0.24, 0.925, 0.08]} castShadow>
        <meshStandardMaterial color="#181d24" roughness={0.68} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[0.24, 0.94 - stripLen * 0.46, 0.21]} rotation={[-0.22, 0, 0]}>
        <planeGeometry args={[0.10, stripLen]} />
        <meshStandardMaterial color="#f5f5f4" roughness={0.86} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Left-Corner Counter Amber Bulb (clear of Scene 5 villain face) */}
      <mesh position={[-0.42, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#fde68a"}
          emissive={isTwistBooth ? "#ef4444" : "#f59e0b"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.36, 1.34, 0.14]}
        color={isTwistBooth ? "#f87171" : "#fbbf24"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep31Diorama: React.FC<Ep31DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  boothVanishProgress = 0,
  isTwistSign = false,
  receiptLength = 0.05,
}) => {
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;
  const roadTex = useMemo(() => getWetAsphaltTexture(2, 6), []);
  const baseSignTex = useMemo(() => getAlleySign31Texture(false), []);
  const twistSignTex = useMemo(() => getAlleySign31Texture(true), []);
  const receiptTex = useMemo(() => getTopupReceipt31Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedVanish = Math.max(0, Math.min(1, boothVanishProgress));
  const boothOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistBooth ? 0.72 + 0.28 * Math.sin(frame * 0.65) : 1;
  const scrapOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#fde68a" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Wet Rainy Alley Road */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={roadTex} roughness={0.34} metalness={0.28} />
        </mesh>

        {/* Flanking Alley Curbs */}
        <mesh position={[-1.36, 0.06, -2.5]} receiveShadow>
          <boxGeometry args={[0.38, 0.12, 14]} />
          <meshStandardMaterial color="#1f242c" roughness={0.86} />
        </mesh>
        <mesh position={[1.36, 0.06, -2.5]} receiveShadow>
          <boxGeometry args={[0.38, 0.12, 14]} />
          <meshStandardMaterial color="#1f242c" roughness={0.86} />
        </mesh>

        {/* Distant Dark Alley Shophouse Silhouettes */}
        <mesh position={[-2.4, 2.0, -9.2]}>
          <boxGeometry args={[2.0, 4.0, 2.2]} />
          <meshStandardMaterial color="#0b0908" roughness={0.94} />
        </mesh>
        <mesh position={[2.4, 2.2, -9.8]}>
          <boxGeometry args={[2.0, 4.4, 2.0]} />
          <meshStandardMaterial color="#0b0908" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#f59e0b" beamOpacity={0.11} lightIntensity={2.3} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#fbbf24" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Alley Neon Sign Arch (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1f242c" roughness={0.78} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1f242c" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#111827" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#f59e0b"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Hero Prop: Old Top-Up Counter Booth */}
        <HeroTopupBooth31Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          receiptLength={receiptLength}
          opacity={boothOpacity}
          flickerMul={flickerMul}
        />

        {/* Wet Torn Receipt Paper Scraps Remaining in Rain */}
        {scrapOpacity > 0.02 && (
          <group position={[0.24, 0.008, -0.78]}>
            <mesh rotation={[-Math.PI / 2, 0, 0.4]}>
              <planeGeometry args={[0.14, 0.24]} />
              <meshStandardMaterial color="#d6d3d1" roughness={0.82} transparent opacity={scrapOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#f59e0b" height={2.9} topRadius={0.24} bottomRadius={1.35} opacity={0.06} />
        <RainParticles frame={frame} count={36} areaWidth={2.6} areaDepth={4.0} opacity={0.32} color="#fde68a" />
        <DriftingFogLayers frame={frame} color="#fbbf24" opacity={0.11 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Wet Thermal Top-Up Receipt */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#fde68a" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={receiptTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#29170b"
          waxSeal={true}
        />
      </group>
    </>
  );
};
