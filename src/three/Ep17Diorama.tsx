import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import { DriftingFogLayers, OUTDOOR_PALETTES, RainParticles } from "./OutdoorAtmosphere";
import {
  getPawnDeed17Texture,
  getPawnSign17Texture,
  getWatchDial17Texture,
  getWetAsphaltTexture,
} from "./outdoorTextures";

export type Ep17StageMode = "street" | "macro_deed";

export type Ep17DioramaProps = {
  frame: number;
  stageMode: Ep17StageMode;
  reverseSpinSpeed?: number;
  shutterCloseProgress?: number;
  isTwistSign?: boolean;
  streetLightIntensity?: number;
};

/** Multi-Part PBR Vintage Pocket Watch with Crown, Chain & Reverse-Spinning Hands. */
const HeroPocketWatchProp: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  spinAngle?: number;
  isCrimsonGlow?: boolean;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  spinAngle = 0,
  isCrimsonGlow = false,
}) => {
  const dialTex = useMemo(() => getWatchDial17Texture(), []);
  const trayGeo = useMemo(() => new RoundedBoxGeometry(0.42, 0.026, 0.34, 3, 0.008), []);

  return (
    <group position={position} rotation={rotation}>
      {/* Dark Velvet Pawn Display Tray */}
      <mesh geometry={trayGeo} position={[0, -0.025, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1f1210" roughness={0.92} />
      </mesh>

      {/* Tilted Pocket Watch Body resting on tray facing camera (+Z / +Y) */}
      <group position={[0, 0.145, 0.01]} rotation={[-0.46, 0, 0]}>
        {/* Brushed Brass Outer Casing */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.148, 0.152, 0.044, 28]} />
          <meshStandardMaterial color="#b45309" roughness={0.3} metalness={0.86} />
        </mesh>
        {/* Raised Bezel Ring */}
        <mesh position={[0, 0, 0.022]}>
          <torusGeometry args={[0.136, 0.014, 12, 28]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.26} metalness={0.9} />
        </mesh>
        {/* Watch Winding Crown & Hanging Bow at 12 O'Clock */}
        <mesh position={[0, 0.168, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.018, 0.036, 12]} />
          <meshStandardMaterial color="#d97706" roughness={0.28} metalness={0.88} />
        </mesh>
        <mesh position={[0, 0.198, 0]}>
          <torusGeometry args={[0.032, 0.007, 10, 20]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.28} metalness={0.9} />
        </mesh>

        {/* Textured Roman Dial Plane */}
        <mesh position={[0, 0, 0.024]}>
          <circleGeometry args={[0.128, 28]} />
          <meshStandardMaterial
            map={dialTex}
            emissive={isCrimsonGlow ? "#7f1d1d" : "#fef3c7"}
            emissiveMap={dialTex}
            emissiveIntensity={isCrimsonGlow ? 0.45 : 0.2}
            roughness={0.78}
          />
        </mesh>

        {/* Center Pivot Pin */}
        <mesh position={[0, 0, 0.034]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.009, 0.009, 0.014, 12]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} metalness={0.8} />
        </mesh>

        {/* Hour Hand (spins backward cleanly at 0.25x speed) */}
        <group position={[0, 0, 0.03]} rotation={[0, 0, spinAngle * 0.25]}>
          <mesh position={[0, 0.034, 0]}>
            <boxGeometry args={[0.011, 0.072, 0.005]} />
            <meshStandardMaterial
              color={isCrimsonGlow ? "#ef4444" : "#1c1917"}
              emissive={isCrimsonGlow ? "#dc2626" : "#000000"}
              emissiveIntensity={isCrimsonGlow ? 0.55 : 0}
              roughness={0.4}
            />
          </mesh>
        </group>

        {/* Minute Hand (positive +Z angle turns counter-clockwise on +Z face) */}
        <group position={[0, 0, 0.035]} rotation={[0, 0, spinAngle]}>
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[0.007, 0.104, 0.005]} />
            <meshStandardMaterial
              color={isCrimsonGlow ? "#fca5a5" : "#991b1b"}
              emissive={isCrimsonGlow ? "#ef4444" : "#000000"}
              emissiveIntensity={isCrimsonGlow ? 0.72 : 0}
              roughness={0.38}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const Ep17Diorama: React.FC<Ep17DioramaProps> = ({
  frame,
  stageMode,
  reverseSpinSpeed = 0,
  shutterCloseProgress = 0.05,
  isTwistSign = false,
  streetLightIntensity = 2.6,
}) => {
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;
  const asphaltTex = useMemo(() => getWetAsphaltTexture(2, 6), []);
  const normalSignTex = useMemo(() => getPawnSign17Texture(false), []);
  const twistSignTex = useMemo(() => getPawnSign17Texture(true), []);
  const pawnDeedTex = useMemo(() => getPawnDeed17Texture(), []);

  const geos = useMemo(() => {
    const sillGeo = new RoundedBoxGeometry(1.02, 0.08, 0.38, 3, 0.015);
    const signFrameGeo = new RoundedBoxGeometry(1.30, 0.44, 0.06, 3, 0.012);
    return { sillGeo, signFrameGeo };
  }, []);

  const isMacro = stageMode === "macro_deed";
  const clampedShutter = Math.max(0.05, Math.min(1, shutterCloseProgress));
  const spinAngle = frame * reverseSpinSpeed;

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#fde68a" />
      <directionalLight
        position={[1.8, 3.8, 3.6]}
        intensity={palette.fillIntensity}
        color={palette.fillColor}
      />
      <directionalLight
        position={[-2.0, 4.0, -3.2]}
        intensity={palette.rimIntensity}
        color={palette.rimColor}
      />

      {/* OUTDOOR RAINY NIGHT STREET & PAWN BOOTH FACADE */}
      <group visible={!isMacro}>
        {/* Wet Rainy Asphalt Street */}
        <mesh position={[0, 0, 0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 12]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.22} metalness={0.18} />
        </mesh>

        {/* Sidewalk Curb & Raised Stoop Outside Pawn Booth */}
        <mesh position={[0, 0.04, -1.02]} receiveShadow>
          <boxGeometry args={[4.4, 0.08, 1.4]} />
          <meshStandardMaterial color="#1e1b18" roughness={0.82} />
        </mesh>

        {/* Amber Sodium Streetlamp Casting Volumetric Rain Cone */}
        <StreetLampProp
          position={[-1.08, 0, 0.45]}
          rotationY={-0.32}
          lightColor="#f59e0b"
          beamOpacity={0.1}
          lightIntensity={streetLightIntensity}
          castShadow={true}
        />

        {/* Barred Pawn Booth Facade (z = -1.55; Center Teller Slot x = -0.42..+0.42) */}
        <group position={[0, 0, -1.55]}>
          <mesh position={[-1.05, 1.7, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.26, 3.4, 0.2]} />
            <meshStandardMaterial color="#1f1712" roughness={0.9} />
          </mesh>
          <mesh position={[1.05, 1.7, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.26, 3.4, 0.2]} />
            <meshStandardMaterial color="#1f1712" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 1.04, 0.2]} />
            <meshStandardMaterial color="#271c15" roughness={0.88} />
          </mesh>
          <mesh position={[0, 2.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 1.38, 0.2]} />
            <meshStandardMaterial color="#1f1712" roughness={0.9} />
          </mesh>

          {/* Protruding Stone Window Sill Counter for Hero Pocket Watch */}
          <mesh geometry={geos.sillGeo} position={[0, 1.03, 0.16]} castShadow receiveShadow>
            <meshStandardMaterial color="#38302a" roughness={0.84} />
          </mesh>

          {/* Outer Side Window Bars ONLY (leaving central x = -0.26..+0.26 clean for keeper face!) */}
          {[-0.36, -0.27, 0.27, 0.36].map((bx, idx) => (
            <mesh key={idx} position={[bx, 1.54, 0.04]} castShadow>
              <cylinderGeometry args={[0.014, 0.014, 0.94, 8]} />
              <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.84} />
            </mesh>
          ))}

          {/* Dark Interior Void Behind Booth */}
          <mesh position={[0, 1.54, -0.95]}>
            <planeGeometry args={[1.1, 1.2]} />
            <meshBasicMaterial color="#080504" />
          </mesh>

          {/* Descending Corrugated Iron Booth Shutter */}
          <group position={[0, 2.02, 0.07]} scale={[1, clampedShutter, 1]}>
            <mesh position={[0, -0.48, 0]}>
              <boxGeometry args={[0.9, 0.96, 0.035]} />
              <meshStandardMaterial color="#334155" roughness={0.46} metalness={0.8} />
            </mesh>
            {[0.16, 0.36, 0.56, 0.76].map((sy, idx) => (
              <mesh key={idx} position={[0, -sy, 0.02]}>
                <boxGeometry args={[0.88, 0.026, 0.015]} />
                <meshStandardMaterial color="#1e293b" roughness={0.42} metalness={0.85} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Illuminated Overhead Pawn Signboard (mounted cleanly above shutter at y = 2.42) */}
        <group position={[0, 2.42, -1.41]}>
          <mesh geometry={geos.signFrameGeo} castShadow>
            <meshStandardMaterial color="#292524" roughness={0.62} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[1.22, 0.38]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : normalSignTex}
              emissive="#ffffff"
              emissiveMap={isTwistSign ? twistSignTex : normalSignTex}
              emissiveIntensity={isTwistSign ? 0.58 : 0.36}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Multi-Part Pocket Watch Resting on Pawn Sill */}
        <HeroPocketWatchProp
          position={[-0.08, 1.11, -1.32]}
          rotation={[0, 0.06, 0]}
          spinAngle={spinAngle}
          isCrimsonGlow={reverseSpinSpeed > 0.1 || isTwistSign}
        />

        {/* Warm Counter Lamp Focused on Pocket Watch */}
        <pointLight
          position={[-0.06, 1.56, -1.06]}
          color="#fbbf24"
          intensity={1.3}
          distance={2.6}
          decay={1.2}
        />

        <RainParticles frame={frame} count={36} areaWidth={2.8} areaDepth={4.2} color="#bae6fd" opacity={0.3} />
        <DriftingFogLayers frame={frame} color="#fbbf24" opacity={0.11} />
      </group>

      {/* DEDICATED MACRO STAGE: Layered Pawn Contract ("1 HARI = 1 TAHUN USIA") */}
      <group visible={isMacro}>
        <pointLight
          position={[0.35, 1.48, 1.28]}
          color="#fde68a"
          intensity={2.3}
          distance={4.8}
          decay={1.2}
        />
        <pointLight
          position={[-0.55, 1.15, -0.4]}
          color="#60a5fa"
          intensity={1.15}
          distance={3.8}
          decay={1.2}
        />
        <LayeredDocumentProp
          texture={pawnDeedTex}
          position={[0, 0.96, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#3b1d17"
          waxSeal={true}
        />
      </group>
    </>
  );
};
