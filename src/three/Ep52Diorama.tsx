import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getAccessLog52Texture,
  getCctvFeed52Texture,
  getFloorLed52Texture,
  getLiftHeader52Texture,
  getTealLobbyFloor52Texture,
} from "./outdoorTextures";

export type Ep52StageMode = "lobby" | "macro_log";

export type Ep52DioramaProps = {
  frame: number;
  stageMode: Ep52StageMode;
  isTwistLift?: boolean;
  doorOpenProgress?: number;
  badgeVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Industrial guard security pedestal with unobstructed CCTV monitor bezel & intercom handset. */
const HeroCctvPillar52Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  frame: number;
  isTwistLift?: boolean;
  isTwistSign?: boolean;
}> = ({ position = [0, 0, 0], rotationY = 0, frame, isTwistLift = false, isTwistSign = false }) => {
  const baseFeedTex = useMemo(() => getCctvFeed52Texture(false), []);
  const twistFeedTex = useMemo(() => getCctvFeed52Texture(true), []);
  const punchFeedTex = useMemo(() => getCctvFeed52Texture("punch"), []);
  const geos = useMemo(() => {
    const baseGeo = new RoundedBoxGeometry(0.42, 0.96, 0.34, 3, 0.02);
    const bezelGeo = new RoundedBoxGeometry(0.50, 0.38, 0.14, 3, 0.018);
    return { baseGeo, bezelGeo };
  }, []);

  const isRed = isTwistLift || isTwistSign;
  const feedTex = isTwistSign ? punchFeedTex : isTwistLift ? twistFeedTex : baseFeedTex;
  const recPulse = Math.sin(frame * 0.52) > 0;
  const accentColor = isRed ? "#dc2626" : "#14b8a6";

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Concrete/steel security pedestal base (y = 0..0.96) */}
      <mesh geometry={geos.baseGeo} position={[0, 0.48, -0.02]} castShadow receiveShadow>
        <meshStandardMaterial color="#102022" roughness={0.78} metalness={0.34} />
      </mesh>
      {/* Reflective warning strip along base front */}
      <mesh position={[0, 0.86, 0.155]}>
        <boxGeometry args={[0.38, 0.032, 0.01]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.55}
          roughness={0.55}
        />
      </mesh>
      {/* Security intercom handset tucked neatly on front shelf below monitor */}
      <mesh position={[0.08, 0.975, 0.08]} rotation={[0, 0.18, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.14, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.55} />
      </mesh>

      {/* Elevated CCTV Monitor Bezel (y = 1.18, completely unobstructed) */}
      <group position={[0, 1.18, 0.06]} rotation={[-0.06, 0.04, 0]}>
        <mesh geometry={geos.bezelGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#0b1518" roughness={0.55} metalness={0.48} />
        </mesh>
        <mesh position={[0, 0, 0.073]}>
          <planeGeometry args={[0.44, 0.32]} />
          <meshStandardMaterial
            map={feedTex}
            emissive={accentColor}
            emissiveMap={feedTex}
            emissiveIntensity={isRed ? 0.62 : 0.48}
            roughness={0.78}
          />
        </mesh>
        {/* Blinking REC LED indicator in upper right corner */}
        <mesh position={[0.20, 0.15, 0.076]}>
          <sphereGeometry args={[0.012, 10, 10]} />
          <meshStandardMaterial
            color="#dc2626"
            emissive="#dc2626"
            emissiveIntensity={recPulse ? 1.2 : 0.16}
            roughness={0.35}
          />
        </mesh>
      </group>
      <pointLight
        position={[0.04, 1.22, 0.34]}
        color={accentColor}
        intensity={isRed ? 1.55 : 0.95}
        distance={3.6}
        decay={1.2}
      />
    </group>
  );
};

