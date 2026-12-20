import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getAlleyCurb37Texture,
  getCoinBoard37Texture,
  getCoinDrum37Texture,
  getCoinSign37Texture,
  getCoinTicket37Texture,
} from "./outdoorTextures";

export type Ep37StageMode = "kiosk" | "macro_ticket";

export type Ep37DioramaProps = {
  frame: number;
  stageMode: Ep37StageMode;
  isTwistKiosk?: boolean;
  drumAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Roadside 24h alley coin-converter kiosk: teal tariff screen + spinning circular glass coin drum. */
const HeroCoinLaundry37Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistKiosk?: boolean;
  drumAngle?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistKiosk = false,
  drumAngle = 0,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getCoinBoard37Texture(false), []);
  const twistTex = useMemo(() => getCoinBoard37Texture(true), []);
  const drumTex = useMemo(() => getCoinDrum37Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.94, 0.82, 0.52, 3, 0.018);
    const screenFrameGeo = new RoundedBoxGeometry(0.46, 0.34, 0.05, 3, 0.012);
    const machineGeo = new RoundedBoxGeometry(0.36, 0.42, 0.26, 3, 0.016);
    return { deskGeo, screenFrameGeo, machineGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistKiosk ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Concrete Alley Curb Kiosk Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#0b1f1c" roughness={0.84} metalness={0.22} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Fluorescent Teal Front Strip */}
      <mesh position={[0, 0.78, 0.264]}>
        <boxGeometry args={[0.92, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistKiosk ? "#dc2626" : "#2dd4bf"} roughness={0.62} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Illuminated Tariff Screen (y = 1.12) */}
      <mesh geometry={geos.screenFrameGeo} position={[-0.22, 1.12, -0.04]} castShadow>
        <meshStandardMaterial color="#061513" roughness={0.72} metalness={0.28} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.22, 1.12, -0.012]}>
        <planeGeometry args={[0.41, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistKiosk ? "#ef4444" : "#2dd4bf"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistKiosk ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Brushed Matte-Steel Coin Machine Box (y = 0.82..1.24) + Spinning Rotor Drum */}
      <mesh geometry={geos.machineGeo} position={[0.24, 1.03, 0.0]} castShadow>
        <meshStandardMaterial color="#334155" roughness={0.74} metalness={0.30} transparent={transparent} opacity={opacity} />
      </mesh>
      <group position={[0.24, 1.06, 0.138]} rotation={[0, 0, drumAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.145, 0.145, 0.024, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.72} metalness={0.30} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <circleGeometry args={[0.132, 24]} />
          <meshStandardMaterial
            map={drumTex}
            color={isTwistKiosk ? "#f87171" : "#5eead4"}
            emissive={isTwistKiosk ? "#ef4444" : "#2dd4bf"}
            emissiveMap={drumTex}
            emissiveIntensity={(isTwistKiosk ? 0.62 : 0.36) * opacity}
            roughness={0.72}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>
      {/* Brass Coin Slot Box Atop Machine */}
      <mesh position={[0.24, 1.26, 0.08]}>
        <boxGeometry args={[0.11, 0.06, 0.08]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.70} metalness={0.32} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left-Edge Fluorescent Bulb */}
      <mesh position={[-0.42, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistKiosk ? "#fca5a5" : "#ccfbf1"}
          emissive={isTwistKiosk ? "#ef4444" : "#2dd4bf"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.36, 1.34, 0.14]}
        color={isTwistKiosk ? "#f87171" : "#2dd4bf"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep37Diorama: React.FC<Ep37DioramaProps> = ({
  frame,
  stageMode,
  isTwistKiosk = false,
  drumAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;
  const groundTex = useMemo(() => getAlleyCurb37Texture(3, 6), []);
  const baseSignTex = useMemo(() => getCoinSign37Texture(false), []);
  const twistSignTex = useMemo(() => getCoinSign37Texture(true), []);
  const ticketTex = useMemo(() => getCoinTicket37Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_ticket";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistKiosk ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const coinOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#99f6e4" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Wet Alley Roadside Concrete Curb Ground */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.78} />
        </mesh>

        {/* Open-Front Kiosk Steel Corner Posts & Distant Shophouse Alley Silhouettes */}
        {[
          [-1.16, -0.5],
          [-1.16, -2.1],
          [1.16, -0.5],
          [1.16, -2.1],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.0, pz]} castShadow>
            <boxGeometry args={[0.08, 2.0, 0.08]} />
            <meshStandardMaterial color="#0f2925" roughness={0.78} metalness={0.25} />
          </mesh>
        ))}

        <mesh position={[-2.5, 1.9, -9.2]}>
          <boxGeometry args={[1.9, 3.8, 1.4]} />
          <meshStandardMaterial color="#05110f" roughness={0.94} />
        </mesh>
        <mesh position={[2.4, 2.1, -9.6]}>
          <boxGeometry args={[1.8, 4.2, 1.4]} />
          <meshStandardMaterial color="#05110f" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#2dd4bf" beamOpacity={0.10} lightIntensity={2.1} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#fbbf24" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Alley Coin Kiosk Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#0f2925" roughness={0.80} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#0f2925" roughness={0.80} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#061513" roughness={0.78} />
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

        {/* Hero Prop: 24h Coin Converter Machine */}
        <HeroCoinLaundry37Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistKiosk={isTwistKiosk}
          drumAngle={drumAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Scattered Dull Antique Brass Coins & Cold Receipt Left on Concrete in Scene 6 */}
        {coinOpacity > 0.02 && (
          <group position={[0.24, 0.012, -0.78]}>
            {[
              [-0.04, 0.03, 0.028],
              [0.05, -0.02, 0.024],
              [0.01, 0.06, 0.026],
            ].map(([cx, cz, rad], idx) => (
              <mesh key={idx} position={[cx, 0.004, cz]}>
                <cylinderGeometry args={[rad, rad, 0.006, 14]} />
                <meshStandardMaterial color="#a16207" roughness={0.72} metalness={0.32} transparent opacity={coinOpacity} />
              </mesh>
            ))}
            <mesh position={[0.02, 0.002, -0.04]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.09, 0.13]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={coinOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#2dd4bf" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#5eead4" opacity={0.11 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Coin Change Struk Receipt */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#99f6e4" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={ticketTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#061f1c"
          waxSeal={true}
        />
      </group>
    </>
  );
};
