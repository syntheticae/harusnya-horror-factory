import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  RainParticles,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getAmberRainLane56Texture,
  getIntercomScreen56Texture,
  getLaneSign56Texture,
  getOrderReceipt56Texture,
  getThermalStrip56Texture,
} from "./outdoorTextures";

export type Ep56StageMode = "lane" | "macro_receipt";

export type Ep56DioramaProps = {
  frame: number;
  stageMode: Ep56StageMode;
  isTwistPost?: boolean;
  flapOpenProgress?: number;
  receiptRelicProgress?: number;
  isTwistSign?: boolean;
  hideOverheadSign?: boolean;
};

/** Multi-part 24-hour drive-thru intercom post with striped curb pedestal, rear-mounted steel stanchion (clear of front cavity), beveled rain hood, glowing order LCD, slatted speaker grille, call button, and hinged receipt chute flap. */
const HeroDriveThruPost56Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  frame: number;
  flapOpenProgress?: number;
  isTwistPost?: boolean;
  isTwistSign?: boolean;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  frame,
  flapOpenProgress = 0,
  isTwistPost = false,
  isTwistSign = false,
}) => {
  const baseScreenTex = useMemo(() => getIntercomScreen56Texture(false), []);
  const twistScreenTex = useMemo(() => getIntercomScreen56Texture(true), []);
  const punchScreenTex = useMemo(() => getIntercomScreen56Texture("punch"), []);

  const geos = useMemo(() => {
    const curb = new RoundedBoxGeometry(0.76, 0.22, 0.62, 3, 0.035);
    const housing = new RoundedBoxGeometry(0.56, 0.88, 0.26, 3, 0.025);
    const hood = new RoundedBoxGeometry(0.64, 0.09, 0.42, 3, 0.02);
    const flap = new RoundedBoxGeometry(0.24, 0.14, 0.022, 2, 0.006);
    return { curb, housing, hood, flap };
  }, []);

  const clampedFlap = Math.max(0, Math.min(1, flapOpenProgress));
  // Hinged at top edge of chute, lifts outward toward +Z cleanly exposing receipt slot
  const flapRotX = -clampedFlap * 1.45;
  const isRed = isTwistPost || isTwistSign;
  const accentColor = isRed ? "#dc2626" : "#f59e0b";
  const screenTex = isTwistSign ? punchScreenTex : isTwistPost ? twistScreenTex : baseScreenTex;
  const pulse = 0.84 + 0.16 * Math.sin(frame * (isRed ? 0.50 : 0.18));

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Concrete Curb Pedestal with Amber Reflective Stripes */}
      <mesh geometry={geos.curb} position={[0, 0.11, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#27272a" roughness={0.88} />
      </mesh>
      {[-0.22, 0.0, 0.22].map((sx, si) => (
        <mesh key={si} position={[sx, 0.12, 0.312]}>
          <boxGeometry args={[0.12, 0.08, 0.012]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={0.28}
            roughness={0.52}
          />
        </mesh>
      ))}

      {/* Steel Stanchion Pole cleanly BEHIND housing (z=-0.22) so front screen/chute stay spotless */}
      <mesh position={[0, 0.96, -0.22]} castShadow receiveShadow>
        <cylinderGeometry args={[0.048, 0.056, 1.56, 12]} />
        <meshStandardMaterial color="#3f3f46" roughness={0.48} metalness={0.72} />
      </mesh>
      <mesh position={[0, 0.24, -0.22]} castShadow>
        <cylinderGeometry args={[0.12, 0.15, 0.06, 10]} />
        <meshStandardMaterial color="#18181b" roughness={0.54} metalness={0.68} />
      </mesh>

      {/* Main Intercom Body + Beveled Rain Hood (top edge at y <= 1.82, well below gantry sign y=2.58) */}
      <group position={[0, 1.24, 0.02]}>
        <mesh geometry={geos.housing} position={[0, 0, -0.06]} castShadow receiveShadow>
          <meshStandardMaterial color="#1c1917" roughness={0.54} metalness={0.62} />
        </mesh>
        <mesh geometry={geos.hood} position={[0, 0.48, 0.04]} castShadow>
          <meshStandardMaterial color="#292524" roughness={0.48} metalness={0.68} />
        </mesh>
        {/* Amber/Crimson under-hood status strip */}
        <mesh position={[0, 0.425, 0.16]}>
          <boxGeometry args={[0.48, 0.022, 0.028]} />
          <meshStandardMaterial
            color={isRed ? "#fecaca" : "#fef3c7"}
            emissive={accentColor}
            emissiveIntensity={1.05 * pulse}
            roughness={0.35}
          />
        </mesh>

        {/* Glowing Digital Order LCD Screen */}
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

        {/* Brushed-Steel Slatted Speaker Grille */}
        <mesh position={[-0.08, -0.10, 0.072]}>
          <boxGeometry args={[0.24, 0.14, 0.016]} />
          <meshStandardMaterial color="#09090b" roughness={0.76} />
        </mesh>
        {[-0.14, -0.115, -0.09, -0.065].map((gy, gi) => (
          <mesh key={gi} position={[-0.08, gy, 0.083]}>
            <boxGeometry args={[0.22, 0.011, 0.008]} />
            <meshStandardMaterial color="#71717a" roughness={0.34} metalness={0.82} />
          </mesh>
        ))}

        {/* Illuminated Circular Call Button */}
        <mesh position={[0.14, -0.10, 0.080]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.044, 0.048, 0.026, 16]} />
          <meshStandardMaterial color="#3f3f46" roughness={0.38} metalness={0.78} />
        </mesh>
        <mesh position={[0.14, -0.10, 0.094]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.016, 16]} />
          <meshStandardMaterial
            color={isRed ? "#fecaca" : "#fde68a"}
            emissive={accentColor}
            emissiveIntensity={1.15 * pulse}
            roughness={0.32}
          />
        </mesh>

        {/* Receipt Dispenser Chute with Animated Hinged Rain Flap */}
        <group position={[0, -0.29, 0.074]}>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[0.28, 0.15, 0.04]} />
            <meshStandardMaterial color="#09090b" roughness={0.8} />
          </mesh>
          {/* Red glowing receipt edge peeking out when flap opens */}
          <mesh position={[0, -0.02, 0.012]} visible={clampedFlap > 0.15}>
            <boxGeometry args={[0.20, 0.08, 0.008]} />
            <meshStandardMaterial
              color="#fee2e2"
              emissive={isRed ? "#dc2626" : "#f59e0b"}
              emissiveIntensity={0.48}
              roughness={0.78}
            />
          </mesh>
          {/* Top-hinged rain flap */}
          <group position={[0, 0.068, 0.022]} rotation={[flapRotX, 0, 0]}>
            <mesh geometry={geos.flap} position={[0, -0.068, 0]} castShadow>
              <meshStandardMaterial color="#52525b" roughness={0.42} metalness={0.74} />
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

