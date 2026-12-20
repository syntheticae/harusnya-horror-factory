import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getFishingReel39Texture,
  getGalatamaBoard39Texture,
  getGalatamaCoupon39Texture,
  getGalatamaSign39Texture,
  getMarshWater39Texture,
} from "./outdoorTextures";

export type Ep39StageMode = "pier" | "macro_coupon";

export type Ep39DioramaProps = {
  frame: number;
  stageMode: Ep39StageMode;
  isTwistPier?: boolean;
  reelAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Twilight marsh galatama counter: jackpot tariff screen + spinning fishing reel & glowing bobber. */
const HeroFishingPier39Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistPier?: boolean;
  reelAngle?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistPier = false,
  reelAngle = 0,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getGalatamaBoard39Texture(false), []);
  const twistTex = useMemo(() => getGalatamaBoard39Texture(true), []);
  const reelTex = useMemo(() => getFishingReel39Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.86, 0.82, 0.50, 3, 0.018);
    const boardFrameGeo = new RoundedBoxGeometry(0.42, 0.34, 0.05, 3, 0.012);
    const housingGeo = new RoundedBoxGeometry(0.28, 0.36, 0.24, 3, 0.016);
    return { deskGeo, boardFrameGeo, housingGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistPier ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Wooden Pier Stand Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1a1228" roughness={0.84} metalness={0.18} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Twilight Violet Strip */}
      <mesh position={[0, 0.78, 0.254]}>
        <boxGeometry args={[0.84, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistPier ? "#dc2626" : "#a855f7"} roughness={0.62} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Galatama Prize Board (x = -0.20) */}
      <mesh geometry={geos.boardFrameGeo} position={[-0.20, 1.06, -0.04]} castShadow>
        <meshStandardMaterial color="#120c20" roughness={0.74} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.20, 1.06, -0.012]}>
        <planeGeometry args={[0.37, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistPier ? "#ef4444" : "#c084fc"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistPier ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Mounted Fishing Winch + Spinning Spool Reel + Upright Rod Tip (x = +0.18, max x <= +0.32) */}
      <mesh geometry={geos.housingGeo} position={[0.18, 1.00, 0.0]} castShadow>
        <meshStandardMaterial color="#2d2640" roughness={0.72} metalness={0.30} transparent={transparent} opacity={opacity} />
      </mesh>
      <group position={[0.18, 1.04, 0.128]} rotation={[0, 0, reelAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.132, 0.132, 0.026, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.70} metalness={0.32} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <circleGeometry args={[0.120, 24]} />
          <meshStandardMaterial
            map={reelTex}
            color={isTwistPier ? "#f87171" : "#e9d5ff"}
            emissive={isTwistPier ? "#ef4444" : "#a855f7"}
            emissiveMap={reelTex}
            emissiveIntensity={(isTwistPier ? 0.68 : 0.36) * opacity}
            roughness={0.68}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>
      {/* Upright Carbon Rod + Glowing Pelampung Float */}
      <mesh position={[0.18, 1.32, 0.06]} rotation={[0.18, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.022, 0.34, 10]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.55} metalness={0.4} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[0.18, 1.48, 0.10]}>
        <sphereGeometry args={[0.036, 12, 12]} />
        <meshStandardMaterial
          color={isTwistPier ? "#fca5a5" : "#fde047"}
          emissive={isTwistPier ? "#ef4444" : "#f59e0b"}
          emissiveIntensity={1.2 * opacity}
          roughness={0.4}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Left Hanging Saung Dusk Bulb */}
      <mesh position={[-0.36, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistPier ? "#fca5a5" : "#f3e8ff"}
          emissive={isTwistPier ? "#ef4444" : "#c084fc"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.30, 1.34, 0.16]}
        color={isTwistPier ? "#f87171" : "#c084fc"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep39Diorama: React.FC<Ep39DioramaProps> = ({
  frame,
  stageMode,
  isTwistPier = false,
  reelAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P5_TWILIGHT_DUSK;
  const groundTex = useMemo(() => getMarshWater39Texture(3, 6), []);
  const baseSignTex = useMemo(() => getGalatamaSign39Texture(false), []);
  const twistSignTex = useMemo(() => getGalatamaSign39Texture(true), []);
  const couponTex = useMemo(() => getGalatamaCoupon39Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_coupon";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistPier ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const relicOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#e9d5ff" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.64} metalness={0.22} />
        </mesh>

        {/* Damp Bamboo Pier Posts */}
        {[
          [-1.16, -0.5],
          [-1.16, -2.1],
          [1.16, -0.5],
          [1.16, -2.1],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.0, pz]} castShadow>
            <boxGeometry args={[0.08, 2.0, 0.08]} />
            <meshStandardMaterial color="#1f142c" roughness={0.82} />
          </mesh>
        ))}

        {/* Distant Marsh Reed / Mangrove Silhouettes */}
        <mesh position={[-2.5, 1.5, -8.8]}>
          <boxGeometry args={[2.1, 3.0, 1.2]} />
          <meshStandardMaterial color="#0b0714" roughness={0.94} />
        </mesh>
        <mesh position={[2.5, 1.8, -9.2]}>
          <boxGeometry args={[2.0, 3.6, 1.2]} />
          <meshStandardMaterial color="#0b0714" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#c084fc" beamOpacity={0.10} lightIntensity={2.1} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#f59e0b" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Marsh Galatama Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1b1228" roughness={0.80} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1b1228" roughness={0.80} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#120c20" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#c084fc"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroFishingPier39Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistPier={isTwistPier}
          reelAngle={reelAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Red Fishing Bobber & Cold Coupon Left in Marsh Mud in Scene 6 */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.018, -0.78]}>
            <mesh position={[0, 0.018, 0.02]}>
              <sphereGeometry args={[0.028, 12, 12]} />
              <meshStandardMaterial color="#dc2626" roughness={0.48} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[0.035, 0.008, 0.03]} rotation={[0, 0, -0.8]}>
              <cylinderGeometry args={[0.005, 0.005, 0.06, 8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.02, 0.002, -0.04]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.09, 0.13]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#c084fc" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#a78bfa" opacity={0.11 + clampedVanish * 0.06} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#e9d5ff" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={couponTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#1b102c"
          waxSeal={true}
        />
      </group>
    </>
  );
};
