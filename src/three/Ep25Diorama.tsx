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
  getFareBox25Texture,
  getFerryLedger25Texture,
  getPierSign25Texture,
  getRiverWater25Texture,
} from "./outdoorTextures";

export type Ep25StageMode = "pier" | "macro_ledger";

export type Ep25DioramaProps = {
  frame: number;
  stageMode: Ep25StageMode;
  isTwistFareBox?: boolean;
  ferryVanishProgress?: number;
  isTwistSign?: boolean;
  moonIntensity?: number;
};

/** Permanent bolted iron fare drop-box mounted on weathered oak pier piling with glowing oil lantern. */
const HeroFareBox25Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistFareBox?: boolean;
  lanternIntensity?: number;
}> = ({ position = [0, 0, 0], rotationY = 0, isTwistFareBox = false, lanternIntensity = 1.9 }) => {
  const normalBoxTex = useMemo(() => getFareBox25Texture(false), []);
  const twistBoxTex = useMemo(() => getFareBox25Texture(true), []);

  const geos = useMemo(() => {
    const postGeo = new RoundedBoxGeometry(0.18, 1.38, 0.18, 3, 0.02);
    const fareBoxGeo = new RoundedBoxGeometry(0.42, 0.34, 0.28, 3, 0.018);
    const capGeo = new RoundedBoxGeometry(0.46, 0.06, 0.32, 2, 0.012);
    return { postGeo, fareBoxGeo, capGeo };
  }, []);

  const activeTex = isTwistFareBox ? twistBoxTex : normalBoxTex;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Grounded Oak Pier Piling Post (y = 0..1.38) */}
      <mesh geometry={geos.postGeo} position={[0, 0.69, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#2c1e16" roughness={0.9} />
      </mesh>
      {/* Heavy Stone Flange Collar at Deck Base */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.36, 0.12, 0.36]} />
        <meshStandardMaterial color="#1e293b" roughness={0.86} />
      </mesh>

      {/* Bolted Cast-Iron Fare Drop Box (y = 0.88..1.28, clear below y=2.18 pier arch sign) */}
      <mesh geometry={geos.fareBoxGeo} position={[0, 1.06, 0.04]} castShadow receiveShadow>
        <meshStandardMaterial color="#1f2937" roughness={0.52} metalness={0.72} />
      </mesh>
      <mesh geometry={geos.capGeo} position={[0, 1.25, 0.04]} castShadow>
        <meshStandardMaterial color="#334155" roughness={0.48} metalness={0.76} />
      </mesh>

      {/* Printed Steel Instruction Face Facing Camera (+Z) */}
      <mesh position={[0, 1.06, 0.182]}>
        <planeGeometry args={[0.36, 0.27]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistFareBox ? "#ef4444" : "#38bdf8"}
          emissiveMap={activeTex}
          emissiveIntensity={isTwistFareBox ? 0.62 : 0.42}
          roughness={0.78}
        />
      </mesh>

      {/* Wet Rp 2.000 Banknote Protruding from Top Slot */}
      <mesh position={[0, 1.29, 0.10]} rotation={[0.35, 0.08, 0.04]}>
        <boxGeometry args={[0.13, 0.06, 0.004]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
      </mesh>

      {/* Side Oil Lantern Bracket */}
      {lanternIntensity > 0 && (
        <group position={[0.24, 1.32, 0.04]}>
          <mesh position={[-0.04, 0, 0]}>
            <boxGeometry args={[0.14, 0.025, 0.025]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.4} />
          </mesh>
          <mesh position={[0.02, -0.09, 0]}>
            <cylinderGeometry args={[0.048, 0.04, 0.11, 10]} />
            <meshStandardMaterial
              color={isTwistFareBox ? "#7dd3fc" : "#fde68a"}
              emissive={isTwistFareBox ? "#38bdf8" : "#f59e0b"}
              emissiveIntensity={1.4}
              roughness={0.3}
            />
          </mesh>
          <pointLight
            position={[0.02, -0.1, 0.06]}
            color={isTwistFareBox ? "#7dd3fc" : "#fde68a"}
            intensity={lanternIntensity}
            distance={5.6}
            decay={1.2}
          />
        </group>
      )}
    </group>
  );
};

