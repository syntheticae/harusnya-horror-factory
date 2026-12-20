import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import { DriftingFogLayers, OUTDOOR_PALETTES, RainParticles } from "./OutdoorAtmosphere";
import {
  getFireWarning21Texture,
  getFuelReceipt21Texture,
  getPumpDisplay21Texture,
  getSpbuFascia21Texture,
  getWetAsphaltTexture,
} from "./outdoorTextures";

export type Ep21StageMode = "forecourt" | "macro_receipt";

export type Ep21DioramaProps = {
  frame: number;
  stageMode: Ep21StageMode;
  isPumpTwist?: boolean;
  ruinDissolveProgress?: number;
  canopyLightIntensity?: number;
};

/** Multi-part retro SPBU fuel pump grounded on concrete island curb with backlit LCD and hose. */
const HeroFuelPumpProp: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwist?: boolean;
  scorchMix?: number;
}> = ({ position = [0, 0, 0], rotationY = 0, isTwist = false, scorchMix = 0 }) => {
  const normalLcd = useMemo(() => getPumpDisplay21Texture(false), []);
  const twistLcd = useMemo(() => getPumpDisplay21Texture(true), []);

  const geos = useMemo(() => {
    const curbGeo = new RoundedBoxGeometry(0.92, 0.14, 0.62, 3, 0.03);
    const bodyGeo = new RoundedBoxGeometry(0.48, 1.38, 0.36, 3, 0.02);
    const crownGeo = new RoundedBoxGeometry(0.54, 0.16, 0.42, 3, 0.02);
    return { curbGeo, bodyGeo, crownGeo };
  }, []);

  const clampedScorch = Math.max(0, Math.min(1, scorchMix));
  const bodyColor = clampedScorch > 0.5 ? "#3b1714" : "#991b1b";

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Raised Concrete Pump Island Curb */}
      <mesh geometry={geos.curbGeo} position={[0, 0.07, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#333842" roughness={0.88} />
      </mesh>

      {/* Left & Right Yellow-Black Steel Crash Bollards */}
      {[-0.36, 0.36].map((bx, idx) => (
        <group key={idx} position={[bx, 0.14, 0.18]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.046, 0.48, 12]} />
            <meshStandardMaterial color={clampedScorch > 0.5 ? "#57534e" : "#eab308"} roughness={0.55} metalness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Main Retro Fuel Dispenser Cabinet */}
      <mesh geometry={geos.bodyGeo} position={[0, 0.83, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={bodyColor} roughness={0.52 + clampedScorch * 0.35} metalness={0.28} />
      </mesh>
      {/* Top Pump Canopy Cap */}
      <mesh geometry={geos.crownGeo} position={[0, 1.56, 0]} castShadow>
        <meshStandardMaterial color="#1f2937" roughness={0.48} metalness={0.62} />
      </mesh>

      {/* Recessed Dark Metallic LCD Display Bezel + Glowing Price/Date Panel */}
      <mesh position={[0, 1.18, 0.175]} castShadow>
        <boxGeometry args={[0.38, 0.24, 0.026]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.75} />
      </mesh>
      <mesh position={[0, 1.18, 0.19]}>
        <planeGeometry args={[0.34, 0.19]} />
        <meshStandardMaterial
          map={isTwist ? twistLcd : normalLcd}
          emissive="#ffffff"
          emissiveMap={isTwist ? twistLcd : normalLcd}
          emissiveIntensity={(isTwist ? 0.62 : 0.44) * (1 - clampedScorch * 0.45)}
          roughness={0.78}
        />
      </mesh>

      {/* Lower Stainless Hose Cradle & Rubber Hose Loop + Nozzle on Right Side */}
      <mesh position={[0.26, 0.96, 0.04]} castShadow>
        <boxGeometry args={[0.06, 0.18, 0.12]} />
        <meshStandardMaterial color="#64748b" roughness={0.36} metalness={0.82} />
      </mesh>
      <mesh position={[0.30, 0.72, 0.08]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.22, 0.018, 10, 22, Math.PI * 1.15]} />
        <meshStandardMaterial color="#18181b" roughness={0.82} />
      </mesh>
      {/* Chrome Nozzle Spout */}
      <mesh position={[0.29, 1.04, 0.12]} rotation={[0.45, 0, -0.22]} castShadow>
        <cylinderGeometry args={[0.014, 0.018, 0.16, 10]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.28} metalness={0.88} />
      </mesh>
    </group>
  );
};

export const Ep21Diorama: React.FC<Ep21DioramaProps> = ({
  frame,
  stageMode,
  isPumpTwist = false,
  ruinDissolveProgress = 0,
  canopyLightIntensity = 2.5,
}) => {
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;
  const asphaltTex = useMemo(() => getWetAsphaltTexture(2, 6), []);
  const fasciaTex = useMemo(() => getSpbuFascia21Texture(), []);
  const fireWarnTex = useMemo(() => getFireWarning21Texture(), []);
  const receiptTex = useMemo(() => getFuelReceipt21Texture(), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedDissolve = Math.max(0, Math.min(1, ruinDissolveProgress));
  const canopyOpacity = Math.max(0, 1 - clampedDissolve);
  const showCanopy = canopyOpacity > 0.02;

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

      {/* OUTDOOR RAINY NIGHT GAS STATION FORECOURT */}
      <group visible={!isMacro}>
        {/* Wet Rainy Forecourt Pavement */}
        <mesh position={[0, 0, 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.22} metalness={0.18} />
        </mesh>

        {/* Streetlamp on Left Forecourt Margin */}
        <StreetLampProp
          position={[-1.22, 0, 0.4]}
          rotationY={-0.36}
          lightColor="#f59e0b"
          beamOpacity={0.095}
          lightIntensity={canopyLightIntensity}
          castShadow={true}
        />

        {/* Permanent Centerpiece Fuel Dispenser on Island (offset left for clean OTS tunnel) */}
        <HeroFuelPumpProp
          position={[-0.24, 0, -1.24]}
          rotationY={0.08}
          isTwist={isPumpTwist}
          scorchMix={clampedDissolve}
        />

        {/* Weathered Rusted Barricade Sign Revealed High Above Pump Top in Scene 6 (z = -1.96, y = 2.04) */}
        <group position={[-0.14, 0, -1.96]} rotation={[0, 0.02, 0]} visible={clampedDissolve > 0.02}>
          <mesh position={[-0.38, 1.12, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.048, 2.24, 10]} />
            <meshStandardMaterial color="#33261f" roughness={0.86} metalness={0.4} transparent={clampedDissolve < 0.98} opacity={clampedDissolve} />
          </mesh>
          <mesh position={[0.38, 1.12, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.048, 2.24, 10]} />
            <meshStandardMaterial color="#33261f" roughness={0.86} metalness={0.4} transparent={clampedDissolve < 0.98} opacity={clampedDissolve} />
          </mesh>
          <mesh position={[0, 2.04, 0.03]} castShadow>
            <boxGeometry args={[1.08, 0.38, 0.05]} />
            <meshStandardMaterial color="#1f1612" roughness={0.9} transparent={clampedDissolve < 0.98} opacity={clampedDissolve} />
          </mesh>
          <mesh position={[0, 2.04, 0.058]}>
            <planeGeometry args={[1.02, 0.33]} />
            <meshStandardMaterial
              map={fireWarnTex}
              emissive="#ef4444"
              emissiveMap={fireWarnTex}
              emissiveIntensity={0.42 * clampedDissolve}
              roughness={0.84}
              transparent={clampedDissolve < 0.98}
              opacity={clampedDissolve}
            />
          </mesh>
        </group>

        {/* Overhead Mirage SPBU Canopy, Steel Pillars & Illuminated Fascia (fades in Scene 6) */}
        {showCanopy && (
          <group>
            {/* Twin Wide-Set Canopy Steel Pillars (x = +-1.28 leaving corridor wide open) */}
            {[-1.28, 1.28].map((px, idx) => (
              <mesh key={idx} position={[px, 1.35, -1.36]} castShadow>
                <boxGeometry args={[0.18, 2.7, 0.18]} />
                <meshStandardMaterial
                  color="#991b1b"
                  roughness={0.55}
                  transparent={canopyOpacity < 0.99}
                  opacity={canopyOpacity}
                />
              </mesh>
            ))}

            {/* Canopy Overhead Deck */}
            <mesh position={[0, 2.66, -1.32]} castShadow>
              <boxGeometry args={[3.1, 0.24, 1.65]} />
              <meshStandardMaterial
                color="#7f1d1d"
                roughness={0.62}
                transparent={canopyOpacity < 0.99}
                opacity={canopyOpacity}
              />
            </mesh>

            {/* Front Price & Station Fascia Board (y = 2.18, cleanly below top: 262px hook pill) */}
            <mesh position={[0, 2.18, -0.58]}>
              <planeGeometry args={[1.48, 0.44]} />
              <meshStandardMaterial
                map={fasciaTex}
                emissive="#fbbf24"
                emissiveMap={fasciaTex}
                emissiveIntensity={0.34 * canopyOpacity}
                roughness={0.78}
                transparent={canopyOpacity < 0.99}
                opacity={canopyOpacity}
              />
            </mesh>

            {/* Under-Canopy Forecourt Sodium Downlight */}
            {canopyLightIntensity > 0 && (
              <pointLight
                position={[0, 2.42, -1.05]}
                color="#fbbf24"
                intensity={canopyLightIntensity * canopyOpacity}
                distance={6.8}
                decay={1.2}
                castShadow
                shadow-mapSize={[512, 512]}
              />
            )}
          </group>
        )}

        {/* Distant Forest Road Tree Silhouettes */}
        {[
          [-2.0, -2.5, 1.25],
          [2.05, -2.4, 1.3],
          [-1.3, -4.5, 1.5],
          [1.35, -4.3, 1.48],
        ].map(([tx, tz, sc], idx) => (
          <group key={idx} position={[tx, 0, tz]} scale={sc}>
            <mesh position={[0, 1.1, 0]}>
              <cylinderGeometry args={[0.1, 0.14, 2.2, 10]} />
              <meshStandardMaterial color="#120d0a" roughness={0.95} />
            </mesh>
            <mesh position={[0, 2.25, 0]}>
              <coneGeometry args={[0.72, 1.8, 9]} />
              <meshStandardMaterial color="#0b1410" roughness={0.94} />
            </mesh>
          </group>
        ))}

        <RainParticles frame={frame} count={36} areaWidth={2.8} areaDepth={4.2} color="#bae6fd" opacity={0.3} />
        <DriftingFogLayers frame={frame} color="#fbbf24" opacity={0.11 + clampedDissolve * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Charred Thermal Receipt ("14 MEI 2008 • TIDAK PERNAH KELUAR") */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#fde68a" intensity={2.25} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#60a5fa" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={receiptTex}
          position={[0, 1.04, 0]}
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
