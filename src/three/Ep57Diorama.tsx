import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getClinicFloor57Texture,
  getClinicSign57Texture,
  getQueueCard57Texture,
  getQueueScreen57Texture,
  getQueueTag57Texture,
} from "./outdoorTextures";

export type Ep57StageMode = "veranda" | "macro_card";

export type Ep57DioramaProps = {
  frame: number;
  stageMode: Ep57StageMode;
  isTwistKiosk?: boolean;
  flapOpenProgress?: number;
  tagRelicProgress?: number;
  isTwistSign?: boolean;
  hideOverheadSign?: boolean;
};

/** Multi-part clinic queue ticket kiosk with tiled concrete plinth, rear-mounted steel stanchion (z=-0.22), clinical-grey beveled housing, dust hood, teal->crimson LED screen, 3 tactile buttons, and hinged thermal ticket flap. */
const HeroQueueKiosk57Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  frame: number;
  flapOpenProgress?: number;
  isTwistKiosk?: boolean;
  isTwistSign?: boolean;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  frame,
  flapOpenProgress = 0,
  isTwistKiosk = false,
  isTwistSign = false,
}) => {
  const baseScreenTex = useMemo(() => getQueueScreen57Texture(false), []);
  const twistScreenTex = useMemo(() => getQueueScreen57Texture(true), []);
  const punchScreenTex = useMemo(() => getQueueScreen57Texture("punch"), []);

  const geos = useMemo(() => {
    const plinth = new RoundedBoxGeometry(0.74, 0.22, 0.60, 3, 0.03);
    const housing = new RoundedBoxGeometry(0.56, 0.88, 0.26, 3, 0.025);
    const hood = new RoundedBoxGeometry(0.62, 0.08, 0.40, 3, 0.02);
    const flap = new RoundedBoxGeometry(0.26, 0.14, 0.022, 2, 0.006);
    return { plinth, housing, hood, flap };
  }, []);

  const clampedFlap = Math.max(0, Math.min(1, flapOpenProgress));
  const flapRotX = -clampedFlap * 1.45;
  const isRed = isTwistKiosk || isTwistSign;
  const accentColor = isRed ? "#dc2626" : "#2dd4bf";
  const screenTex = isTwistSign ? punchScreenTex : isTwistKiosk ? twistScreenTex : baseScreenTex;
  const pulse = 0.85 + 0.15 * Math.sin(frame * (isRed ? 0.50 : 0.18));

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Concrete Plinth with Teal Trim */}
      <mesh geometry={geos.plinth} position={[0, 0.11, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.12, 0.302]}>
        <boxGeometry args={[0.56, 0.04, 0.012]} />
        <meshStandardMaterial color={isRed ? "#ef4444" : "#14b8a6"} emissive={accentColor} emissiveIntensity={0.35} roughness={0.5} />
      </mesh>

      {/* Rear-mounted Steel Stanchion Pole cleanly behind housing (z=-0.22) */}
      <mesh position={[0, 0.96, -0.22]} castShadow receiveShadow>
        <cylinderGeometry args={[0.046, 0.056, 1.56, 12]} />
        <meshStandardMaterial color="#334155" roughness={0.48} metalness={0.72} />
      </mesh>
      <mesh position={[0, 0.24, -0.22]} castShadow>
        <cylinderGeometry args={[0.12, 0.15, 0.06, 10]} />
        <meshStandardMaterial color="#0f172a" roughness={0.54} metalness={0.68} />
      </mesh>

      {/* Kiosk Cabinet (top <= 1.80, well below sign y=2.58) */}
      <group position={[0, 1.24, 0.02]}>
        <mesh geometry={geos.housing} position={[0, 0, -0.06]} castShadow receiveShadow>
          <meshStandardMaterial color="#334155" roughness={0.50} metalness={0.52} />
        </mesh>
        <mesh geometry={geos.hood} position={[0, 0.47, 0.03]} castShadow>
          <meshStandardMaterial color="#1e293b" roughness={0.48} metalness={0.62} />
        </mesh>
        <mesh position={[0, 0.42, 0.15]}>
          <boxGeometry args={[0.48, 0.022, 0.026]} />
          <meshStandardMaterial
            color={isRed ? "#fecaca" : "#ccfbf1"}
            emissive={accentColor}
            emissiveIntensity={1.05 * pulse}
            roughness={0.35}
          />
        </mesh>

        {/* Glowing Queue LED Screen */}
        <mesh position={[0, 0.16, 0.074]}>
          <planeGeometry args={[0.44, 0.28]} />
          <meshStandardMaterial
            map={screenTex}
            emissive={accentColor}
            emissiveMap={screenTex}
            emissiveIntensity={isRed ? 0.66 : 0.46}
            roughness={0.78}
          />
        </mesh>

        {/* 3 Tactile Illuminated Clinic Buttons */}
        {[-0.13, 0.0, 0.13].map((bx, bi) => (
          <group key={bi} position={[bx, -0.10, 0.078]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.042, 0.046, 0.024, 16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.38} metalness={0.78} />
            </mesh>
            <mesh position={[0, 0, 0.014]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.030, 0.030, 0.016, 16]} />
              <meshStandardMaterial
                color={bi === 1 && isRed ? "#fecaca" : "#99f6e4"}
                emissive={bi === 1 && isRed ? "#dc2626" : accentColor}
                emissiveIntensity={(bi === 1 ? 1.15 : 0.55) * pulse}
                roughness={0.34}
              />
            </mesh>
          </group>
        ))}

        {/* Ticket Dispenser Chute with Animated Top-Hinged Flap */}
        <group position={[0, -0.29, 0.074]}>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[0.30, 0.15, 0.04]} />
            <meshStandardMaterial color="#0b1214" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.02, 0.012]} visible={clampedFlap > 0.15}>
            <boxGeometry args={[0.20, 0.08, 0.008]} />
            <meshStandardMaterial
              color="#f0fdfa"
              emissive={isRed ? "#dc2626" : "#2dd4bf"}
              emissiveIntensity={0.48}
              roughness={0.78}
            />
          </mesh>
          <group position={[0, 0.068, 0.022]} rotation={[flapRotX, 0, 0]}>
            <mesh geometry={geos.flap} position={[0, -0.068, 0]} castShadow>
              <meshStandardMaterial color="#64748b" roughness={0.40} metalness={0.74} />
            </mesh>
          </group>
        </group>

        <pointLight
          position={[0, 0.06, 0.28]}
          color={accentColor}
          intensity={isRed ? 1.5 : 1.0}
          distance={3.4}
          decay={1.2}
        />
      </group>
    </group>
  );
};

