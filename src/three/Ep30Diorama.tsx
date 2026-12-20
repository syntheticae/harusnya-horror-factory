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
  getAuctionBoard30Texture,
  getAuctionDoc30Texture,
  getGravelYard30Texture,
  getYardSign30Texture,
} from "./outdoorTextures";

export type Ep30StageMode = "yard" | "macro_stnk";

export type Ep30DioramaProps = {
  frame: number;
  stageMode: Ep30StageMode;
  isTwistLot?: boolean;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
  moonIntensity?: number;
};

/** Moonlit auction lot kiosk + shadowy dark motorcycle front fairing silhouette. */
const HeroBikeLot30Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistLot?: boolean;
  revJitter?: number;
  opacity?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistLot = false,
  revJitter = 0,
  opacity = 1,
}) => {
  const baseTex = useMemo(() => getAuctionBoard30Texture(false), []);
  const twistTex = useMemo(() => getAuctionBoard30Texture(true), []);
  const geos = useMemo(() => {
    const podiumGeo = new RoundedBoxGeometry(0.46, 1.24, 0.34, 3, 0.016);
    const tankGeo = new RoundedBoxGeometry(0.24, 0.24, 0.56, 3, 0.05);
    const barGeo = new RoundedBoxGeometry(0.54, 0.036, 0.036, 2, 0.008);
    return { podiumGeo, tankGeo, barGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistLot ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Left Matte Steel Auction Podium (y = 0..1.24) */}
      <mesh geometry={geos.podiumGeo} position={[-0.22, 0.62, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#182234" metalness={0.32} roughness={0.72} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.22, 0.96, 0.174]}>
        <planeGeometry args={[0.39, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistLot ? "#ef4444" : "#38bdf8"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistLot ? 0.62 : 0.42) * opacity}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Left-Edge Lot Bulb (clear of Scene 5 villain face) */}
      <mesh position={[-0.40, 1.32, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistLot ? "#fca5a5" : "#bae6fd"}
          emissive={isTwistLot ? "#ef4444" : "#38bdf8"}
          emissiveIntensity={1.6 * opacity}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.36, 1.28, 0.16]}
        color={isTwistLot ? "#f87171" : "#7dd3fc"}
        intensity={1.75 * opacity}
        distance={5.4}
        decay={1.2}
      />

      {/* Right Matte Black Impound Motorcycle Silhouette (with engine rev vibration on twist) */}
      <group position={[0.26, revJitter, 0.06]} rotation={[0, -0.24, 0]}>
        {/* Front & Rear Wheels */}
        <mesh position={[0, 0.24, 0.26]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.23, 0.23, 0.11, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.86} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0.24, -0.32]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.23, 0.23, 0.12, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.86} transparent={transparent} opacity={opacity} />
        </mesh>
        {/* Forks & Frame */}
        <mesh position={[0, 0.54, 0.20]} rotation={[-0.28, 0, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.60, 10]} />
          <meshStandardMaterial color="#334155" roughness={0.62} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh geometry={geos.tankGeo} position={[0, 0.68, -0.02]} castShadow>
          <meshStandardMaterial color="#111827" roughness={0.58} metalness={0.32} transparent={transparent} opacity={opacity} />
        </mesh>
        {/* Handlebars */}
        <mesh geometry={geos.barGeo} position={[0, 0.88, 0.16]} castShadow>
          <meshStandardMaterial color="#334155" roughness={0.65} transparent={transparent} opacity={opacity} />
        </mesh>
        {/* Glowing Motorcycle Headlamp */}
        <mesh position={[0, 0.78, 0.28]}>
          <sphereGeometry args={[0.072, 14, 14]} />
          <meshStandardMaterial
            color={isTwistLot ? "#ef4444" : "#bae6fd"}
            emissive={isTwistLot ? "#dc2626" : "#38bdf8"}
            emissiveIntensity={(isTwistLot ? 2.1 : 0.7) * opacity}
            roughness={0.28}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>
    </group>
  );
};

export const Ep30Diorama: React.FC<Ep30DioramaProps> = ({
  frame,
  stageMode,
  isTwistLot = false,
  yardVanishProgress = 0,
  isTwistSign = false,
  moonIntensity = 1.65,
}) => {
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;
  const gravelTex = useMemo(() => getGravelYard30Texture(3, 6), []);
  const baseSignTex = useMemo(() => getYardSign30Texture(false), []);
  const twistSignTex = useMemo(() => getYardSign30Texture(true), []);
  const docTex = useMemo(() => getAuctionDoc30Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_stnk";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const lotOpacity = Math.max(0, 1 - clampedVanish);
  const revJitter = isTwistLot ? Math.sin(frame * 1.45) * 0.008 : 0;
  const keyOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#b8d4ff" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Elevated Moon in Open Sky Horizon (y >= 4.75, zero tall blocking wall) */}
        <MoonBackdrop position={[0.48, 4.95, -7.8]} color="#dbeafe" moonRadius={0.56} />
        <pointLight position={[0.4, 4.4, -4.0]} color="#bae6fd" intensity={moonIntensity} distance={12} decay={1.2} />

        {/* Moonlit Gravel Impound Lot Ground */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={gravelTex} roughness={0.86} />
        </mesh>

        {/* Flanking Steel Lot Fence Posts (|x| = 1.12, horizon open) */}
        {[
          [-1.12, -0.5],
          [-1.12, -2.1],
          [1.12, -0.5],
          [1.12, -2.1],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 0.9, pz]} castShadow>
            <boxGeometry args={[0.09, 1.8, 0.09]} />
            <meshStandardMaterial color="#1e293b" roughness={0.78} />
          </mesh>
        ))}

        {/* Overhead Steel Auction Yard Sign Arch (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.78} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#0b1526" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#38bdf8"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Hero Prop: Lot 07 Kiosk + Motorcycle */}
        <HeroBikeLot30Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistLot={isTwistLot}
          revJitter={revJitter}
          opacity={lotOpacity}
        />

        {/* Mud-Stained Key + Wet Tire Track Patch Left on Gravel in Scene 6 */}
        {keyOpacity > 0.02 && (
          <group position={[0.24, 0.012, -0.78]}>
            <mesh rotation={[-Math.PI / 2, 0, 0.4]}>
              <circleGeometry args={[0.14, 12]} />
              <meshStandardMaterial color="#1e1710" roughness={0.94} transparent opacity={keyOpacity} />
            </mesh>
            <mesh position={[0, 0.01, 0]} rotation={[0, 0.6, 0]}>
              <boxGeometry args={[0.09, 0.014, 0.025]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.55} transparent opacity={keyOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#bae6fd" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.06} />
        <DriftingFogLayers frame={frame} color="#bae6fd" opacity={0.14 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Impound Evidence Document */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#dbeafe" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={docTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#0f172a"
          waxSeal={true}
        />
      </group>
    </>
  );
};