/** Multi-part brushed-steel service elevator with twin sliding doors & recessed dark cabin. */
const HeroServiceLift52Prop: React.FC<{
  position?: [number, number, number];
  doorOpenProgress?: number;
  isTwistLift?: boolean;
}> = ({ position = [0, 0, 0], doorOpenProgress = 0, isTwistLift = false }) => {
  const baseLedTex = useMemo(() => getFloorLed52Texture(false), []);
  const twistLedTex = useMemo(() => getFloorLed52Texture(true), []);
  const clampedOpen = Math.max(0, Math.min(1, doorOpenProgress));
  const slideX = clampedOpen * 0.41;
  const accentColor = isTwistLift ? "#dc2626" : "#14b8a6";

  return (
    <group position={position}>
      {/* Left/Right brushed-steel elevator jambs & lintel */}
      <mesh position={[-0.50, 1.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 2.16, 0.24]} />
        <meshStandardMaterial color="#1e2b2f" roughness={0.48} metalness={0.62} />
      </mesh>
      <mesh position={[0.50, 1.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 2.16, 0.24]} />
        <meshStandardMaterial color="#1e2b2f" roughness={0.48} metalness={0.62} />
      </mesh>
      <mesh position={[0, 2.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.16, 0.24, 0.26]} />
        <meshStandardMaterial color="#1e2b2f" roughness={0.48} metalness={0.62} />
      </mesh>

      {/* Recessed dark cabin interior */}
      <mesh position={[0, 1.00, -0.44]}>
        <planeGeometry args={[0.88, 2.00]} />
        <meshStandardMaterial color="#0c1518" roughness={0.88} metalness={0.22} />
      </mesh>
      {/* Cabin interior ceiling light strip */}
      <mesh position={[0, 1.90, -0.22]}>
        <boxGeometry args={[0.62, 0.032, 0.08]} />
        <meshStandardMaterial
          color={isTwistLift ? "#fca5a5" : "#ccfbf1"}
          emissive={accentColor}
          emissiveIntensity={isTwistLift ? 0.95 : 0.72}
          roughness={0.4}
        />
      </mesh>
      {/* Rear stainless grab rail inside cabin */}
      <mesh position={[0, 0.94, -0.41]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.74, 10]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.32} metalness={0.85} />
      </mesh>

      {/* Digital Floor Indicator LED mounted on lintel */}
      <mesh position={[0, 2.04, 0.135]}>
        <planeGeometry args={[0.48, 0.16]} />
        <meshStandardMaterial
          map={isTwistLift ? twistLedTex : baseLedTex}
          emissive={accentColor}
          emissiveMap={isTwistLift ? twistLedTex : baseLedTex}
          emissiveIntensity={0.62}
          roughness={0.78}
        />
      </mesh>

      {/* Twin Sliding Brushed-Steel Doors */}
      <mesh position={[-0.215 - slideX, 0.96, 0.03]} castShadow receiveShadow>
        <boxGeometry args={[0.425, 1.92, 0.045]} />
        <meshStandardMaterial color="#334155" roughness={0.40} metalness={0.76} />
      </mesh>
      <mesh position={[0.215 + slideX, 0.96, 0.03]} castShadow receiveShadow>
        <boxGeometry args={[0.425, 1.92, 0.045]} />
        <meshStandardMaterial color="#334155" roughness={0.40} metalness={0.76} />
      </mesh>
      {/* Side floor call button plate */}
      <mesh position={[0.64, 1.08, 0.06]}>
        <boxGeometry args={[0.09, 0.20, 0.025]} />
        <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.72} />
      </mesh>
      <mesh position={[0.64, 1.11, 0.075]}>
        <sphereGeometry args={[0.016, 10, 10]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.1} />
      </mesh>
    </group>
  );
};