export const Ep57Diorama: React.FC<Ep57DioramaProps> = ({
  frame,
  stageMode,
  isTwistKiosk = false,
  flapOpenProgress = 0,
  tagRelicProgress = 0,
  isTwistSign = false,
  hideOverheadSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;
  const floorTex = useMemo(() => getClinicFloor57Texture(4, 6), []);
  const baseSignTex = useMemo(() => getClinicSign57Texture(false), []);
  const twistSignTex = useMemo(() => getClinicSign57Texture(true), []);
  const cardTex = useMemo(() => getQueueCard57Texture(), []);
  const tagTex = useMemo(() => getQueueTag57Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.26, 0.36, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_card";
  const clampedRelic = Math.max(0, Math.min(1, tagRelicProgress));
  const relicOpacity = Math.max(0, Math.min(1, (clampedRelic - 0.08) * 3.0));
  const lampPulse = isTwistKiosk ? 0.72 + 0.28 * Math.sin(frame * 0.65) : 0.94 + 0.06 * Math.sin(frame * 0.24);

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity + 0.04} color="#99f6e4" />
      <directionalLight position={[1.9, 4.4, 3.2]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.6, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Tiled Clinic Veranda Floor */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[18, 22]} />
          <meshStandardMaterial map={floorTex} roughness={0.56} metalness={0.14} />
        </mesh>

        {/* Locked Clinic Veranda Pillars & Padlocked Grille Background */}
        {[-1.58, -0.78, 0.78, 1.58].map((px, pi) => (
          <mesh key={pi} position={[px, 1.35, -2.80]} castShadow>
            <boxGeometry args={[0.16, 2.70, 0.16]} />
            <meshStandardMaterial color="#152b29" roughness={0.82} />
          </mesh>
        ))}
        {/* Horizontal shutter bar */}
        <mesh position={[0, 0.92, -2.84]}>
          <boxGeometry args={[3.4, 0.06, 0.06]} />
          <meshStandardMaterial color="#1e3a37" roughness={0.62} metalness={0.55} />
        </mesh>

        {/* Teal Fluorescent Veranda Lamp outside left edge */}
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
              color={isTwistKiosk ? "#fecaca" : "#ccfbf1"}
              emissive={isTwistKiosk ? "#dc2626" : "#2dd4bf"}
              emissiveIntensity={1.0 * lampPulse}
              roughness={0.34}
            />
          </mesh>
          <pointLight
            position={[0.46, 2.38, 0.2]}
            color={isTwistKiosk ? "#ef4444" : "#5eead4"}
            intensity={1.6 * lampPulse}
            distance={6.4}
            decay={1.2}
          />
        </group>

        {/* Overhead Clinic Sign high at y=2.58 x=0.06 (hidden in kioskMacro) */}
        <group visible={!hideOverheadSign} position={[0.06, 2.58, -1.78]}>
          <mesh geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#071917" roughness={0.76} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[1.18, 0.30]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#dc2626" : "#2dd4bf"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.62 : 0.44}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Steel sign pole behind kiosk */}
        <mesh visible={!hideOverheadSign} position={[-0.52, 1.29, -1.84]}>
          <cylinderGeometry args={[0.032, 0.038, 2.58, 10]} />
          <meshStandardMaterial color="#1e293b" roughness={0.72} metalness={0.55} />
        </mesh>

        {/* Hero Clinic Queue Kiosk shifted left */}
        <HeroQueueKiosk57Prop
          position={[-0.62, 0, -1.22]}
          rotationY={0.14}
          frame={frame}
          flapOpenProgress={flapOpenProgress}
          isTwistKiosk={isTwistKiosk}
          isTwistSign={isTwistSign}
        />

        {/* Scene 6 Relic: Hanging Crimson Queue Ticket Tag flush to sign bottom (y=2.40) */}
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

        <VolumetricLightCone position={[-0.10, 1.85, -1.1]} color="#5eead4" height={3.8} topRadius={0.14} bottomRadius={1.42} opacity={0.055} />
        <DriftingFogLayers frame={frame} color="#99f6e4" opacity={0.09 + clampedRelic * 0.05} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#ccfbf1" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={cardTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#081c19"
          waxSeal={false}
        />
      </group>
    </>
  );
};
