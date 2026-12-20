import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getCoffeeBoard42Texture,
  getCoffeeSign42Texture,
  getCoffeeVoucher42Texture,
  getGrinderDial42Texture,
  getMarketAlley42Texture,
} from "./outdoorTextures";

export type Ep42StageMode = "booth" | "macro_voucher";

export type Ep42DioramaProps = {
  frame: number;
  stageMode: Ep42StageMode;
  isTwistBooth?: boolean;
  millAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Teal neon market-alley coffee cart: promo board + vintage mill body, funnel & rotating spoked wheel. */
const HeroCoffeeBooth42Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistBooth?: boolean;
  millAngle?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistBooth = false,
  millAngle = 0,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getCoffeeBoard42Texture(false), []);
  const twistTex = useMemo(() => getCoffeeBoard42Texture(true), []);
  const dialTex = useMemo(() => getGrinderDial42Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.86, 0.82, 0.50, 3, 0.018);
    const boardFrameGeo = new RoundedBoxGeometry(0.42, 0.34, 0.05, 3, 0.012);
    const millBodyGeo = new RoundedBoxGeometry(0.28, 0.28, 0.22, 3, 0.016);
    return { deskGeo, boardFrameGeo, millBodyGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Dark Steel Night-Market Cart Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#0a1a18" roughness={0.78} metalness={0.32} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Teal Fluorescent Front Trim Strip */}
      <mesh position={[0, 0.78, 0.254]}>
        <boxGeometry args={[0.84, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistBooth ? "#dc2626" : "#2dd4bf"} roughness={0.52} metalness={0.35} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Coffee Promo Board (x = -0.20, max y = 1.23) */}
      <mesh geometry={geos.boardFrameGeo} position={[-0.20, 1.06, -0.04]} castShadow>
        <meshStandardMaterial color="#041512" roughness={0.74} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.20, 1.06, -0.012]}>
        <planeGeometry args={[0.37, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistBooth ? "#ef4444" : "#2dd4bf"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistBooth ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Vintage Coffee Mill + Compact Funnel + Rotating Spoked Wheel (x = +0.18, max x <= +0.34, max y <= 1.24) */}
      <mesh geometry={geos.millBodyGeo} position={[0.18, 0.96, 0.0]} castShadow>
        <meshStandardMaterial color="#132a27" roughness={0.68} metalness={0.42} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Compact Steel Bean Funnel */}
      <mesh position={[0.18, 1.15, 0.0]}>
        <cylinderGeometry args={[0.075, 0.032, 0.11, 14]} />
        <meshStandardMaterial color="#475569" roughness={0.56} metalness={0.55} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Rotating Mill Spoked Wheel */}
      <group position={[0.18, 0.99, 0.118]} rotation={[0, 0, millAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.125, 0.125, 0.024, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.70} metalness={0.35} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <circleGeometry args={[0.116, 24]} />
          <meshStandardMaterial
            map={dialTex}
            color={isTwistBooth ? "#f87171" : "#99f6e4"}
            emissive={isTwistBooth ? "#ef4444" : "#2dd4bf"}
            emissiveMap={dialTex}
            emissiveIntensity={(isTwistBooth ? 0.68 : 0.36) * opacity}
            roughness={0.66}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Left Vertical Teal Neon Tube (outside promo board edge x=-0.41) */}
      <mesh position={[-0.45, 1.22, 0.08]}>
        <cylinderGeometry args={[0.022, 0.022, 0.44, 12]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#99f6e4"}
          emissive={isTwistBooth ? "#ef4444" : "#2dd4bf"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.34, 1.30, 0.16]}
        color={isTwistBooth ? "#f87171" : "#2dd4bf"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep42Diorama: React.FC<Ep42DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  millAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;
  const groundTex = useMemo(() => getMarketAlley42Texture(3, 6), []);
  const baseSignTex = useMemo(() => getCoffeeSign42Texture(false), []);
  const twistSignTex = useMemo(() => getCoffeeSign42Texture(true), []);
  const voucherTex = useMemo(() => getCoffeeVoucher42Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_voucher";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistBooth ? 0.72 + 0.28 * Math.sin(frame * 0.78) : 1;
  const relicOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#99f6e4" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.68} metalness={0.12} />
        </mesh>

        {/* Night-Market Alley Steel Posts & Closed Stall Silhouettes */}
        {[
          [-1.16, -0.5],
          [-1.16, -2.1],
          [1.16, -0.5],
          [1.16, -2.1],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.0, pz]} castShadow>
            <boxGeometry args={[0.08, 2.0, 0.08]} />
            <meshStandardMaterial color="#0f1f1d" roughness={0.82} metalness={0.25} />
          </mesh>
        ))}
        <mesh position={[-2.6, 1.9, -9.2]}>
          <boxGeometry args={[1.9, 3.8, 1.4]} />
          <meshStandardMaterial color="#06110f" roughness={0.94} />
        </mesh>
        <mesh position={[2.5, 2.1, -9.6]}>
          <boxGeometry args={[1.8, 4.2, 1.4]} />
          <meshStandardMaterial color="#06110f" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#2dd4bf" beamOpacity={0.10} lightIntensity={2.1} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#fbbf24" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Market Alley Coffee Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#0b1f1c" roughness={0.80} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#0b1f1c" roughness={0.80} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#051613" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#2dd4bf"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroCoffeeBooth42Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          millAngle={millAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Cold Paper Coffee Cup & Crimson Coupon Slip Left on Alley Concrete in Scene 6 */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.014, -0.78]}>
            <mesh position={[0, 0.024, 0.02]}>
              <cylinderGeometry args={[0.026, 0.020, 0.048, 14]} />
              <meshStandardMaterial color="#1e293b" roughness={0.62} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.02, 0.002, -0.04]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.09, 0.13]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#2dd4bf" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#5eead4" opacity={0.11 + clampedVanish * 0.06} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#ccfbf1" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={voucherTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#082420"
          waxSeal={true}
        />
      </group>
    </>
  );
};