export const Ep56Diorama: React.FC<Ep56DioramaProps> = ({
  frame,
  stageMode,
  isTwistPost = false,
  flapOpenProgress = 0,
  receiptRelicProgress = 0,
  isTwistSign = false,
  hideOverheadSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;
  const laneTex = useMemo(() => getAmberRainLane56Texture(3, 6), []);
  const baseSignTex = useMemo(() => getLaneSign56Texture(false), []);
  const twistSignTex = useMemo(() => getLaneSign56Texture(true), []);
  const receiptTex = useMemo(() => getOrderReceipt56Texture(), []);
  const stripTex = useMemo(() => getThermalStrip56Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.26, 0.36, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedRelic = Math.max(0, Math.min(1, receiptRelicProgress));
  const relicOpacity = Math.max(0, Math.min(1, (clampedRelic - 0.08) * 3.0));
  const lampPulse = isTwistPost ? 0.72 + 0.28 * Math.sin(frame * 0.65) : 0.94 + 0.06 * Math.sin(frame * 0.24);

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity + 0.04} color="#fed7aa" />
      <directionalLight position={[1.9, 4.4, 3.2]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.6, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Wet Amber Rain Asphalt Lane */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[18, 22]} />
          <meshStandardMaterial map={laneTex} roughness={0.42} metalness={0.22} />
        </mesh>

        {/* Drive-thru Concrete Guard Bollards far behind subject */}
        {[-1.56, -0.78, 0.78, 1.56].map((bx, bi) => (
          <mesh key={bi} position={[bx, 0.32, -2.65]} castShadow>
            <cylinderGeometry args={[0.065, 0.075, 0.64, 10]} />
            <meshStandardMaterial color="#3f3f46" roughness={0.72} metalness={0.38} />
          </mesh>
        ))}

        {/* Warm Amber Sodium Street Lamp outside left edge */}
        <group position={[-1.26, 0, -1.68]}>
          <mesh position={[0, 1.38, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.055, 2.76, 10]} />
            <meshStandardMaterial color="#27272a" roughness={0.68} metalness={0.5} />
          </mesh>
          <mesh position={[0.24, 2.66, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.03, 0.50, 8]} />
            <meshStandardMaterial color="#27272a" roughness={0.68} metalness={0.5} />
          </mesh>
          <mesh position={[0.46, 2.58, 0]}>
            <sphereGeometry args={[0.068, 12, 10]} />
            <meshStandardMaterial
              color={isTwistPost ? "#fecaca" : "#fef3c7"}
              emissive={isTwistPost ? "#dc2626" : "#f59e0b"}
              emissiveIntensity={1.0 * lampPulse}
              roughness={0.34}
            />
          </mesh>
          <pointLight
            position={[0.46, 2.38, 0.2]}
            color={isTwistPost ? "#ef4444" : "#f59e0b"}
            intensity={1.65 * lampPulse}
            distance={6.4}
            decay={1.2}
          />
        </group>

        {/* Overhead Lane Gantry Sign high at y=2.58 x=0.06 (hidden during tight postMacro so BrandLogo stays spotless) */}
        <group visible={!hideOverheadSign} position={[0.06, 2.58, -1.78]}>
          <mesh geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#18120c" roughness={0.76} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[1.18, 0.30]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#dc2626" : "#f59e0b"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.62 : 0.44}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Gantry Sign Steel Pole */}
        <mesh visible={!hideOverheadSign} position={[-0.52, 1.29, -1.84]}>
          <cylinderGeometry args={[0.032, 0.038, 2.58, 10]} />
          <meshStandardMaterial color="#27272a" roughness={0.72} metalness={0.55} />
        </mesh>

        {/* Hero Drive-Thru Intercom Post shifted left so sign & Pramono stay crystal clear */}
        <HeroDriveThruPost56Prop
          position={[-0.62, 0, -1.22]}
          rotationY={0.14}
          frame={frame}
          flapOpenProgress={flapOpenProgress}
          isTwistPost={isTwistPost}
          isTwistSign={isTwistSign}
        />

        {/* Scene 6 Relic: Hanging Crimson Thermal Receipt Strip joined flush to overhead sign bottom (y=2.40) */}
        {relicOpacity > 0.02 && (
          <group position={[0.06, 1.18, -1.78]}>
            {/* Vertical tether cord: top y = 1.18 + 0.61 + 0.61 = 2.40 == sign bottom (2.58 - 0.18) */}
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
                  map={stripTex}
                  emissive="#dc2626"
                  emissiveMap={stripTex}
                  emissiveIntensity={0.58}
                  roughness={0.78}
                  transparent
                  opacity={relicOpacity}
                />
              </mesh>
            </group>
          </group>
        )}

        <RainParticles frame={frame} count={46} areaWidth={3.2} areaDepth={4.4} height={4.2} speed={0.28} opacity={0.34} color="#fde68a" centerZ={-0.6} />
        <VolumetricLightCone position={[-0.10, 1.85, -1.1]} color="#f59e0b" height={3.8} topRadius={0.14} bottomRadius={1.42} opacity={0.055} />
        <DriftingFogLayers frame={frame} color="#fbbf24" opacity={0.07 + clampedRelic * 0.05} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#fef3c7" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={receiptTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#1c1917"
          waxSeal={false}
        />
      </group>
    </>
  );
};