export const Ep52Diorama: React.FC<Ep52DioramaProps> = ({
  frame,
  stageMode,
  isTwistLift = false,
  doorOpenProgress = 0,
  badgeVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;
  const groundTex = useMemo(() => getTealLobbyFloor52Texture(3, 6), []);
  const baseSignTex = useMemo(() => getLiftHeader52Texture(false), []);
  const twistSignTex = useMemo(() => getLiftHeader52Texture(true), []);
  const logTex = useMemo(() => getAccessLog52Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.18, 0.36, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_log";
  const clampedRelic = Math.max(0, Math.min(1, badgeVanishProgress));
  const relicOpacity = Math.max(0, Math.min(1, (clampedRelic - 0.18) * 1.4));
  const flicker = isTwistLift ? 0.72 + 0.28 * Math.sin(frame * 0.75) : 0.92 + 0.08 * Math.sin(frame * 0.35);

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity + 0.04} color="#ccfbf1" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Damp reflective teal epoxy lobby floor */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.44} metalness={0.18} />
        </mesh>

        {/* Structural concrete lobby columns outside portrait FOV edges */}
        {[
          [-1.44, -0.6],
          [-1.44, -2.1],
          [1.44, -0.6],
          [1.44, -2.1],
        ].map(([cx, cz], i) => (
          <mesh key={i} position={[cx, 1.38, cz]} castShadow receiveShadow>
            <boxGeometry args={[0.26, 2.76, 0.26]} />
            <meshStandardMaterial color="#0d1d1c" roughness={0.90} />
          </mesh>
        ))}

        {/* Flanking lobby rear wall segments clear of elevator opening */}
        <mesh position={[-1.48, 1.34, -2.06]} receiveShadow>
          <boxGeometry args={[2.0, 2.68, 0.18]} />
          <meshStandardMaterial color="#0c1a19" roughness={0.92} />
        </mesh>
        <mesh position={[1.68, 1.34, -2.06]} receiveShadow>
          <boxGeometry args={[1.6, 2.68, 0.18]} />
          <meshStandardMaterial color="#0c1a19" roughness={0.92} />
        </mesh>

        {/* Wall-mounted dome CCTV camera cleanly to the left */}
        <group position={[-1.18, 2.02, -1.62]}>
          <mesh>
            <boxGeometry args={[0.10, 0.08, 0.14]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.7} />
          </mesh>
          <mesh position={[0.04, -0.04, 0.06]}>
            <sphereGeometry args={[0.052, 12, 10]} />
            <meshStandardMaterial color="#0f172a" roughness={0.22} metalness={0.5} />
          </mesh>
        </group>

        {/* Flickering Ceiling Fluorescent Tube Bars */}
        {[-1.18, -2.85].map((tz, ti) => (
          <group key={ti} position={[0, 2.66, tz]}>
            <mesh>
              <boxGeometry args={[1.38, 0.048, 0.10]} />
              <meshStandardMaterial
                color={isTwistLift ? "#fecaca" : "#ccfbf1"}
                emissive={isTwistLift ? "#dc2626" : "#5eead4"}
                emissiveIntensity={(isTwistLift ? 0.92 : 0.85) * flicker}
                roughness={0.4}
              />
            </mesh>
            <pointLight
              position={[0, -0.22, 0]}
              color={isTwistLift ? "#dc2626" : "#99f6e4"}
              intensity={(isTwistLift ? 1.5 : 1.35) * flicker}
              distance={5.0}
              decay={1.2}
            />
          </group>
        ))}

        {/* Overhead Service Lift Corridor Signboard (y = 2.34, clear of lift frame & ceiling tube) */}
        <group position={[-0.02, 2.34, -1.78]}>
          <mesh geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#061211" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[1.10, 0.30]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#dc2626" : "#14b8a6"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.60 : 0.42}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroServiceLift52Prop
          position={[0.28, 0, -1.96]}
          doorOpenProgress={doorOpenProgress}
          isTwistLift={isTwistLift}
        />

        <HeroCctvPillar52Prop
          position={[-0.44, 0, -1.04]}
          rotationY={0.16}
          frame={frame}
          isTwistLift={isTwistLift}
          isTwistSign={isTwistSign}
        />

        {/* Scene 6 Relic: Dropped Old Employee ID Badge & Crimson Paper Log on Lobby Floor */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.014, -0.78]}>
            <mesh position={[0.04, 0.006, 0.03]} rotation={[-Math.PI / 2, 0, 0.25]}>
              <boxGeometry args={[0.075, 0.11, 0.008]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.7} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.02, 0.002, -0.05]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.10, 0.14]} />
              <meshStandardMaterial color="#991b1b" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#5eead4" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.06} />
        <DriftingFogLayers frame={frame} color="#5eead4" opacity={0.09 + clampedRelic * 0.05} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#ccfbf1" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={logTex}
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
