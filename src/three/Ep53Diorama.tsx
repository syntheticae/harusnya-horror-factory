import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getFridgeGlassFrost53Texture,
  getFridgeTag53Texture,
  getFridgeThermometer53Texture,
  getPorchSign53Texture,
  getSepiaPorchTile53Texture,
} from "./outdoorTextures";

export type Ep53StageMode = "porch" | "macro_label";

export type Ep53DioramaProps = {
  frame: number;
  stageMode: Ep53StageMode;
  isTwistFridge?: boolean;
  doorOpenProgress?: number;
  frostRelicProgress?: number;
  isTwistSign?: boolean;
};

/** Multi-part vintage two-door sepia refrigerator with hollow upper freezer cavity, left-hinged door, thermometer LCD, and unplugged coiled power cord. */
const HeroVintageFridge53Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  frame: number;
  doorOpenProgress?: number;
  isTwistFridge?: boolean;
  isTwistSign?: boolean;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  frame,
  doorOpenProgress = 0,
  isTwistFridge = false,
  isTwistSign = false,
}) => {
  const baseTempTex = useMemo(() => getFridgeThermometer53Texture(false), []);
  const twistTempTex = useMemo(() => getFridgeThermometer53Texture(true), []);
  const punchTempTex = useMemo(() => getFridgeThermometer53Texture("punch"), []);
  const baseFrostTex = useMemo(() => getFridgeGlassFrost53Texture(false), []);
  const punchFrostTex = useMemo(() => getFridgeGlassFrost53Texture(true), []);

  const geos = useMemo(() => {
    const lowerBody = new RoundedBoxGeometry(0.62, 0.88, 0.50, 3, 0.032);
    const doorUpper = new RoundedBoxGeometry(0.58, 0.62, 0.06, 3, 0.022);
    const doorLower = new RoundedBoxGeometry(0.58, 0.82, 0.06, 3, 0.022);
    return { lowerBody, doorUpper, doorLower };
  }, []);

  const clampedOpen = Math.max(0, Math.min(1, doorOpenProgress));
  // Swing left-hinged freezer door outward to the left (-Y) so center sightline & cavity remain unobstructed
  const swingAngle = -clampedOpen * 1.48;
  const isRed = isTwistFridge || isTwistSign;
  const accentColor = isRed ? "#dc2626" : "#f59e0b";
  const tempTex = isTwistSign ? punchTempTex : isTwistFridge ? twistTempTex : baseTempTex;
  const vibrateX = Math.sin(frame * 1.45) * (isRed ? 0.004 : 0.0018);

  return (
    <group position={[position[0] + vibrateX, position[1], position[2]]} rotation={[0, rotationY, 0]}>
      {/* Base leveling rubber feet */}
      {[
        [-0.24, -0.18],
        [0.24, -0.18],
        [-0.24, 0.18],
        [0.24, 0.18],
      ].map(([fx, fz], i) => (
        <mesh key={i} position={[fx, 0.025, fz]} castShadow>
          <cylinderGeometry args={[0.035, 0.04, 0.05, 10]} />
          <meshStandardMaterial color="#1c1917" roughness={0.88} />
        </mesh>
      ))}

      {/* Lower refrigerator compartment (y = 0.05..0.93) */}
      <mesh geometry={geos.lowerBody} position={[0, 0.49, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#b5a48b" roughness={0.56} metalness={0.22} />
      </mesh>
      {/* Lower door front + vintage chrome handle */}
      <mesh geometry={geos.doorLower} position={[0, 0.49, 0.255]} castShadow receiveShadow>
        <meshStandardMaterial color="#c9b89c" roughness={0.52} metalness={0.24} />
      </mesh>
      <mesh position={[0.20, 0.72, 0.305]} castShadow>
        <capsuleGeometry args={[0.013, 0.19, 6, 10]} />
        <meshStandardMaterial color="#d4d4d8" roughness={0.26} metalness={0.86} />
      </mesh>
      {/* Lower vent grille slits */}
      {[-0.18, -0.09, 0, 0.09, 0.18].map((gx, gi) => (
        <mesh key={gi} position={[gx, 0.13, 0.288]}>
          <boxGeometry args={[0.05, 0.014, 0.01]} />
          <meshStandardMaterial color="#27221d" roughness={0.82} />
        </mesh>
      ))}

      {/* Upper HOLLOW freezer body (y = 0.93..1.58, 5 outer panels so frost cavity is real) */}
      {/* Back panel */}
      <mesh position={[0, 1.255, -0.22]} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.65, 0.06]} />
        <meshStandardMaterial color="#9e8e76" roughness={0.62} metalness={0.2} />
      </mesh>
      {/* Left/Right walls */}
      <mesh position={[-0.285, 1.255, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.05, 0.65, 0.48]} />
        <meshStandardMaterial color="#b5a48b" roughness={0.56} metalness={0.22} />
      </mesh>
      <mesh position={[0.285, 1.255, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.05, 0.65, 0.48]} />
        <meshStandardMaterial color="#b5a48b" roughness={0.56} metalness={0.22} />
      </mesh>
      {/* Floor & roof of upper freezer */}
      <mesh position={[0, 0.955, 0]} receiveShadow>
        <boxGeometry args={[0.62, 0.05, 0.48]} />
        <meshStandardMaterial color="#8f816a" roughness={0.65} metalness={0.18} />
      </mesh>
      <mesh position={[0, 1.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.06, 0.50]} />
        <meshStandardMaterial color="#c4b397" roughness={0.54} metalness={0.22} />
      </mesh>

      {/* Recessed frost interior: dark icy liner + middle wire shelf + frost lumps */}
      <mesh position={[0, 1.255, -0.18]}>
        <planeGeometry args={[0.52, 0.56]} />
        <meshStandardMaterial color={isRed ? "#3b0a0e" : "#1f2930"} roughness={0.82} metalness={0.18} />
      </mesh>
      <mesh position={[0, 1.21, -0.02]}>
        <boxGeometry args={[0.50, 0.018, 0.30]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.40} metalness={0.72} />
      </mesh>
      {/* Hanging jagged freezer ceiling icicles (flush from roof y=1.53 downward) */}
      {[-0.20, -0.11, -0.02, 0.08, 0.17].map((ix, ii) => {
        const len = 0.10 + (ii % 3) * 0.05;
        return (
          <mesh key={`ic_${ii}`} position={[ix, 1.53 - len / 2, -0.05 + (ii % 2) * 0.04]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.022 + (ii % 2) * 0.008, len, 6]} />
            <meshStandardMaterial
              color={isRed ? "#fecaca" : "#e0f2fe"}
              emissive={isRed ? "#dc2626" : "#93c5fd"}
              emissiveIntensity={isRed ? 0.42 : 0.16}
              roughness={0.38}
            />
          </mesh>
        );
      })}
      {/* Frosted ice crust blocks seated directly on shelf (top of shelf y = 1.219) */}
      <mesh position={[-0.12, 1.254, -0.06]}>
        <boxGeometry args={[0.16, 0.07, 0.14]} />
        <meshStandardMaterial
          color={isRed ? "#fca5a5" : "#e0f2fe"}
          emissive={isRed ? "#dc2626" : "#93c5fd"}
          emissiveIntensity={isRed ? 0.35 : 0.12}
          roughness={0.55}
        />
      </mesh>
      <mesh position={[0.11, 1.244, -0.09]} rotation={[0, 0.18, 0]}>
        <boxGeometry args={[0.14, 0.05, 0.12]} />
        <meshStandardMaterial
          color={isRed ? "#f87171" : "#cbd5e1"}
          emissive={isRed ? "#dc2626" : "#64748b"}
          emissiveIntensity={isRed ? 0.32 : 0.10}
          roughness={0.62}
        />
      </mesh>
      {/* Back-wall frost buildup band */}
      <mesh position={[0, 1.33, -0.172]}>
        <boxGeometry args={[0.46, 0.14, 0.016]} />
        <meshStandardMaterial
          color={isRed ? "#991b1b" : "#94a3b8"}
          emissive={isRed ? "#dc2626" : "#64748b"}
          emissiveIntensity={isRed ? 0.28 : 0.08}
          roughness={0.78}
        />
      </mesh>
      <pointLight
        position={[0, 1.38, 0.06]}
        color={isRed ? "#ef4444" : "#fef3c7"}
        intensity={clampedOpen > 0.1 ? (isRed ? 1.5 : 0.95) : 0.12}
        distance={2.6}
        decay={1.4}
      />

      {/* Digital / Vintage Dial Thermometer Panel mounted ABOVE freezer door (y = 1.72, ALWAYS readable) */}
      <group position={[0, 1.74, 0.06]}>
        <mesh castShadow>
          <boxGeometry args={[0.52, 0.24, 0.16]} />
          <meshStandardMaterial color="#1f1914" roughness={0.62} metalness={0.42} />
        </mesh>
        <mesh position={[0, 0, 0.084]}>
          <planeGeometry args={[0.46, 0.19]} />
          <meshStandardMaterial
            map={tempTex}
            emissive={accentColor}
            emissiveMap={tempTex}
            emissiveIntensity={isRed ? 0.62 : 0.46}
            roughness={0.78}
          />
        </mesh>
      </group>

      {/* Hinged Upper Freezer Door (hinge at local x = -0.29, z = 0.24) */}
      <group position={[-0.29, 1.255, 0.24]} rotation={[0, swingAngle, 0]}>
        <mesh geometry={geos.doorUpper} position={[0.29, 0, 0.02]} castShadow receiveShadow>
          <meshStandardMaterial color="#cfc0a7" roughness={0.50} metalness={0.22} />
        </mesh>
        {/* Frosted glass observation window on freezer door face */}
        <mesh position={[0.29, 0.02, 0.054]}>
          <planeGeometry args={[0.46, 0.36]} />
          <meshStandardMaterial
            map={isTwistSign ? punchFrostTex : baseFrostTex}
            emissive={isTwistSign ? "#dc2626" : "#d6d3d1"}
            emissiveMap={isTwistSign ? punchFrostTex : baseFrostTex}
            emissiveIntensity={isTwistSign ? 0.56 : 0.12}
            roughness={0.82}
          />
        </mesh>
        {/* Chrome freezer door handle on right edge */}
        <mesh position={[0.50, -0.02, 0.072]} castShadow>
          <capsuleGeometry args={[0.013, 0.18, 6, 10]} />
          <meshStandardMaterial color="#e4e4e7" roughness={0.26} metalness={0.86} />
        </mesh>
      </group>

      {/* UNPLUGGED coiled black power cord + two-prong plug resting on floor to the left */}
      <group position={[-0.44, 0.022, 0.24]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.09, 0.012, 8, 22]} />
          <meshStandardMaterial color="#18181b" roughness={0.78} />
        </mesh>
        <mesh position={[0.02, 0.01, -0.02]} rotation={[Math.PI / 2, 0.1, 0.4]}>
          <torusGeometry args={[0.072, 0.011, 8, 20]} />
          <meshStandardMaterial color="#09090b" roughness={0.78} />
        </mesh>
        {/* Two-prong plug body clearly loose off the wall */}
        <mesh position={[0.04, 0.018, 0.12]} rotation={[0, 0.55, 0]}>
          <boxGeometry args={[0.046, 0.032, 0.062]} />
          <meshStandardMaterial color="#27272a" roughness={0.6} />
        </mesh>
        {[-0.012, 0.012].map((px, pi) => (
          <mesh key={pi} position={[0.062 + px, 0.018, 0.155]} rotation={[Math.PI / 2, 0, 0.55]}>
            <cylinderGeometry args={[0.004, 0.004, 0.032, 8]} />
            <meshStandardMaterial color="#d4d4d8" roughness={0.25} metalness={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const Ep53Diorama: React.FC<Ep53DioramaProps> = ({
  frame,
  stageMode,
  isTwistFridge = false,
  doorOpenProgress = 0,
  frostRelicProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P4_SEPIA_NOIR;
  const groundTex = useMemo(() => getSepiaPorchTile53Texture(3, 6), []);
  const baseSignTex = useMemo(() => getPorchSign53Texture(false), []);
  const twistSignTex = useMemo(() => getPorchSign53Texture(true), []);
  const tagTex = useMemo(() => getFridgeTag53Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.22, 0.36, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_label";
  const clampedRelic = Math.max(0, Math.min(1, frostRelicProgress));
  const relicOpacity = Math.max(0, Math.min(1, (clampedRelic - 0.18) * 1.4));
  const bulbPulse = isTwistFridge ? 0.78 + 0.22 * Math.sin(frame * 0.65) : 0.94 + 0.06 * Math.sin(frame * 0.28);

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity + 0.04} color="#fde68a" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Sepia concrete back-porch floor */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.76} metalness={0.08} />
        </mesh>

        {/* Weathered brick-toned porch back wall & dark timber pillars outside portrait FOV edges */}
        <mesh position={[0, 1.38, -2.14]} receiveShadow>
          <boxGeometry args={[5.2, 2.76, 0.20]} />
          <meshStandardMaterial color="#211812" roughness={0.94} />
        </mesh>
        {[-1.44, 1.44].map((px, pi) => (
          <mesh key={pi} position={[px, 1.38, -1.94]} castShadow receiveShadow>
            <boxGeometry args={[0.20, 2.76, 0.22]} />
            <meshStandardMaterial color="#18110c" roughness={0.92} />
          </mesh>
        ))}

        {/* Empty wall power outlet clearly unused beside the fridge */}
        <group position={[-0.98, 0.56, -2.02]}>
          <mesh>
            <boxGeometry args={[0.14, 0.14, 0.03]} />
            <meshStandardMaterial color="#d6cfc4" roughness={0.72} />
          </mesh>
          {[-0.028, 0.028].map((hx, hi) => (
            <mesh key={hi} position={[hx, 0, 0.017]}>
              <cylinderGeometry args={[0.012, 0.012, 0.008, 10]} />
              <meshStandardMaterial color="#1c1917" roughness={0.9} />
            </mesh>
          ))}
        </group>

        {/* Porch rear wooden door behind Surya (right side x = 0.34, z = -2.02) */}
        <group position={[0.34, 0, -2.02]}>
          <mesh position={[0, 1.02, 0]} receiveShadow>
            <boxGeometry args={[0.82, 2.04, 0.06]} />
            <meshStandardMaterial color="#2c1e16" roughness={0.88} />
          </mesh>
          <mesh position={[0.28, 0.96, 0.045]}>
            <sphereGeometry args={[0.028, 12, 10]} />
            <meshStandardMaterial color="#b45309" roughness={0.35} metalness={0.8} />
          </mesh>
        </group>

        {/* Overhead dangling vintage porch bulb & shade */}
        <group position={[0, 2.66, -1.16]}>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.28, 8]} />
            <meshStandardMaterial color="#0c0a09" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <coneGeometry args={[0.20, 0.10, 16, 1, true]} />
            <meshStandardMaterial color="#1c1917" roughness={0.62} metalness={0.55} side={2} />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <sphereGeometry args={[0.052, 14, 12]} />
            <meshStandardMaterial
              color={isTwistFridge ? "#fecaca" : "#fef3c7"}
              emissive={isTwistFridge ? "#dc2626" : "#f59e0b"}
              emissiveIntensity={(isTwistFridge ? 0.95 : 0.88) * bulbPulse}
              roughness={0.35}
            />
          </mesh>
          <pointLight
            position={[0, -0.18, 0]}
            color={isTwistFridge ? "#ef4444" : "#ffd8a8"}
            intensity={(isTwistFridge ? 1.55 : 1.45) * bulbPulse}
            distance={5.4}
            decay={1.2}
          />
        </group>

        {/* Overhead Porch Beam Signboard (y = 2.34, clear of fridge thermometer at y = 1.74) */}
        <group position={[-0.02, 2.34, -1.78]}>
          <mesh geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#120c07" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[1.14, 0.30]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#dc2626" : "#d97706"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.60 : 0.44}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroVintageFridge53Prop
          position={[-0.46, 0, -1.10]}
          rotationY={0.16}
          frame={frame}
          doorOpenProgress={doorOpenProgress}
          isTwistFridge={isTwistFridge}
          isTwistSign={isTwistSign}
        />

        {/* Scene 6 Relic: Fallen yellow frost-rimed service tag + frost puddle on porch floor */}
        {relicOpacity > 0.02 && (
          <group position={[0.20, 0.014, -0.78]}>
            <mesh position={[0.04, 0.005, 0.02]} rotation={[-Math.PI / 2, 0, 0.3]}>
              <planeGeometry args={[0.10, 0.14]} />
              <meshStandardMaterial color="#facc15" roughness={0.85} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.04, 0.002, -0.04]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.16, 18]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.28} transparent opacity={relicOpacity * 0.72} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#fbbf24" height={2.9} topRadius={0.22} bottomRadius={1.30} opacity={0.055} />
        <DriftingFogLayers frame={frame} color="#ffd8a8" opacity={0.085 + clampedRelic * 0.05} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#fef3c7" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={tagTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#291d14"
          waxSeal={false}
        />
      </group>
    </>
  );
};
