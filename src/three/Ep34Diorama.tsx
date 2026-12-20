import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getFairGround34Texture,
  getFairSign34Texture,
  getRaffleBoard34Texture,
  getRaffleTicket34Texture,
  getRaffleWheel34Texture,
} from "./outdoorTextures";

export type Ep34StageMode = "fair" | "macro_ticket";

export type Ep34DioramaProps = {
  frame: number;
  stageMode: Ep34StageMode;
  isTwistBooth?: boolean;
  wheelAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Twilight night-fair raffle tent counter: illuminated prize screen + rotating 3D numbered raffle wheel. */
const HeroRaffleBooth34Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistBooth?: boolean;
  wheelAngle?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistBooth = false,
  wheelAngle = 0,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getRaffleBoard34Texture(false), []);
  const twistTex = useMemo(() => getRaffleBoard34Texture(true), []);
  const wheelTex = useMemo(() => getRaffleWheel34Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.94, 0.82, 0.52, 3, 0.018);
    const screenFrameGeo = new RoundedBoxGeometry(0.46, 0.34, 0.05, 3, 0.012);
    const postGeo = new RoundedBoxGeometry(0.055, 0.38, 0.055, 2, 0.008);
    return { deskGeo, screenFrameGeo, postGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Wooden Dusk Fair Counter Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#271c3c" roughness={0.86} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Decorative Front Carnival Trim Strip */}
      <mesh position={[0, 0.78, 0.264]}>
        <boxGeometry args={[0.92, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistBooth ? "#dc2626" : "#fb923c"} roughness={0.62} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Illuminated Jackpot Board (y = 1.12, top <= 1.31) */}
      <mesh geometry={geos.screenFrameGeo} position={[-0.22, 1.12, -0.04]} castShadow>
        <meshStandardMaterial color="#181226" roughness={0.72} metalness={0.30} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.22, 1.12, -0.012]}>
        <planeGeometry args={[0.41, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistBooth ? "#ef4444" : "#fb923c"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistBooth ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Twin Wheel Stand Uprights (y = 0.82..1.16) */}
      <mesh geometry={geos.postGeo} position={[0.24, 1.00, 0.02]} castShadow>
        <meshStandardMaterial color="#1e1b4b" roughness={0.74} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* 3D Spinning Raffle Wheel Facing +Z (top <= 1.32) */}
      <group position={[0.24, 1.08, 0.075]} rotation={[0, 0, wheelAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.185, 0.185, 0.042, 24]} />
          <meshStandardMaterial color="#451a03" roughness={0.76} metalness={0.28} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.023]}>
          <circleGeometry args={[0.18, 28]} />
          <meshStandardMaterial
            map={wheelTex}
            emissive={isTwistBooth ? "#ef4444" : "#fb923c"}
            emissiveMap={wheelTex}
            emissiveIntensity={0.22 * opacity}
            roughness={0.78}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
        <mesh position={[0, 0, 0.032]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.026, 0.026, 0.02, 12]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.55} metalness={0.45} transparent={transparent} opacity={opacity} />
        </mesh>
      </group>

      {/* Fixed Top Crimson Pointer Needle Over Wheel */}
      <mesh position={[0.24, 1.285, 0.10]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[0.026, 0.062, 4]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={isTwistBooth ? 0.75 * opacity : 0.25 * opacity}
          roughness={0.5}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Left-Edge Fairground Bulb (clear of Scene 5 villain face) */}
      <mesh position={[-0.42, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#fed7aa"}
          emissive={isTwistBooth ? "#ef4444" : "#fb923c"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.36, 1.34, 0.14]}
        color={isTwistBooth ? "#f87171" : "#fb923c"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep34Diorama: React.FC<Ep34DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  wheelAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P5_TWILIGHT_DUSK;
  const groundTex = useMemo(() => getFairGround34Texture(3, 6), []);
  const baseSignTex = useMemo(() => getFairSign34Texture(false), []);
  const twistSignTex = useMemo(() => getFairSign34Texture(true), []);
  const ticketTex = useMemo(() => getRaffleTicket34Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_ticket";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistBooth ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const ashOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#fed7aa" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Twilight Dusk Fairground Field Ground */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.86} />
        </mesh>

        {/* Flanking Wooden Carnival Tent Poles */}
        {[
          [-1.16, -0.5],
          [-1.16, -2.1],
          [1.16, -0.5],
          [1.16, -2.1],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.0, pz]} castShadow>
            <cylinderGeometry args={[0.048, 0.055, 2.0, 10]} />
            <meshStandardMaterial color="#271b3d" roughness={0.82} />
          </mesh>
        ))}

        {/* Distant Dark Carnival Tent Peaks in Dusk Mist */}
        <mesh position={[-2.4, 1.7, -9.2]}>
          <coneGeometry args={[1.6, 3.4, 8]} />
          <meshStandardMaterial color="#120d22" roughness={0.94} />
        </mesh>
        <mesh position={[2.2, 1.9, -9.8]}>
          <coneGeometry args={[1.8, 3.8, 8]} />
          <meshStandardMaterial color="#120d22" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#fb923c" beamOpacity={0.10} lightIntensity={2.1} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#fdba74" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Fairground Arch Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#231c35" roughness={0.82} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#231c35" roughness={0.82} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#140e24" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#fb923c"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Hero Prop: Raffle Booth + Spinning Wheel */}
        <HeroRaffleBooth34Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          wheelAngle={wheelAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Charred Coupon Paper Scraps Left on Soil in Scene 6 */}
        {ashOpacity > 0.02 && (
          <group position={[0.24, 0.012, -0.78]}>
            <mesh rotation={[-Math.PI / 2, 0, 0.4]}>
              <planeGeometry args={[0.16, 0.22]} />
              <meshStandardMaterial color="#292524" roughness={0.95} transparent opacity={ashOpacity} />
            </mesh>
            <mesh position={[0.05, 0.004, -0.02]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.09, 0.13]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={ashOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#fb923c" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#a5b4fc" opacity={0.13 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Raffle Prize Contract Coupon */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#fed7aa" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={ticketTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#1e1633"
          waxSeal={true}
        />
      </group>
    </>
  );
};
