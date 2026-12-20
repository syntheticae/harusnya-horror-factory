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
  getExchangeNote26Texture,
  getMoneyBanner26Texture,
  getStandSlate26Texture,
  getWetAsphaltTexture,
} from "./outdoorTextures";

export type Ep26StageMode = "roadside" | "macro_note";

export type Ep26DioramaProps = {
  frame: number;
  stageMode: Ep26StageMode;
  isTwistStand?: boolean;
  standVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Folding roadside money-exchange table with illuminated acrylic slate & stacked notes. */
const HeroMoneyStand26Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistStand?: boolean;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistStand = false,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getStandSlate26Texture(false), []);
  const twistTex = useMemo(() => getStandSlate26Texture(true), []);
  const geos = useMemo(() => {
    const topGeo = new RoundedBoxGeometry(0.92, 0.06, 0.56, 3, 0.015);
    const legGeo = new RoundedBoxGeometry(0.055, 0.84, 0.055, 2, 0.01);
    const frameGeo = new RoundedBoxGeometry(0.46, 0.35, 0.05, 3, 0.012);
    const bundleGeo = new RoundedBoxGeometry(0.15, 0.045, 0.08, 2, 0.008);
    return { topGeo, legGeo, frameGeo, bundleGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistStand ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Four Folding Steel Table Legs (y = 0..0.84) */}
      {[
        [-0.38, -0.2],
        [0.38, -0.2],
        [-0.38, 0.2],
        [0.38, 0.2],
      ].map(([lx, lz], i) => (
        <mesh key={i} geometry={geos.legGeo} position={[lx, 0.42, lz]} castShadow>
          <meshStandardMaterial color="#1f2937" metalness={0.76} roughness={0.42} transparent={transparent} opacity={opacity} />
        </mesh>
      ))}
      {/* Weathered Wood Tabletop (y = 0.86) */}
      <mesh geometry={geos.topGeo} position={[0, 0.86, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#3b2619" roughness={0.86} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Illuminated Instruction Slate (top y = 1.41, clear below y = 2.18 overhead sign) */}
      <mesh geometry={geos.frameGeo} position={[0, 1.22, -0.06]} castShadow>
        <meshStandardMaterial color="#111827" roughness={0.58} metalness={0.45} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[0, 1.22, -0.032]}>
        <planeGeometry args={[0.41, 0.30]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistStand ? "#ef4444" : "#f59e0b"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistStand ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Banknote Stacks on Table */}
      <mesh geometry={geos.bundleGeo} position={[-0.22, 0.915, 0.12]} rotation={[0, 0.14, 0]} castShadow>
        <meshStandardMaterial color="#b91c1c" roughness={0.78} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh geometry={geos.bundleGeo} position={[0.18, 0.915, 0.11]} rotation={[0, -0.18, 0]} castShadow>
        <meshStandardMaterial color="#dc2626" roughness={0.78} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh geometry={geos.bundleGeo} position={[0.20, 0.96, 0.10]} rotation={[0, -0.08, 0]} castShadow>
        <meshStandardMaterial color="#991b1b" roughness={0.78} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Hanging Stall Amber Bulb (left edge so it stays clear of Scene 5 villain face) */}
      <mesh position={[-0.38, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistStand ? "#fca5a5" : "#fde68a"}
          emissive={isTwistStand ? "#ef4444" : "#f59e0b"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.28}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.32, 1.34, 0.14]}
        color={isTwistStand ? "#f87171" : "#fbbf24"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep26Diorama: React.FC<Ep26DioramaProps> = ({
  frame,
  stageMode,
  isTwistStand = false,
  standVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;
  const roadTex = useMemo(() => getWetAsphaltTexture(2, 6), []);
  const baseSignTex = useMemo(() => getMoneyBanner26Texture(false), []);
  const twistSignTex = useMemo(() => getMoneyBanner26Texture(true), []);
  const noteTex = useMemo(() => getExchangeNote26Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_note";
  const clampedVanish = Math.max(0, Math.min(1, standVanishProgress));
  const standOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistStand ? 0.72 + 0.28 * Math.sin(frame * 0.65) : 1;
  const leafOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#fde68a" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Wet City Asphalt Roadbed (y = 0) */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={roadTex} roughness={0.34} metalness={0.28} />
        </mesh>

        {/* Sidewalk Curbs Flanking Left/Right Edges (keep road center open) */}
        <mesh position={[-1.36, 0.06, -2.5]} receiveShadow>
          <boxGeometry args={[0.38, 0.12, 14]} />
          <meshStandardMaterial color="#1f242c" roughness={0.86} />
        </mesh>
        <mesh position={[1.36, 0.06, -2.5]} receiveShadow>
          <boxGeometry args={[0.38, 0.12, 14]} />
          <meshStandardMaterial color="#1f242c" roughness={0.86} />
        </mesh>

        {/* Distant Dark Shopfront Silhouettes Framing Horizon */}
        {[
          [-2.8, -8.8, 3.8],
          [2.7, -9.2, 4.2],
          [-0.6, -11.2, 3.4],
        ].map(([bx, bz, bh], i) => (
          <mesh key={i} position={[bx, bh * 0.5, bz]}>
            <boxGeometry args={[2.1, bh, 1.8]} />
            <meshStandardMaterial color="#0b0908" roughness={0.94} />
          </mesh>
        ))}

        {/* Flanking Amber Roadside Street Lamps */}
        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#f59e0b" beamOpacity={0.11} lightIntensity={2.3} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#fbbf24" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Roadside Banner Arch (y = 2.18, clearly above exchange stand) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1f242c" roughness={0.78} metalness={0.45} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1f242c" roughness={0.78} metalness={0.45} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#111827" roughness={0.76} />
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

        {/* Hero Prop: Roadside Money-Exchange Stand (vanishes into rain in Scene 6) */}
        <HeroMoneyStand26Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistStand={isTwistStand}
          opacity={standOpacity}
          flickerMul={flickerMul}
        />

        {/* Wet Wilted Kamboja Leaves Left on Asphalt in Scene 6 */}
        {leafOpacity > 0.02 && (
          <group position={[0.24, 0.008, -0.78]}>
            {[
              [-0.08, 0.02, 0.3],
              [0.06, -0.04, -0.45],
              [0.14, 0.08, 0.8],
              [-0.02, -0.10, -1.1],
            ].map(([kx, kz, kr], i) => (
              <mesh key={i} position={[kx, 0, kz]} rotation={[-Math.PI / 2, 0, kr]}>
                <circleGeometry args={[0.045, 7]} />
                <meshStandardMaterial color={i % 2 === 0 ? "#3f6212" : "#ca8a04"} roughness={0.62} transparent opacity={leafOpacity} />
              </mesh>
            ))}
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#f59e0b" height={2.9} topRadius={0.24} bottomRadius={1.35} opacity={0.06} />
        <RainParticles frame={frame} count={36} areaWidth={2.6} areaDepth={4.0} opacity={0.32} color="#fde68a" />
        <DriftingFogLayers frame={frame} color="#fbbf24" opacity={0.11 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Exchange Banknote ("LUNAS TUKAR NAMA • SERI TANGGAL LAHIR") */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#fde68a" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={noteTex}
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