/** Curved Wooden Ferry Prow Floating Beside Pier in Midnight River Mist (vanishes smoothly in Scene 6). */
const HeroFerryProw25Prop: React.FC<{
  position?: [number, number, number];
  rockAngle?: number;
  opacity?: number;
  isColdBlue?: boolean;
}> = ({ position = [0, 0, 0], rockAngle = 0, opacity = 1, isColdBlue = false }) => {
  const hullGeo = useMemo(() => new RoundedBoxGeometry(0.68, 0.28, 1.85, 3, 0.04), []);
  if (opacity <= 0.02) return null;

  return (
    <group position={position} rotation={[rockAngle * 0.6, 0.24, rockAngle]}>
      {/* Main Timber Ferry Hull */}
      <mesh geometry={hullGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#23160f"
          roughness={0.86}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
      {/* Tapered Upward Wooden Prow Tip */}
      <mesh position={[0, 0.16, 0.88]} rotation={[-0.45, 0, 0]} castShadow>
        <boxGeometry args={[0.26, 0.42, 0.16]} />
        <meshStandardMaterial
          color="#1f140e"
          roughness={0.86}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
      {/* Bow Oil Lantern */}
      <mesh position={[0, 0.36, 0.88]}>
        <cylinderGeometry args={[0.055, 0.045, 0.12, 10]} />
        <meshStandardMaterial
          color={isColdBlue ? "#bae6fd" : "#fde68a"}
          emissive={isColdBlue ? "#0284c7" : "#f59e0b"}
          emissiveIntensity={1.6 * opacity}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
    </group>
  );
};

export const Ep25Diorama: React.FC<Ep25DioramaProps> = ({
  frame,
  stageMode,
  isTwistFareBox = false,
  ferryVanishProgress = 0,
  isTwistSign = false,
  moonIntensity = 1.65,
}) => {
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;
  const waterTex = useMemo(() => getRiverWater25Texture(3, 3), []);
  const normalSignTex = useMemo(() => getPierSign25Texture(false), []);
  const twistSignTex = useMemo(() => getPierSign25Texture(true), []);
  const ledgerTex = useMemo(() => getFerryLedger25Texture(), []);

  const boardFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);
  const isMacro = stageMode === "macro_ledger";
  const clampedVanish = Math.max(0, Math.min(1, ferryVanishProgress));
  const ferryOpacity = Math.max(0, 1 - clampedVanish);
  const boatRock = Math.sin(frame * 0.055) * 0.035;

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#b8d4ff" />
      <directionalLight
        position={[1.8, 4.2, 3.4]}
        intensity={palette.fillIntensity}
        color={palette.fillColor}
      />
      <directionalLight
        position={[-2.2, 4.4, -3.5]}
        intensity={palette.rimIntensity}
        color={palette.rimColor}
      />

      {/* FULL OUTDOOR MIDNIGHT RIVER PIER + ELEVATED MOON BACKDROP */}
      <group visible={!isMacro}>
        {/* Elevated Moon in Open Sky (y >= 4.75, zero solid rear wall blocking horizon) */}
        <MoonBackdrop position={[0.48, 4.95, -7.8]} color="#dbeafe" moonRadius={0.56} />
        <pointLight
          position={[0.4, 4.4, -4.0]}
          color="#bae6fd"
          intensity={moonIntensity}
          distance={12}
          decay={1.2}
        />

        {/* Wide Moonlit Dark River Surface Below Pier */}
        <mesh position={[0, -0.34, -3.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[18, 20]} />
          <meshStandardMaterial map={waterTex} roughness={0.28} metalness={0.42} />
        </mesh>

        {/* Wooden Plank Pier Deck (y = 0, centered on path) */}
        <mesh position={[0, -0.04, -0.55]} receiveShadow>
          <boxGeometry args={[2.38, 0.08, 4.2]} />
          <meshStandardMaterial color="#2a1c14" roughness={0.88} />
        </mesh>
        {/* Subtle Plank Gap Slats */}
        {[-2.2, -1.7, -1.2, -0.7, -0.2, 0.3, 0.8].map((pz, idx) => (
          <mesh key={idx} position={[0, 0.002, pz]} receiveShadow>
            <boxGeometry args={[2.36, 0.01, 0.44]} />
            <meshStandardMaterial color={idx % 2 === 0 ? "#312118" : "#281b13"} roughness={0.9} />
          </mesh>
        ))}

        {/* Edge Timber Bollards Flanking Pier Edges (|x| = 1.06, keep center open) */}
        {[
          [-1.06, -0.4],
          [-1.06, -1.55],
          [1.06, -0.4],
          [1.06, -1.55],
        ].map(([bx, bz], idx) => (
          <mesh key={idx} position={[bx, 0.22, bz]} castShadow>
            <cylinderGeometry args={[0.07, 0.08, 0.64, 12]} />
            <meshStandardMaterial color="#3b2619" roughness={0.9} />
          </mesh>
        ))}

        {/* Overhead Pale Moonlight Cone Framing Pier Head */}
        <VolumetricLightCone
          position={[0, 1.45, -1.1]}
          color="#bae6fd"
          height={2.9}
          topRadius={0.24}
          bottomRadius={1.35}
          opacity={0.07}
        />

        {/* Hero Prop 1: Bolted Iron Fare Drop-Box on Oak Post */}
        <HeroFareBox25Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistFareBox={isTwistFareBox}
        />

        {/* Hero Prop 2: Floating Wooden Ferry Prow (drifts/vanishes into river mist in Scene 6) */}
        <HeroFerryProw25Prop
          position={[-1.08 - clampedVanish * 0.45, -0.14, -2.32 - clampedVanish * 1.4]}
          rockAngle={boatRock}
          opacity={ferryOpacity}
          isColdBlue={isTwistFareBox}
        />

        {/* Permanent Timber Pier Notice Arch (y = 2.18, clearly visible above fare box) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.46, 1.18, 0]} castShadow>
            <boxGeometry args={[0.09, 2.36, 0.09]} />
            <meshStandardMaterial color="#231710" roughness={0.88} />
          </mesh>
          <mesh position={[0.46, 1.18, 0]} castShadow>
            <boxGeometry args={[0.09, 2.36, 0.09]} />
            <meshStandardMaterial color="#231710" roughness={0.88} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={boardFrameGeo} castShadow>
            <meshStandardMaterial color="#0f172a" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : normalSignTex}
              emissive={isTwistSign ? "#ef4444" : "#38bdf8"}
              emissiveMap={isTwistSign ? twistSignTex : normalSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.32}
              roughness={0.78}
            />
          </mesh>
        </group>

        <DriftingFogLayers frame={frame} color="#bae6fd" opacity={0.14 + clampedVanish * 0.07} />
      </group>

      {/* DEDICATED MACRO STAGE: Pier Ledger ("TRAGEDI KAPAL 2011 • UANG PAS = TIKET 1 ARAH") */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#dbeafe" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#7dd3fc" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={ledgerTex}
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
