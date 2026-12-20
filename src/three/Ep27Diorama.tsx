import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getMarketCobble27Texture,
  getMarketReceipt27Texture,
  getMarketSign27Texture,
  getRiceTag27Texture,
} from "./outdoorTextures";

export type Ep27StageMode = "market" | "macro_receipt";

export type Ep27DioramaProps = {
  frame: number;
  stageMode: Ep27StageMode;
  isTwistScale?: boolean;
  stallVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Heavy timber market rice stall with bulging burlap sack, tag & tilting brass balance scale. */
const HeroRiceScale27Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistScale?: boolean;
  scaleVibe?: number;
  opacity?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistScale = false,
  scaleVibe = 0,
  opacity = 1,
}) => {
  const baseTex = useMemo(() => getRiceTag27Texture(false), []);
  const twistTex = useMemo(() => getRiceTag27Texture(true), []);
  const geos = useMemo(() => {
    const tableGeo = new RoundedBoxGeometry(0.94, 0.07, 0.54, 3, 0.014);
    const legGeo = new RoundedBoxGeometry(0.07, 0.78, 0.07, 2, 0.01);
    const sackGeo = new RoundedBoxGeometry(0.36, 0.42, 0.28, 4, 0.07);
    return { tableGeo, legGeo, sackGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistScale ? twistTex : baseTex;
  const transparent = opacity < 0.99;
  const beamTilt = (isTwistScale ? -0.34 : 0.04) + scaleVibe;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Grounded Timber Market Stall Legs */}
      {[
        [-0.39, -0.2],
        [0.39, -0.2],
        [-0.39, 0.2],
        [0.39, 0.2],
      ].map(([lx, lz], i) => (
        <mesh key={i} geometry={geos.legGeo} position={[lx, 0.39, lz]} castShadow>
          <meshStandardMaterial color="#2c1d11" roughness={0.9} transparent={transparent} opacity={opacity} />
        </mesh>
      ))}
      <mesh geometry={geos.tableGeo} position={[0, 0.80, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#3b2616" roughness={0.88} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Bulging Burlap Rice Sack (left side, y = 0.83..1.25) */}
      <mesh geometry={geos.sackGeo} position={[-0.20, 1.04, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#785e3e" roughness={0.92} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Front Illuminated Price / Twist Tag on Rice Sack */}
      <mesh position={[-0.20, 1.05, 0.146]}>
        <planeGeometry args={[0.32, 0.24]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistScale ? "#ef4444" : "#f59e0b"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistScale ? 0.62 : 0.40) * opacity}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Vintage Brass Balance Scale (right side, top y = 1.48 <= 1.56) */}
      <group position={[0.24, 0.835, 0.02]}>
        <mesh position={[0, 0.03, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.11, 0.06, 14]} />
          <meshStandardMaterial color="#78350f" metalness={0.76} roughness={0.38} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0.31, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.024, 0.52, 12]} />
          <meshStandardMaterial color="#b45309" metalness={0.82} roughness={0.32} transparent={transparent} opacity={opacity} />
        </mesh>
        <group position={[0, 0.56, 0]} rotation={[0, 0, beamTilt]}>
          <mesh castShadow>
            <boxGeometry args={[0.34, 0.024, 0.024]} />
            <meshStandardMaterial color="#d97706" metalness={0.86} roughness={0.3} transparent={transparent} opacity={opacity} />
          </mesh>
          <mesh position={[-0.14, -0.14, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.055, 0.025, 14]} />
            <meshStandardMaterial color="#b45309" metalness={0.82} roughness={0.36} transparent={transparent} opacity={opacity} />
          </mesh>
          <mesh position={[0.14, -0.14, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.055, 0.025, 14]} />
            <meshStandardMaterial color="#b45309" metalness={0.82} roughness={0.36} transparent={transparent} opacity={opacity} />
          </mesh>
        </group>
      </group>

      {/* Stall Hanging Sepia / Crimson Bulb (left corner above sack, clear of Scene 5 villain jaw) */}
      <mesh position={[-0.38, 1.44, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistScale ? "#fca5a5" : "#ffd8a8"}
          emissive={isTwistScale ? "#dc2626" : "#d97706"}
          emissiveIntensity={1.55 * opacity}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.32, 1.38, 0.16]}
        color={isTwistScale ? "#ef4444" : "#ffd8a8"}
        intensity={1.7 * opacity}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep27Diorama: React.FC<Ep27DioramaProps> = ({
  frame,
  stageMode,
  isTwistScale = false,
  stallVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P4_SEPIA_NOIR;
  const cobbleTex = useMemo(() => getMarketCobble27Texture(3, 6), []);
  const baseSignTex = useMemo(() => getMarketSign27Texture(false), []);
  const twistSignTex = useMemo(() => getMarketSign27Texture(true), []);
  const receiptTex = useMemo(() => getMarketReceipt27Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedVanish = Math.max(0, Math.min(1, stallVanishProgress));
  const stallOpacity = Math.max(0, 1 - clampedVanish);
  const scaleVibe = isTwistScale ? Math.sin(frame * 0.85) * 0.06 : 0;
  const soilOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#ffd8a8" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Cobblestone Pasar Subuh Alley Ground */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={cobbleTex} roughness={0.86} />
        </mesh>

        {/* Flanking Timber Market Stall Pillars (|x| = 1.12, lane open) */}
        {[
          [-1.12, -0.6],
          [-1.12, -2.1],
          [1.12, -0.6],
          [1.12, -2.1],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.35, pz]} castShadow>
            <boxGeometry args={[0.12, 2.7, 0.12]} />
            <meshStandardMaterial color="#2a1d12" roughness={0.9} />
          </mesh>
        ))}

        {/* Distant Burned-Out Market Shed Silhouettes in Fog */}
        {[
          [-2.3, -7.8, 3.1],
          [2.4, -8.4, 3.4],
          [0.1, -10.8, 2.8],
        ].map(([bx, bz, bh], i) => (
          <mesh key={i} position={[bx, bh * 0.5, bz]}>
            <boxGeometry args={[1.9, bh, 1.6]} />
            <meshStandardMaterial color="#120c07" roughness={0.95} />
          </mesh>
        ))}

        {/* Permanent Overhead Pasar Subuh Wooden Sign Arch (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.09, 2.36, 0.09]} />
            <meshStandardMaterial color="#26190f" roughness={0.9} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.09, 2.36, 0.09]} />
            <meshStandardMaterial color="#26190f" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#1a120b" roughness={0.84} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#d97706"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Hero Prop: Timber Rice Stall & Brass Balance Scale */}
        <HeroRiceScale27Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistScale={isTwistScale}
          scaleVibe={scaleVibe}
          opacity={stallOpacity}
        />

        {/* Dropped Burlap Sack Spilling Dark Wet Soil in Scene 6 */}
        {soilOpacity > 0.02 && (
          <group position={[0.26, 0.04, -0.78]}>
            <mesh rotation={[0.15, 0.4, 1.38]} castShadow>
              <cylinderGeometry args={[0.10, 0.12, 0.28, 10]} />
              <meshStandardMaterial color="#5c472f" roughness={0.92} transparent opacity={soilOpacity} />
            </mesh>
            <mesh position={[0.12, -0.02, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.16, 12]} />
              <meshStandardMaterial color="#1f160f" roughness={0.95} transparent opacity={soilOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#ffd8a8" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#e7c697" opacity={0.14 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Market Receipt ("POTONG 7 TAHUN JATAH UMUR") */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#ffd8a8" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={receiptTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#291a0d"
          waxSeal={true}
        />
      </group>
    </>
  );
};
