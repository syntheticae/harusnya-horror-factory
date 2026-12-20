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
  getAmpMeter55Texture,
  getBroadcastLog55Texture,
  getMicTag55Texture,
  getMoonRoad55Texture,
  getToaSign55Texture,
} from "./outdoorTextures";

export type Ep55StageMode = "village" | "macro_log";

export type Ep55DioramaProps = {
  frame: number;
  stageMode: Ep55StageMode;
  isTwistTower?: boolean;
  doorOpenProgress?: number;
  micRelicProgress?: number;
  isTwistSign?: boolean;
  hideOverheadSign?: boolean;
};

/** Multi-part Indonesian village loudspeaker tower (Toa Desa) with concrete plinth, dual flared horns, hollow steel amplifier cabinet, VU meter LCD, knobs, toggle switch, and severed bottom cables. */
const HeroSpeakerTower55Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  frame: number;
  doorOpenProgress?: number;
  isTwistTower?: boolean;
  isTwistSign?: boolean;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  frame,
  doorOpenProgress = 0,
  isTwistTower = false,
  isTwistSign = false,
}) => {
  const baseMeterTex = useMemo(() => getAmpMeter55Texture(false), []);
  const twistMeterTex = useMemo(() => getAmpMeter55Texture(true), []);
  const punchMeterTex = useMemo(() => getAmpMeter55Texture("punch"), []);

  const geos = useMemo(() => {
    const plinth = new RoundedBoxGeometry(0.68, 0.24, 0.60, 3, 0.03);
    const doorGeo = new RoundedBoxGeometry(0.46, 0.56, 0.035, 3, 0.01);
    const hood = new RoundedBoxGeometry(0.58, 0.06, 0.44, 3, 0.015);
    return { plinth, doorGeo, hood };
  }, []);

  const clampedOpen = Math.max(0, Math.min(1, doorOpenProgress));
  // Hinged at left edge x=-0.23, swing outward toward camera (-Z/left) cleanly revealing interior
  const doorAngle = -clampedOpen * 2.12;
  const isRed = isTwistTower || isTwistSign;
  const accentColor = isRed ? "#dc2626" : "#7dd3fc";
  const meterTex = isTwistSign ? punchMeterTex : isTwistTower ? twistMeterTex : baseMeterTex;
  const pulse = 0.85 + 0.15 * Math.sin(frame * (isRed ? 0.45 : 0.16));

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Concrete Plinth */}
      <mesh geometry={geos.plinth} position={[0, 0.12, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>
      {/* Plinth steel base collar */}
      <mesh position={[0, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.18, 0.06, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.68} />
      </mesh>

      {/* Main Galvanized Pole placed cleanly BEHIND the hollow amp cabinet backplate */}
      <mesh position={[0, 1.18, -0.23]} castShadow receiveShadow>
        <cylinderGeometry args={[0.046, 0.058, 1.88, 12]} />
        <meshStandardMaterial color="#475569" roughness={0.52} metalness={0.72} />
      </mesh>

      {/* Top Crossbar + Dual Flared Megaphone Toa Horns (clear below overhead sign) */}
      <mesh position={[0, 1.94, -0.18]} castShadow>
        <boxGeometry args={[0.76, 0.055, 0.065]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.74} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group
          key={`horn_${side}`}
          position={[side * 0.27, 1.98, -0.10]}
          rotation={[0.16, side * 0.24, 0]}
        >
          {/* Bracket clamp */}
          <mesh position={[0, -0.08, -0.04]} castShadow>
            <boxGeometry args={[0.06, 0.14, 0.06]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.72} />
          </mesh>
          {/* Rear driver cylinder */}
          <mesh position={[0, 0.02, -0.10]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.072, 0.085, 0.14, 14]} />
            <meshStandardMaterial color="#1e293b" roughness={0.48} metalness={0.68} />
          </mesh>
          {/* Flared horn cone opening toward +Z */}
          <mesh position={[0, 0.02, 0.08]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <coneGeometry args={[0.165, 0.26, 18, 1, true]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.38} metalness={0.62} side={2} />
          </mesh>
          {/* Acoustic center dome */}
          <mesh position={[0, 0.02, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.042, 0.058, 0.08, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.74} />
          </mesh>
          {/* Pulsing rim ring inside horn mouth */}
          <mesh position={[0, 0.02, 0.205]}>
            <torusGeometry args={[0.155, 0.011, 8, 22]} />
            <meshStandardMaterial
              color={isRed ? "#fecaca" : "#e0f2fe"}
              emissive={accentColor}
              emissiveIntensity={(isRed ? 1.15 : 0.62) * pulse}
              roughness={0.38}
            />
          </mesh>
        </group>
      ))}

      {/* 5-Panel Hollow Metal Amplifier Cabinet (front face open to +Z, hinged door seals it) */}
      <group position={[0, 1.06, 0.04]}>
        {/* Rain hood */}
        <mesh geometry={geos.hood} position={[0, 0.34, 0.04]} castShadow>
          <meshStandardMaterial color="#334155" roughness={0.48} metalness={0.7} />
        </mesh>
        {/* Back panel */}
        <mesh position={[0, 0, -0.14]} castShadow receiveShadow>
          <boxGeometry args={[0.50, 0.62, 0.036]} />
          <meshStandardMaterial color="#1e293b" roughness={0.58} metalness={0.62} />
        </mesh>
        {/* Left & Right walls */}
        <mesh position={[-0.232, 0, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.036, 0.62, 0.34]} />
          <meshStandardMaterial color="#273449" roughness={0.56} metalness={0.64} />
        </mesh>
        <mesh position={[0.232, 0, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.036, 0.62, 0.34]} />
          <meshStandardMaterial color="#273449" roughness={0.56} metalness={0.64} />
        </mesh>
        {/* Top & Bottom walls */}
        <mesh position={[0, 0.292, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.50, 0.036, 0.34]} />
          <meshStandardMaterial color="#273449" roughness={0.56} metalness={0.64} />
        </mesh>
        <mesh position={[0, -0.292, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.50, 0.036, 0.34]} />
          <meshStandardMaterial color="#273449" roughness={0.56} metalness={0.64} />
        </mesh>

        {/* Interior Dark Chassis Backing + Glowing VU Meter LCD */}
        <mesh position={[0, 0.09, -0.02]}>
          <boxGeometry args={[0.42, 0.25, 0.08]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.09, 0.024]}>
          <planeGeometry args={[0.38, 0.22]} />
          <meshStandardMaterial
            map={meterTex}
            emissive={accentColor}
            emissiveMap={meterTex}
            emissiveIntensity={isRed ? 0.68 : 0.48}
            roughness={0.78}
          />
        </mesh>

        {/* 3 Brushed-Metal Rotary Knobs + Red Toggle Switch */}
        {[-0.12, 0.0, 0.12].map((kx, ki) => (
          <mesh key={ki} position={[kx, -0.14, 0.02]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.030, 0.034, 0.04, 14]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.32} metalness={0.82} />
          </mesh>
        ))}
        {/* Toggle switch plate & lever (pointing DOWN = OFF) */}
        <mesh position={[0.16, -0.22, -0.01]}>
          <boxGeometry args={[0.06, 0.08, 0.02]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.65} />
        </mesh>
        <mesh position={[0.16, -0.23, 0.025]} rotation={[0.55, 0, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.055, 8]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} metalness={0.3} />
        </mesh>

        {/* Interior Cabinet Light */}
        <pointLight
          position={[0, 0.06, 0.16]}
          color={accentColor}
          intensity={clampedOpen > 0.05 ? (isRed ? 1.65 : 1.05) : 0.35}
          distance={3.0}
          decay={1.2}
        />

        {/* Animated Hinged Steel Door (left-hinged) */}
        <group position={[-0.232, 0, 0.185]} rotation={[0, doorAngle, 0]}>
          <mesh geometry={geos.doorGeo} position={[0.232, 0, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#334155" roughness={0.48} metalness={0.68} />
          </mesh>
          {/* Steel door latch handle */}
          <mesh position={[0.41, 0, 0.026]}>
            <boxGeometry args={[0.025, 0.11, 0.024]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.32} metalness={0.82} />
          </mesh>
          {/* Small warning LED dot on closed door */}
          <mesh position={[0.232, 0.18, 0.022]}>
            <sphereGeometry args={[0.014, 10, 8]} />
            <meshStandardMaterial
              color={isRed ? "#fecaca" : "#bae6fd"}
              emissive={accentColor}
              emissiveIntensity={1.1 * pulse}
              roughness={0.3}
            />
          </mesh>
        </group>

        {/* 2 Severed Rusted Cables hanging physically from bottom cable glands (no floating gaps) */}
        {[-0.10, 0.10].map((cx, ci) => (
          <group key={`cable_${ci}`} position={[cx, -0.305, 0.06]}>
            {/* Metal gland collar flush with bottom plate */}
            <mesh position={[0, -0.01, 0]}>
              <cylinderGeometry args={[0.022, 0.026, 0.04, 10]} />
              <meshStandardMaterial color="#64748b" roughness={0.42} metalness={0.78} />
            </mesh>
            {/* Upper intact drop segment */}
            <mesh position={[0, -0.14, 0.02]} rotation={[0.14, 0, ci === 0 ? -0.12 : 0.14]} castShadow>
              <cylinderGeometry args={[0.012, 0.012, 0.24, 8]} />
              <meshStandardMaterial color="#111827" roughness={0.86} />
            </mesh>
            {/* Frayed exposed copper tip at bottom end */}
            <mesh position={[ci === 0 ? -0.014 : 0.016, -0.26, 0.036]}>
              <cylinderGeometry args={[0.014, 0.006, 0.03, 6]} />
              <meshStandardMaterial color="#b45309" roughness={0.44} metalness={0.8} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

export const Ep55Diorama: React.FC<Ep55DioramaProps> = ({
  frame,
  stageMode,
  isTwistTower = false,
  doorOpenProgress = 0,
  micRelicProgress = 0,
  isTwistSign = false,
  hideOverheadSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;
  const roadTex = useMemo(() => getMoonRoad55Texture(3, 6), []);
  const baseSignTex = useMemo(() => getToaSign55Texture(false), []);
  const twistSignTex = useMemo(() => getToaSign55Texture(true), []);
  const logTex = useMemo(() => getBroadcastLog55Texture(), []);
  const micTagTex = useMemo(() => getMicTag55Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.26, 0.36, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_log";
  const clampedRelic = Math.max(0, Math.min(1, micRelicProgress));
  const relicOpacity = Math.max(0, Math.min(1, (clampedRelic - 0.08) * 3.0));
  const lampPulse = isTwistTower ? 0.78 + 0.22 * Math.sin(frame * 0.65) : 0.94 + 0.06 * Math.sin(frame * 0.24);

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity + 0.04} color="#cbd5e1" />
      <directionalLight position={[1.9, 4.4, 3.2]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.6, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Moonlit village road */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[18, 22]} />
          <meshStandardMaterial map={roadTex} roughness={0.68} metalness={0.14} />
        </mesh>

        {/* Full Moon glowing high above village silhouettes */}
        <MoonBackdrop position={[0.45, 4.85, -10.5]} moonRadius={1.25} color="#dbeafe" />

        {/* Low Village Bamboo/Brick Fence Silhouettes in Background */}
        {[-1.9, -1.2, -0.5, 0.5, 1.2, 1.9].map((fx, fi) => (
          <mesh key={fi} position={[fx, 0.42, -2.75]} castShadow>
            <boxGeometry args={[0.14, 0.84, 0.14]} />
            <meshStandardMaterial color="#1e293b" roughness={0.86} />
          </mesh>
        ))}
        <mesh position={[0, 0.56, -2.78]}>
          <boxGeometry args={[4.4, 0.08, 0.06]} />
          <meshStandardMaterial color="#162133" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.26, -2.78]}>
          <boxGeometry args={[4.4, 0.08, 0.06]} />
          <meshStandardMaterial color="#162133" roughness={0.88} />
        </mesh>

        {/* Cold Street Lamp cleanly outside left edge */}
        <group position={[-1.26, 0, -1.68]}>
          <mesh position={[0, 1.38, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.055, 2.76, 10]} />
            <meshStandardMaterial color="#1e293b" roughness={0.68} metalness={0.5} />
          </mesh>
          <mesh position={[0.24, 2.66, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.03, 0.50, 8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.68} metalness={0.5} />
          </mesh>
          <mesh position={[0.46, 2.58, 0]}>
            <sphereGeometry args={[0.068, 12, 10]} />
            <meshStandardMaterial
              color={isTwistTower ? "#fecaca" : "#e0f2fe"}
              emissive={isTwistTower ? "#dc2626" : "#7dd3fc"}
              emissiveIntensity={1.0 * lampPulse}
              roughness={0.34}
            />
          </mesh>
          <pointLight
            position={[0.46, 2.38, 0.2]}
            color={isTwistTower ? "#ef4444" : "#b8d4ff"}
            intensity={1.55 * lampPulse}
            distance={6.4}
            decay={1.2}
          />
        </group>

        {/* Overhead Village Nameplate Sign (hidden during tight ampMacro so BrandLogo stays unobstructed) */}
        <group visible={!hideOverheadSign} position={[0.06, 2.58, -1.78]}>
          <mesh geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#0f172a" roughness={0.76} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[1.18, 0.30]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#dc2626" : "#7dd3fc"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.62 : 0.44}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Steel sign pole behind tower */}
        <mesh visible={!hideOverheadSign} position={[-0.52, 1.29, -1.84]}>
          <cylinderGeometry args={[0.032, 0.038, 2.58, 10]} />
          <meshStandardMaterial color="#1e293b" roughness={0.72} metalness={0.55} />
        </mesh>

        {/* Hero Village Speaker Tower (shifted left so sign & Manto stay crystal clear) */}
        <HeroSpeakerTower55Prop
          position={[-0.62, 0, -1.22]}
          rotationY={0.14}
          frame={frame}
          doorOpenProgress={doorOpenProgress}
          isTwistTower={isTwistTower}
          isTwistSign={isTwistSign}
        />

        {/* Scene 6 Relic: Vintage Crimson Microphone + Tag suspended flush from bottom edge of sign (y=2.40) */}
        {relicOpacity > 0.02 && (
          <group position={[0.06, 1.18, -1.78]}>
            {/* Vertical cord: top y = 1.18 + 0.61 + 0.61 = 2.40 == sign bottom (2.58 - 0.18) */}
            <mesh position={[0, 0.61, 0]}>
              <cylinderGeometry args={[0.009, 0.009, 1.22, 6]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.5} transparent opacity={relicOpacity} />
            </mesh>
            {/* Swinging vintage microphone head & crimson tag */}
            <group rotation={[0, 0.04, Math.sin(frame * 0.09) * 0.07]}>
              {/* Mic handle + grille */}
              <mesh position={[0, 0.02, 0.02]}>
                <cylinderGeometry args={[0.026, 0.020, 0.16, 12]} />
                <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.76} transparent opacity={relicOpacity} />
              </mesh>
              <mesh position={[0, -0.07, 0.02]}>
                <sphereGeometry args={[0.048, 14, 12]} />
                <meshStandardMaterial
                  color="#7f1d1d"
                  emissive="#ef4444"
                  emissiveIntensity={0.85}
                  roughness={0.45}
                  transparent
                  opacity={relicOpacity}
                />
              </mesh>
              {/* Crimson Plaque suspended directly beneath mic */}
              <mesh position={[0, -0.22, 0.015]}>
                <boxGeometry args={[0.50, 0.22, 0.022]} />
                <meshStandardMaterial
                  color="#7f1d1d"
                  emissive="#dc2626"
                  emissiveIntensity={0.48}
                  roughness={0.78}
                  transparent
                  opacity={relicOpacity}
                />
              </mesh>
              <mesh position={[0, -0.22, 0.028]}>
                <planeGeometry args={[0.46, 0.18]} />
                <meshStandardMaterial
                  map={micTagTex}
                  emissive="#dc2626"
                  emissiveMap={micTagTex}
                  emissiveIntensity={0.58}
                  roughness={0.78}
                  transparent
                  opacity={relicOpacity}
                />
              </mesh>
            </group>
          </group>
        )}

        <VolumetricLightCone position={[-0.10, 1.85, -1.1]} color="#7dd3fc" height={3.8} topRadius={0.14} bottomRadius={1.42} opacity={0.052} />
        <DriftingFogLayers frame={frame} color="#93c5fd" opacity={0.10 + clampedRelic * 0.06} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#e0f2fe" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={logTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#0f172a"
          waxSeal={false}
        />
      </group>
    </>
  );
};
