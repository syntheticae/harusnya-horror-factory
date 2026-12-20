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
  getFlowerBoard36Texture,
  getFlowerReceipt36Texture,
  getFlowerSign36Texture,
  getWetMarketGround36Texture,
} from "./outdoorTextures";

export type Ep36StageMode = "stall" | "macro_receipt";

export type Ep36DioramaProps = {
  frame: number;
  stageMode: Ep36StageMode;
  isTwistStall?: boolean;
  basketLift?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Rainy midnight flower wholesaler counter: amber price board + woven jasmine basket turning crimson. */
const HeroFlowerStall36Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistStall?: boolean;
  basketLift?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistStall = false,
  basketLift = 0,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getFlowerBoard36Texture(false), []);
  const twistTex = useMemo(() => getFlowerBoard36Texture(true), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.94, 0.82, 0.52, 3, 0.018);
    const screenFrameGeo = new RoundedBoxGeometry(0.46, 0.34, 0.05, 3, 0.012);
    const crateGeo = new RoundedBoxGeometry(0.32, 0.14, 0.28, 2, 0.012);
    return { deskGeo, screenFrameGeo, crateGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistStall ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Rain-Darkened Timber Stall Counter Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#21160d" roughness={0.88} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Warm Amber Painted Front Strip */}
      <mesh position={[0, 0.78, 0.264]}>
        <boxGeometry args={[0.92, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistStall ? "#dc2626" : "#f59e0b"} roughness={0.65} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Illuminated Price Board (y = 1.12) */}
      <mesh geometry={geos.screenFrameGeo} position={[-0.22, 1.12, -0.04]} castShadow>
        <meshStandardMaterial color="#171008" roughness={0.75} metalness={0.24} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.22, 1.12, -0.012]}>
        <planeGeometry args={[0.41, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistStall ? "#ef4444" : "#f59e0b"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistStall ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Elevated Wooden Riser + Woven Bamboo Jasmine Basket (y = 0.82..1.20) */}
      <mesh geometry={geos.crateGeo} position={[0.24, 0.89, 0.02]} castShadow>
        <meshStandardMaterial color="#2c1d11" roughness={0.86} transparent={transparent} opacity={opacity} />
      </mesh>
      <group position={[0.24, 1.04 + basketLift, 0.04]}>
        {/* Woven Bamboo Basket Bowl */}
        <mesh castShadow>
          <cylinderGeometry args={[0.175, 0.125, 0.17, 16]} />
          <meshStandardMaterial color="#784b26" roughness={0.90} transparent={transparent} opacity={opacity} />
        </mesh>
        {/* Rim */}
        <mesh position={[0, 0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.175, 0.016, 8, 20]} />
          <meshStandardMaterial color="#5c3718" roughness={0.88} transparent={transparent} opacity={opacity} />
        </mesh>
        {/* Jasmine Petals Mound -> Turns Blood-Crimson on Twist */}
        <mesh position={[0, 0.075, 0]} scale={[1.0, 0.48, 1.0]}>
          <sphereGeometry args={[0.16, 14, 10]} />
          <meshStandardMaterial
            color={isTwistStall ? "#991b1b" : "#fefce8"}
            emissive={isTwistStall ? "#dc2626" : "#fde68a"}
            emissiveIntensity={isTwistStall ? 0.36 * opacity : 0.12 * opacity}
            roughness={0.82}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Left-Edge Stall Rainproof Bulb */}
      <mesh position={[-0.42, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistStall ? "#fca5a5" : "#fde68a"}
          emissive={isTwistStall ? "#ef4444" : "#f59e0b"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.36, 1.34, 0.14]}
        color={isTwistStall ? "#f87171" : "#f59e0b"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep36Diorama: React.FC<Ep36DioramaProps> = ({
  frame,
  stageMode,
  isTwistStall = false,
  basketLift = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;
  const groundTex = useMemo(() => getWetMarketGround36Texture(3, 6), []);
  const baseSignTex = useMemo(() => getFlowerSign36Texture(false), []);
  const twistSignTex = useMemo(() => getFlowerSign36Texture(true), []);
  const receiptTex = useMemo(() => getFlowerReceipt36Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistStall ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const petalOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#fde68a" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Rain-Slick Night Market Street Asphalt */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.68} />
        </mesh>

        {/* Wet Timber Stall Awning Posts & Distant Burned Ruin Pillars */}
        {[
          [-1.16, -0.5],
          [-1.16, -2.1],
          [1.16, -0.5],
          [1.16, -2.1],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.0, pz]} castShadow>
            <cylinderGeometry args={[0.048, 0.055, 2.0, 10]} />
            <meshStandardMaterial color="#1f140b" roughness={0.86} />
          </mesh>
        ))}

        <mesh position={[-2.4, 1.8, -9.2]}>
          <boxGeometry args={[1.6, 3.6, 1.4]} />
          <meshStandardMaterial color="#0d0906" roughness={0.94} />
        </mesh>
        <mesh position={[2.3, 1.6, -9.8]}>
          <boxGeometry args={[1.8, 3.2, 1.4]} />
          <meshStandardMaterial color="#0d0906" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#f59e0b" beamOpacity={0.10} lightIntensity={2.1} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#fbbf24" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Flower Market Arch Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#26190d" roughness={0.84} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#26190d" roughness={0.84} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#140d06" roughness={0.78} />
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

        {/* Hero Prop: Flower Wholesale Stall + Jasmine Basket */}
        <HeroFlowerStall36Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistStall={isTwistStall}
          basketLift={basketLift}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Scattered Wet & Bloodied Jasmine Petals Left on Pavement in Scene 6 */}
        {petalOpacity > 0.02 && (
          <group position={[0.24, 0.012, -0.78]}>
            {[
              [-0.04, 0.03, "#991b1b", 0.05],
              [0.05, -0.02, "#fef3c7", 0.045],
              [0.01, 0.06, "#b91c1c", 0.048],
              [-0.06, -0.04, "#fde68a", 0.04],
            ].map(([px, pz, col, rad], idx) => (
              <mesh key={idx} position={[px as number, 0.002 * idx, pz as number]} rotation={[-Math.PI / 2, 0, idx * 0.7]}>
                <circleGeometry args={[rad as number, 8]} />
                <meshStandardMaterial color={col as string} roughness={0.88} transparent opacity={petalOpacity} />
              </mesh>
            ))}
          </group>
        )}

        <RainParticles frame={frame} count={36} areaWidth={2.6} areaDepth={4.2} height={3.6} speed={0.25} opacity={0.32} color="#cbd5e1" centerZ={-0.6} />
        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#f59e0b" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#94a3b8" opacity={0.12 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Wet Flower Tabur Order Note */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#fde68a" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={receiptTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#1c1209"
          waxSeal={true}
        />
      </group>
    </>
  );
};
