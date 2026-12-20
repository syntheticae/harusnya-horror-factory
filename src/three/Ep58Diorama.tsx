import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getRadioDial58Texture,
  getRadioNote58Texture,
  getRadioSign58Texture,
  getRadioTag58Texture,
  getSepiaAlley58Texture,
} from "./outdoorTextures";

export type Ep58StageMode = "alley" | "macro_card";

export type Ep58DioramaProps = {
  frame: number;
  stageMode: Ep58StageMode;
  isTwistRadio?: boolean;
  flapOpenProgress?: number;
  tagRelicProgress?: number;
  isTwistSign?: boolean;
  hideOverheadSign?: boolean;
};

/** Multi-part vintage mahogany tube radio on beveled wooden market stand, rear support pole (z=-0.22), amber->crimson glowing dial with animated tuning needle, brass speaker slats, twin rotary knobs, antenna top <= 1.94, and recessed empty rusted battery bay with hinged cover. */
const HeroVintageRadio58Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  frame: number;
  flapOpenProgress?: number;
  isTwistRadio?: boolean;
  isTwistSign?: boolean;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  frame,
  flapOpenProgress = 0,
  isTwistRadio = false,
  isTwistSign = false,
}) => {
  const baseDialTex = useMemo(() => getRadioDial58Texture(false), []);
  const twistDialTex = useMemo(() => getRadioDial58Texture(true), []);
  const punchDialTex = useMemo(() => getRadioDial58Texture("punch"), []);

  const geos = useMemo(() => {
    const plinth = new RoundedBoxGeometry(0.74, 0.16, 0.56, 3, 0.025);
    const tabletop = new RoundedBoxGeometry(0.68, 0.08, 0.48, 3, 0.018);
    const cabinet = new RoundedBoxGeometry(0.56, 0.78, 0.30, 3, 0.028);
    const bezel = new RoundedBoxGeometry(0.50, 0.28, 0.03, 3, 0.012);
    const flap = new RoundedBoxGeometry(0.30, 0.15, 0.022, 2, 0.006);
    return { plinth, tabletop, cabinet, bezel, flap };
  }, []);

  const clampedFlap = Math.max(0, Math.min(1, flapOpenProgress));
  const isRed = isTwistRadio || isTwistSign;
  const accentColor = isRed ? "#dc2626" : "#d97706";
  const dialTex = isTwistSign ? punchDialTex : isTwistRadio ? twistDialTex : baseDialTex;
  const pulse = 0.85 + 0.15 * Math.sin(frame * (isRed ? 0.52 : 0.20));
  const needleX = Math.sin(frame * (isRed ? 0.09 : 0.035)) * 0.16;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Wooden Market Pedestal Base & Table (y = 0..0.85) */}
      <mesh geometry={geos.plinth} position={[0, 0.08, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#211610" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.09, 0.282]}>
        <boxGeometry args={[0.54, 0.032, 0.012]} />
        <meshStandardMaterial
          color={isRed ? "#ef4444" : "#b45309"}
          emissive={accentColor}
          emissiveIntensity={0.32}
          roughness={0.52}
        />
      </mesh>
      {/* Twin Front Table Legs */}
      {[-0.22, 0.22].map((lx, li) => (
        <mesh key={li} position={[lx, 0.46, 0.08]} castShadow receiveShadow>
          <boxGeometry args={[0.055, 0.68, 0.055]} />
          <meshStandardMaterial color="#2d1d14" roughness={0.82} />
        </mesh>
      ))}
      <mesh geometry={geos.tabletop} position={[0, 0.81, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#382317" roughness={0.78} />
      </mesh>

      {/* Rear-mounted Iron Support Pole cleanly behind cabinet (z=-0.22) */}
      <mesh position={[0, 0.86, -0.22]} castShadow receiveShadow>
        <cylinderGeometry args={[0.044, 0.054, 1.44, 12]} />
        <meshStandardMaterial color="#27211d" roughness={0.52} metalness={0.72} />
      </mesh>
      <mesh position={[0, 0.19, -0.22]} castShadow>
        <cylinderGeometry args={[0.11, 0.14, 0.06, 10]} />
        <meshStandardMaterial color="#171310" roughness={0.58} metalness={0.68} />
      </mesh>

      {/* Vintage Mahogany Tube Radio Cabinet (y = 0.85..1.63, antenna top 1.94 <= 1.96) */}
      <group position={[0, 1.24, 0.02]}>
        <mesh geometry={geos.cabinet} position={[0, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#3b2013" roughness={0.62} metalness={0.14} />
        </mesh>
        {/* Top Brass Handle & Trim */}
        <mesh position={[-0.08, 0.415, 0]} castShadow>
          <boxGeometry args={[0.20, 0.024, 0.032]} />
          <meshStandardMaterial color="#b45309" roughness={0.34} metalness={0.82} />
        </mesh>
        {[-0.17, 0.01].map((hx, hi) => (
          <mesh key={hi} position={[hx, 0.398, 0]}>
            <boxGeometry args={[0.026, 0.03, 0.034]} />
            <meshStandardMaterial color="#92400e" roughness={0.36} metalness={0.8} />
          </mesh>
        ))}

        {/* Brass Telescopic Antenna (top y = 1.24 + 0.39 + 0.31 = 1.94) */}
        <mesh position={[0.22, 0.545, -0.06]} castShadow>
          <cylinderGeometry args={[0.008, 0.014, 0.31, 8]} />
          <meshStandardMaterial color="#d97706" roughness={0.28} metalness={0.88} />
        </mesh>
        <mesh position={[0.22, 0.70, -0.06]}>
          <sphereGeometry args={[0.018, 10, 8]} />
          <meshStandardMaterial
            color={isRed ? "#fecaca" : "#fde68a"}
            emissive={accentColor}
            emissiveIntensity={isRed ? 1.15 * pulse : 0.48}
            roughness={0.32}
          />
        </mesh>

        {/* Frequency Dial Bezel & Glowing Glass Window */}
        <mesh geometry={geos.bezel} position={[0, 0.19, 0.142]}>
          <meshStandardMaterial color="#92400e" roughness={0.36} metalness={0.78} />
        </mesh>
        <mesh position={[0, 0.19, 0.159]}>
          <planeGeometry args={[0.44, 0.22]} />
          <meshStandardMaterial
            map={dialTex}
            emissive={accentColor}
            emissiveMap={dialTex}
            emissiveIntensity={isRed ? 0.68 : 0.46}
            roughness={0.78}
          />
        </mesh>
        {/* Moving Tuning Needle (kept strictly in top tick band so dial text stays 100% clear) */}
        <mesh position={[needleX, 0.258, 0.163]}>
          <boxGeometry args={[0.010, 0.044, 0.006]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.85} roughness={0.4} />
        </mesh>

        {/* Brass Speaker Grille Slats & Dark Acoustic Cloth */}
        <mesh position={[0, -0.03, 0.151]}>
          <boxGeometry args={[0.26, 0.12, 0.012]} />
          <meshStandardMaterial color="#140d09" roughness={0.92} />
        </mesh>
        {[-0.068, -0.03, 0.008].map((sy, si) => (
          <mesh key={si} position={[0, sy, 0.16]}>
            <boxGeometry args={[0.24, 0.013, 0.010]} />
            <meshStandardMaterial color="#b45309" roughness={0.34} metalness={0.84} />
          </mesh>
        ))}

        {/* Twin Brass-Ringed Rotary Tuning Knobs */}
        {[-0.19, 0.19].map((kx, ki) => (
          <group key={ki} position={[kx, -0.03, 0.156]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.044, 0.048, 0.024, 16]} />
              <meshStandardMaterial color="#1c120d" roughness={0.46} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.030, 0.016, 16]} />
              <meshStandardMaterial color="#d97706" roughness={0.32} metalness={0.84} />
            </mesh>
          </group>
        ))}

        {/* Front-Lower Recessed Empty Battery Bay (ZERO batteries, 4 rusted spiral springs!) */}
        <group position={[0, -0.24, 0.146]}>
          <mesh position={[0, 0, -0.012]}>
            <boxGeometry args={[0.32, 0.16, 0.05]} />
            <meshStandardMaterial color="#120c08" roughness={0.9} />
          </mesh>
          {/* Brass frame border around empty bay */}
          <mesh position={[0, 0.082, 0.008]}>
            <boxGeometry args={[0.34, 0.016, 0.022]} />
            <meshStandardMaterial color="#92400e" roughness={0.46} metalness={0.72} />
          </mesh>
          <mesh position={[0, -0.082, 0.008]}>
            <boxGeometry args={[0.34, 0.016, 0.022]} />
            <meshStandardMaterial color="#92400e" roughness={0.46} metalness={0.72} />
          </mesh>
          {/* 4 Empty Rusted Battery Contact Springs (proud and warmly lit when flap opens) */}
          {[-0.105, -0.035, 0.035, 0.105].map((bx, bi) => (
            <group key={bi} position={[bx, -0.005, 0.018]}>
              <mesh>
                <torusGeometry args={[0.020, 0.0055, 8, 14]} />
                <meshStandardMaterial color="#c2410c" emissive="#9a3412" emissiveIntensity={0.22 * clampedFlap} roughness={0.45} metalness={0.78} />
              </mesh>
              <mesh position={[0, 0.036, -0.006]}>
                <boxGeometry args={[0.030, 0.014, 0.012]} />
                <meshStandardMaterial color="#d97706" emissive="#b45309" emissiveIntensity={0.18 * clampedFlap} roughness={0.38} metalness={0.82} />
              </mesh>
              <mesh position={[0, -0.038, -0.006]}>
                <boxGeometry args={[0.028, 0.010, 0.010]} />
                <meshStandardMaterial color="#a16207" roughness={0.42} metalness={0.78} />
              </mesh>
            </group>
          ))}
          {clampedFlap > 0.25 && (
            <pointLight position={[0, 0.02, 0.12]} color={isRed ? "#f87171" : "#fbbf24"} intensity={0.62 * clampedFlap} distance={0.9} decay={1.2} />
          )}
          {/* Bottom-Hinged Battery Cover Door swinging DOWN to expose empty bay cleanly to camera */}
          <group position={[0, -0.075, 0.026]} rotation={[clampedFlap * 1.72, 0, 0]}>
            <mesh geometry={geos.flap} position={[0, 0.075, 0]} castShadow>
              <meshStandardMaterial color="#4c2c1b" roughness={0.66} metalness={0.28} />
            </mesh>
            <mesh position={[0, 0.035, 0.014]}>
              <boxGeometry args={[0.09, 0.016, 0.012]} />
              <meshStandardMaterial color="#d97706" roughness={0.35} metalness={0.82} />
            </mesh>
          </group>
        </group>

        <pointLight
          position={[0, 0.08, 0.30]}
          color={accentColor}
          intensity={isRed ? 1.55 : 1.05}
          distance={3.6}
          decay={1.2}
        />
      </group>
    </group>
  );
};

export const Ep58Diorama: React.FC<Ep58DioramaProps> = ({
  frame,
  stageMode,
  isTwistRadio = false,
  flapOpenProgress = 0,
  tagRelicProgress = 0,
  isTwistSign = false,
  hideOverheadSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P4_SEPIA_NOIR;
  const alleyTex = useMemo(() => getSepiaAlley58Texture(4, 6), []);
  const baseSignTex = useMemo(() => getRadioSign58Texture(false), []);
  const twistSignTex = useMemo(() => getRadioSign58Texture(true), []);
  const noteTex = useMemo(() => getRadioNote58Texture(), []);
  const tagTex = useMemo(() => getRadioTag58Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.26, 0.36, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_card";
  const clampedRelic = Math.max(0, Math.min(1, tagRelicProgress));
  const relicOpacity = Math.max(0, Math.min(1, (clampedRelic - 0.08) * 3.0));
  const lampPulse = isTwistRadio ? 0.72 + 0.28 * Math.sin(frame * 0.65) : 0.94 + 0.06 * Math.sin(frame * 0.24);

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity + 0.05} color="#d6b28b" />
      <directionalLight position={[1.9, 4.4, 3.2]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.6, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Sepia Cobblestone Flea Market Alley Floor */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[18, 22]} />
          <meshStandardMaterial map={alleyTex} roughness={0.74} metalness={0.08} />
        </mesh>

        {/* Weathered Timber Market Posts & Dark Shuttered Crossbeams */}
        {[-1.58, -0.78, 0.78, 1.58].map((px, pi) => (
          <mesh key={pi} position={[px, 1.35, -2.80]} castShadow>
            <boxGeometry args={[0.16, 2.70, 0.16]} />
            <meshStandardMaterial color="#2a1e16" roughness={0.86} />
          </mesh>
        ))}
        <mesh position={[0, 2.24, -2.80]}>
          <boxGeometry args={[3.5, 0.12, 0.18]} />
          <meshStandardMaterial color="#231912" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.94, -2.86]}>
          <boxGeometry args={[3.4, 0.06, 0.06]} />
          <meshStandardMaterial color="#36261b" roughness={0.74} metalness={0.28} />
        </mesh>

        {/* Vintage Sepia Amber Alley Lantern outside left edge */}
        <group position={[-1.26, 0, -1.68]}>
          <mesh position={[0, 1.38, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.055, 2.76, 10]} />
            <meshStandardMaterial color="#231c17" roughness={0.72} metalness={0.48} />
          </mesh>
          <mesh position={[0.24, 2.66, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.03, 0.50, 8]} />
            <meshStandardMaterial color="#231c17" roughness={0.72} metalness={0.48} />
          </mesh>
          <mesh position={[0.46, 2.58, 0]}>
            <sphereGeometry args={[0.068, 12, 10]} />
            <meshStandardMaterial
              color={isTwistRadio ? "#fecaca" : "#fde68a"}
              emissive={isTwistRadio ? "#dc2626" : "#d97706"}
              emissiveIntensity={1.0 * lampPulse}
              roughness={0.34}
            />
          </mesh>
          <pointLight
            position={[0.46, 2.38, 0.2]}
            color={isTwistRadio ? "#ef4444" : "#f59e0b"}
            intensity={1.65 * lampPulse}
            distance={6.6}
            decay={1.2}
          />
        </group>

        {/* Overhead Flea Market Alley Sign high at y=2.58 x=0.06 (hidden in radioMacro) */}
        <group visible={!hideOverheadSign} position={[0.06, 2.58, -1.78]}>
          <mesh geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#18100a" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[1.18, 0.30]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#dc2626" : "#d97706"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.62 : 0.46}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Iron sign pole behind radio stand */}
        <mesh visible={!hideOverheadSign} position={[-0.52, 1.29, -1.84]}>
          <cylinderGeometry args={[0.032, 0.038, 2.58, 10]} />
          <meshStandardMaterial color="#27211d" roughness={0.74} metalness={0.52} />
        </mesh>

        {/* Hero Vintage Tube Radio shifted left */}
        <HeroVintageRadio58Prop
          position={[-0.62, 0, -1.22]}
          rotationY={0.14}
          frame={frame}
          flapOpenProgress={flapOpenProgress}
          isTwistRadio={isTwistRadio}
          isTwistSign={isTwistSign}
        />

        {/* Scene 6 Relic: Hanging Crimson Broadcast Tag flush to sign bottom (y=2.40) */}
        {relicOpacity > 0.02 && (
          <group position={[0.06, 1.18, -1.78]}>
            <mesh position={[0, 0.61, 0]}>
              <cylinderGeometry args={[0.009, 0.009, 1.22, 6]} />
              <meshStandardMaterial color="#fca5a5" roughness={0.5} transparent opacity={relicOpacity} />
            </mesh>
            <group rotation={[0, 0.05, Math.sin(frame * 0.09) * 0.07]}>
              <mesh position={[0, -0.08, 0.015]}>
                <boxGeometry args={[0.52, 0.25, 0.022]} />
                <meshStandardMaterial
                  color="#7f1d1d"
                  emissive="#dc2626"
                  emissiveIntensity={0.48}
                  roughness={0.78}
                  transparent
                  opacity={relicOpacity}
                />
              </mesh>
              <mesh position={[0, -0.08, 0.028]}>
                <planeGeometry args={[0.48, 0.21]} />
                <meshStandardMaterial
                  map={tagTex}
                  emissive="#dc2626"
                  emissiveMap={tagTex}
                  emissiveIntensity={0.58}
                  roughness={0.78}
                  transparent
                  opacity={relicOpacity}
                />
              </mesh>
            </group>
          </group>
        )}

        <VolumetricLightCone position={[-0.10, 1.85, -1.1]} color={isTwistSign ? "#f87171" : "#d9a066"} height={3.8} topRadius={0.14} bottomRadius={1.42} opacity={0.055} />
        <DriftingFogLayers frame={frame} color="#c7a786" opacity={0.09 + clampedRelic * 0.05} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#fde68a" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={noteTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#1c140e"
          waxSeal={false}
        />
      </group>
    </>
  );
};
