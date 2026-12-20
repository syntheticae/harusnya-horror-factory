import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getScrapGround32Texture,
  getScrapScale32Texture,
  getScrapSign32Texture,
  getScrapSlip32Texture,
} from "./outdoorTextures";

export type Ep32StageMode = "yard" | "macro_slip";

export type Ep32DioramaProps = {
  frame: number;
  stageMode: Ep32StageMode;
  isTwistScale?: boolean;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Midnight roadside scrap weighbridge: digital scale podium + low steel weigh platform + scrap iron bars. */
const HeroScrapScale32Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistScale?: boolean;
  scaleJitter?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistScale = false,
  scaleJitter = 0,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getScrapScale32Texture(false), []);
  const twistTex = useMemo(() => getScrapScale32Texture(true), []);
  const geos = useMemo(() => {
    const podiumGeo = new RoundedBoxGeometry(0.46, 1.24, 0.34, 3, 0.016);
    const screenFrameGeo = new RoundedBoxGeometry(0.45, 0.33, 0.05, 3, 0.012);
    const benchGeo = new RoundedBoxGeometry(0.46, 0.56, 0.46, 3, 0.016);
    const platGeo = new RoundedBoxGeometry(0.42, 0.08, 0.42, 3, 0.012);
    const beamGeo = new RoundedBoxGeometry(0.32, 0.075, 0.095, 2, 0.01);
    return { podiumGeo, screenFrameGeo, benchGeo, platGeo, beamGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistScale ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Left Matte Steel Weighbridge Digital Podium (y = 0..1.24, roughness >= 0.70) */}
      <mesh geometry={geos.podiumGeo} position={[-0.22, 0.62, -0.02]} castShadow receiveShadow>
        <meshStandardMaterial color="#112220" metalness={0.30} roughness={0.72} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh geometry={geos.screenFrameGeo} position={[-0.22, 0.98, 0.16]} castShadow>
        <meshStandardMaterial color="#0f172a" metalness={0.30} roughness={0.72} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.22, 0.98, 0.188]}>
        <planeGeometry args={[0.41, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistScale ? "#ef4444" : "#14b8a6"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistScale ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Conduit Cable Linking Podium to Elevated Weighbench */}
      <mesh position={[0.02, 0.58, 0.04]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.016, 0.016, 0.34, 8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.84} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Right Steel Weighbench + Weighing Plate + Rusted Scrap Iron Bars (cleanly above 9:16 subtitles) */}
      <mesh geometry={geos.benchGeo} position={[0.24, 0.28, 0.06]} castShadow receiveShadow>
        <meshStandardMaterial color="#12201f" metalness={0.28} roughness={0.78} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh geometry={geos.platGeo} position={[0.24, 0.60, 0.06]} castShadow receiveShadow>
        <meshStandardMaterial color="#253634" metalness={0.32} roughness={0.70} transparent={transparent} opacity={opacity} />
      </mesh>
      <group position={[0.24, 0.65 + scaleJitter, 0.06]}>
        <mesh geometry={geos.beamGeo} position={[0, 0.03, 0.02]} rotation={[0, 0.24, 0]} castShadow>
          <meshStandardMaterial color={isTwistScale ? "#7f1d1d" : "#5c2d16"} roughness={0.88} metalness={0.25} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh geometry={geos.beamGeo} position={[-0.02, 0.11, -0.02]} rotation={[0, -0.32, 0.04]} castShadow>
          <meshStandardMaterial color={isTwistScale ? "#450a0a" : "#442110"} roughness={0.90} metalness={0.22} transparent={transparent} opacity={opacity} />
        </mesh>
      </group>

      {/* Left-Edge Fluorescent Work Bulb (clear of Scene 5 villain face) */}
      <mesh position={[-0.42, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistScale ? "#fca5a5" : "#99f6e4"}
          emissive={isTwistScale ? "#ef4444" : "#2dd4bf"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.36, 1.34, 0.14]}
        color={isTwistScale ? "#f87171" : "#5eead4"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep32Diorama: React.FC<Ep32DioramaProps> = ({
  frame,
  stageMode,
  isTwistScale = false,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;
  const groundTex = useMemo(() => getScrapGround32Texture(3, 6), []);
  const baseSignTex = useMemo(() => getScrapSign32Texture(false), []);
  const twistSignTex = useMemo(() => getScrapSign32Texture(true), []);
  const slipTex = useMemo(() => getScrapSlip32Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_slip";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistScale ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const scaleJitter = isTwistScale ? Math.sin(frame * 1.45) * 0.008 : 0;
  const chainOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#99f6e4" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Roadside Scrapyard Concrete & Gravel Ground */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.86} />
        </mesh>

        {/* Flanking Steel Fence Posts */}
        {[
          [-1.16, -0.5],
          [-1.16, -2.1],
          [1.16, -0.5],
          [1.16, -2.1],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 0.9, pz]} castShadow>
            <boxGeometry args={[0.09, 1.8, 0.09]} />
            <meshStandardMaterial color="#132523" roughness={0.78} />
          </mesh>
        ))}

        {/* Distant Dark Industrial Shed Silhouettes */}
        <mesh position={[-2.4, 1.9, -9.2]}>
          <boxGeometry args={[2.0, 3.8, 2.2]} />
          <meshStandardMaterial color="#04100e" roughness={0.94} />
        </mesh>
        <mesh position={[2.4, 2.1, -9.8]}>
          <boxGeometry args={[2.0, 4.2, 2.0]} />
          <meshStandardMaterial color="#04100e" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#2dd4bf" beamOpacity={0.10} lightIntensity={2.2} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#5eead4" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Scrapyard Arch Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#132523" roughness={0.78} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#132523" roughness={0.78} />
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

        {/* Hero Prop: Roadside Digital Weighbridge */}
        <HeroScrapScale32Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistScale={isTwistScale}
          scaleJitter={scaleJitter}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Cold Iron Chain Links Left Behind on Ground in Scene 6 */}
        {chainOpacity > 0.02 && (
          <group position={[0.24, 0.022, -0.78]}>
            {[0, 0.06, 0.12].map((dx, i) => (
              <mesh key={i} position={[dx - 0.06, 0, (i % 2) * 0.04]} rotation={[Math.PI / 2, 0.3 * i, 0]} castShadow>
                <torusGeometry args={[0.036, 0.011, 8, 14]} />
                <meshStandardMaterial color="#57534e" roughness={0.82} metalness={0.35} transparent opacity={chainOpacity} />
              </mesh>
            ))}
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#2dd4bf" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.06} />
        <DriftingFogLayers frame={frame} color="#99f6e4" opacity={0.13 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Rusted Weighbridge Slip */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#99f6e4" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={slipTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#0f2925"
          waxSeal={true}
        />
      </group>
    </>
  );
};
