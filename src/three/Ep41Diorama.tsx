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
  getHighwayAsphalt41Texture,
  getTireBoard41Texture,
  getTireGauge41Texture,
  getTireReceipt41Texture,
  getTireSign41Texture,
} from "./outdoorTextures";

export type Ep41StageMode = "booth" | "macro_receipt";

export type Ep41DioramaProps = {
  frame: number;
  stageMode: Ep41StageMode;
  isTwistBooth?: boolean;
  gaugeAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Rainy toll-roadside tire-patch stall: amber tariff board + compressor tank & spinning gauge dial. */
const HeroTireStall41Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistBooth?: boolean;
  gaugeAngle?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistBooth = false,
  gaugeAngle = 0,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getTireBoard41Texture(false), []);
  const twistTex = useMemo(() => getTireBoard41Texture(true), []);
  const gaugeTex = useMemo(() => getTireGauge41Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.86, 0.82, 0.50, 3, 0.018);
    const boardFrameGeo = new RoundedBoxGeometry(0.42, 0.34, 0.05, 3, 0.012);
    const compHousingGeo = new RoundedBoxGeometry(0.28, 0.28, 0.24, 3, 0.016);
    return { deskGeo, boardFrameGeo, compHousingGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Timber/Iron Roadside Bench Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#24170c" roughness={0.86} metalness={0.18} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Amber Hazard Front Trim Strip */}
      <mesh position={[0, 0.78, 0.254]}>
        <boxGeometry args={[0.84, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistBooth ? "#dc2626" : "#f59e0b"} roughness={0.58} metalness={0.35} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Leaning Truck Rubber Tire on Far Left Ground */}
      <mesh position={[-0.47, 0.24, 0.06]} rotation={[0, Math.PI / 2, 0.14]} castShadow>
        <torusGeometry args={[0.19, 0.068, 12, 24]} />
        <meshStandardMaterial color="#111827" roughness={0.90} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Tariff Placard (x = -0.20, max y = 1.23) */}
      <mesh geometry={geos.boardFrameGeo} position={[-0.20, 1.06, -0.04]} castShadow>
        <meshStandardMaterial color="#160f07" roughness={0.76} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.20, 1.06, -0.012]}>
        <planeGeometry args={[0.37, 0.29]} />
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

      {/* Right Air Compressor + Spinning Pressure Dial (x = +0.18, max x <= +0.34, max y <= 1.22) */}
      <mesh geometry={geos.compHousingGeo} position={[0.18, 0.96, 0.0]} castShadow>
        <meshStandardMaterial color="#3b2612" roughness={0.68} metalness={0.40} transparent={transparent} opacity={opacity} />
      </mesh>
      <group position={[0.18, 1.00, 0.128]} rotation={[0, 0, gaugeAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.125, 0.125, 0.024, 24]} />
          <meshStandardMaterial color="#1c1917" roughness={0.70} metalness={0.35} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <circleGeometry args={[0.116, 24]} />
          <meshStandardMaterial
            map={gaugeTex}
            color={isTwistBooth ? "#f87171" : "#fde68a"}
            emissive={isTwistBooth ? "#ef4444" : "#f59e0b"}
            emissiveMap={gaugeTex}
            emissiveIntensity={(isTwistBooth ? 0.68 : 0.36) * opacity}
            roughness={0.66}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>
      {/* Brass Air Valve Cap */}
      <mesh position={[0.18, 1.15, 0.03]}>
        <cylinderGeometry args={[0.042, 0.042, 0.055, 14]} />
        <meshStandardMaterial color="#b45309" roughness={0.52} metalness={0.60} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Hanging Tungsten Bulb (far left away from Scene 5 keeper sightline) */}
      <mesh position={[-0.39, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#fef08a"}
          emissive={isTwistBooth ? "#ef4444" : "#f59e0b"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.30, 1.34, 0.16]}
        color={isTwistBooth ? "#f87171" : "#f59e0b"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep41Diorama: React.FC<Ep41DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  gaugeAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;
  const groundTex = useMemo(() => getHighwayAsphalt41Texture(3, 6), []);
  const baseSignTex = useMemo(() => getTireSign41Texture(false), []);
  const twistSignTex = useMemo(() => getTireSign41Texture(true), []);
  const receiptTex = useMemo(() => getTireReceipt41Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistBooth ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const relicOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#fde68a" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.62} metalness={0.14} />
        </mesh>

        {/* Toll Guardrail Steel Posts & Distant Highway Overpass Pillars */}
        {[
          [-1.16, -0.5],
          [-1.16, -2.1],
          [1.16, -0.5],
          [1.16, -2.1],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 0.95, pz]} castShadow>
            <boxGeometry args={[0.08, 1.9, 0.08]} />
            <meshStandardMaterial color="#1f2937" roughness={0.78} metalness={0.28} />
          </mesh>
        ))}
        <mesh position={[-2.6, 1.9, -9.2]}>
          <boxGeometry args={[1.9, 3.8, 1.4]} />
          <meshStandardMaterial color="#0d0a07" roughness={0.94} />
        </mesh>
        <mesh position={[2.5, 2.1, -9.6]}>
          <boxGeometry args={[1.8, 4.2, 1.4]} />
          <meshStandardMaterial color="#0d0a07" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#f59e0b" beamOpacity={0.11} lightIntensity={2.1} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#60a5fa" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Roadside Tire Stall Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1f160c" roughness={0.82} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1f160c" roughness={0.82} />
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

        <HeroTireStall41Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          gaugeAngle={gaugeAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Cold Tire Valve Stem & Red Receipt Left on Wet Asphalt in Scene 6 */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.012, -0.78]}>
            <mesh position={[0, 0.008, 0.02]} rotation={[Math.PI / 2, 0.35, 0]}>
              <cylinderGeometry args={[0.012, 0.018, 0.068, 12]} />
              <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.45} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.02, 0.002, -0.04]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.09, 0.13]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <RainParticles frame={frame} count={40} opacity={0.34} color="#fde68a" />
        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#f59e0b" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#fbbf24" opacity={0.11 + clampedVanish * 0.06} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#fde68a" intensity={2.2} distance={4.8} decay={1.2} />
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
