import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  RainParticles,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getDoorPlaque51Texture,
  getKosSign51Texture,
  getMeterLcd51Texture,
  getRainKosTile51Texture,
  getTokenReceipt51Texture,
} from "./outdoorTextures";

export type Ep51StageMode = "veranda" | "macro_receipt";

export type Ep51DioramaProps = {
  frame: number;
  stageMode: Ep51StageMode;
  isTwistMeter?: boolean;
  coverOpenProgress?: number;
  doorOpenProgress?: number;
  fuseVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Multi-part PBR weatherproof PLN prepaid token meter cabinet mounted on a concrete corridor pillar. */
const HeroTokenMeter51Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  frame: number;
  isTwistMeter?: boolean;
  coverOpenProgress?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  frame,
  isTwistMeter = false,
  coverOpenProgress = 0,
}) => {
  const baseLcdTex = useMemo(() => getMeterLcd51Texture(false), []);
  const twistLcdTex = useMemo(() => getMeterLcd51Texture(true), []);
  const geos = useMemo(() => {
    const pillarGeo = new RoundedBoxGeometry(0.32, 1.56, 0.28, 3, 0.02);
    const cabinetGeo = new RoundedBoxGeometry(0.46, 0.56, 0.16, 3, 0.02);
    return { pillarGeo, cabinetGeo };
  }, []);

  const clampedOpen = Math.max(0, Math.min(1, coverOpenProgress));
  const lcdTex = isTwistMeter ? twistLcdTex : baseLcdTex;
  const ledPulse = Math.sin(frame * 0.65) > 0;
  const ledColor = isTwistMeter ? "#dc2626" : "#f59e0b";
  const ledGlow = isTwistMeter ? (ledPulse ? 1.18 : 0.16) : ledPulse ? 1.05 : 0.25;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Concrete corridor pillar (grounded at y = 0) */}
      <mesh geometry={geos.pillarGeo} position={[0, 0.78, -0.06]} castShadow receiveShadow>
        <meshStandardMaterial color="#27211b" roughness={0.90} />
      </mesh>
      {/* Vertical steel conduit pipe cleanly along left pillar edge, below overhead sign */}
      <mesh position={[-0.175, 1.56, -0.06]} castShadow>
        <cylinderGeometry args={[0.020, 0.020, 0.72, 12]} />
        <meshStandardMaterial color="#64748b" roughness={0.42} metalness={0.78} />
      </mesh>
      <mesh position={[-0.10, 0.42, 0.02]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.84, 12]} />
        <meshStandardMaterial color="#475569" roughness={0.48} metalness={0.76} />
      </mesh>

      {/* Main prepaid meter cabinet (y = 0.82..1.38) */}
      <group position={[0, 1.10, 0.12]}>
        <mesh geometry={geos.cabinetGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#1f2937" roughness={0.56} metalness={0.34} />
        </mesh>
        {/* Amber/Crimson Status Trim Strip */}
        <mesh position={[0, 0.25, 0.082]}>
          <boxGeometry args={[0.42, 0.028, 0.008]} />
          <meshStandardMaterial
            color={ledColor}
            emissive={ledColor}
            emissiveIntensity={0.62}
            roughness={0.55}
          />
        </mesh>

        {/* Glowing kWh LCD Readout (roughness 0.78, clear of cover) */}
        <mesh position={[0, 0.10, 0.083]}>
          <planeGeometry args={[0.37, 0.22]} />
          <meshStandardMaterial
            map={lcdTex}
            emissive={isTwistMeter ? "#dc2626" : "#f59e0b"}
            emissiveMap={lcdTex}
            emissiveIntensity={isTwistMeter ? 0.62 : 0.50}
            roughness={0.78}
          />
        </mesh>

        {/* 3x4 Tactile Numeric Keypad */}
        <group position={[-0.06, -0.13, 0.086]}>
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3].map((col) => {
              const isEnter = row === 2 && col === 3;
              return (
                <mesh
                  key={`${row}_${col}`}
                  position={[(col - 1.5) * 0.056, (1 - row) * 0.048, 0]}
                  castShadow
                >
                  <boxGeometry args={[0.042, 0.036, 0.016]} />
                  <meshStandardMaterial
                    color={isEnter ? (isTwistMeter ? "#dc2626" : "#f59e0b") : "#cbd5e1"}
                    emissive={isEnter ? ledColor : "#000000"}
                    emissiveIntensity={isEnter ? 0.45 : 0}
                    roughness={0.48}
                  />
                </mesh>
              );
            })
          )}
        </group>

        {/* Dual MCB Toggle Switches + Pulsing Credit Alarm LED */}
        <group position={[0.135, -0.13, 0.086]}>
          <mesh position={[0, 0.065, 0]}>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshStandardMaterial
              color={ledColor}
              emissive={ledColor}
              emissiveIntensity={ledGlow}
              roughness={0.35}
            />
          </mesh>
          {[-0.025, 0.025].map((sx, si) => (
            <group key={si} position={[sx, -0.028, 0]}>
              <mesh>
                <boxGeometry args={[0.036, 0.095, 0.022]} />
                <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.4} />
              </mesh>
              <mesh
                position={[0, isTwistMeter ? -0.015 : 0.015, 0.018]}
                rotation={[isTwistMeter ? 0.48 : -0.48, 0, 0]}
              >
                <boxGeometry args={[0.02, 0.038, 0.022]} />
                <meshStandardMaterial color="#ef4444" roughness={0.45} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Hinged Translucent Rain Cover pivoting upward (clear of screen & keypad when open) */}
        <group position={[0, 0.28, 0.088]} rotation={[-clampedOpen * 1.92, 0, 0]}>
          <mesh position={[0, -0.28, 0.016]}>
            <boxGeometry args={[0.45, 0.56, 0.012]} />
            <meshStandardMaterial
              color="#94a3b8"
              transparent
              opacity={0.18}
              roughness={0.28}
              metalness={0.15}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, -0.54, 0.022]}>
            <boxGeometry args={[0.14, 0.022, 0.018]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.78} />
          </mesh>
        </group>

        <pointLight
          position={[0.08, 0.14, 0.34]}
          color={ledColor}
          intensity={isTwistMeter ? 1.55 : 0.95}
          distance={3.6}
          decay={1.2}
        />
      </group>
    </group>
  );
};

/** Weathered boarding-house Room 09 recessed doorway with hinged wooden door & rusted padlock. */
const HeroKosDoor51Prop: React.FC<{
  position?: [number, number, number];
  doorOpenProgress?: number;
  isPadlocked?: boolean;
}> = ({ position = [0, 0, 0], doorOpenProgress = 0, isPadlocked = false }) => {
  const plaqueTex = useMemo(() => getDoorPlaque51Texture(), []);
  const clampedOpen = Math.max(0, Math.min(1, doorOpenProgress));

  return (
    <group position={position}>
      {/* Left/Right Concrete Jamb Walls & Header */}
      <mesh position={[-0.46, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 2.30, 0.22]} />
        <meshStandardMaterial color="#211912" roughness={0.92} />
      </mesh>
      <mesh position={[0.46, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 2.30, 0.22]} />
        <meshStandardMaterial color="#211912" roughness={0.92} />
      </mesh>
      <mesh position={[0, 2.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.06, 0.16, 0.24]} />
        <meshStandardMaterial color="#211912" roughness={0.92} />
      </mesh>
      {/* Dark interior recess backdrop */}
      <mesh position={[0, 1.07, -0.32]}>
        <planeGeometry args={[0.82, 2.14]} />
        <meshBasicMaterial color="#050403" />
      </mesh>
      {/* Rusted KAMAR 09 Metal Plaque above doorway */}
      <mesh position={[0, 1.98, 0.125]}>
        <planeGeometry args={[0.42, 0.18]} />
        <meshStandardMaterial map={plaqueTex} roughness={0.78} />
      </mesh>
      {/* Hinged Wooden Door Leaf pivoting inward (-Z) clear of overhead signboard */}
      <group position={[-0.38, 0, 0.04]} rotation={[0, clampedOpen * 1.72, 0]}>
        <mesh position={[0.38, 1.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.76, 2.10, 0.055]} />
          <meshStandardMaterial color="#3b2618" roughness={0.86} />
        </mesh>
        {/* Recessed panel moldings */}
        {[0.58, 1.48].map((py, pi) => (
          <mesh key={pi} position={[0.38, py, 0.032]}>
            <boxGeometry args={[0.56, 0.62, 0.012]} />
            <meshStandardMaterial color="#2d1c11" roughness={0.88} />
          </mesh>
        ))}
        {/* Brass Handle */}
        <mesh position={[0.66, 1.02, 0.048]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.045, 12]} />
          <meshStandardMaterial color="#b45309" roughness={0.38} metalness={0.82} />
        </mesh>
        {/* Rusted Padlock when shut */}
        {isPadlocked && (
          <group position={[0.68, 0.94, 0.068]}>
            <mesh castShadow>
              <boxGeometry args={[0.068, 0.082, 0.028]} />
              <meshStandardMaterial color="#78350f" roughness={0.58} metalness={0.72} />
            </mesh>
            <mesh position={[0, 0.045, 0]}>
              <torusGeometry args={[0.024, 0.007, 8, 16, Math.PI]} />
              <meshStandardMaterial color="#64748b" roughness={0.42} metalness={0.84} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};

export const Ep51Diorama: React.FC<Ep51DioramaProps> = ({
  frame,
  stageMode,
  isTwistMeter = false,
  coverOpenProgress = 0,
  doorOpenProgress = 0,
  fuseVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;
  const groundTex = useMemo(() => getRainKosTile51Texture(3, 6), []);
  const baseSignTex = useMemo(() => getKosSign51Texture(false), []);
  const twistSignTex = useMemo(() => getKosSign51Texture(true), []);
  const receiptTex = useMemo(() => getTokenReceipt51Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.18, 0.40, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedRelic = Math.max(0, Math.min(1, fuseVanishProgress));
  const relicOpacity = Math.max(0, Math.min(1, (clampedRelic - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity + 0.04} color="#fde68a" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        <RainParticles frame={frame} count={40} color="#cbd5e1" opacity={0.28} centerZ={0.0} />

        {/* Wet amber-reflective veranda concrete floor */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.42} metalness={0.18} />
        </mesh>

        {/* Boarding-house exterior veranda overhang beam & back corridor wall */}
        <mesh position={[0, 2.52, -1.65]} castShadow>
          <boxGeometry args={[4.4, 0.18, 2.2]} />
          <meshStandardMaterial color="#1a140e" roughness={0.88} />
        </mesh>
        <mesh position={[-1.42, 1.26, -2.05]} receiveShadow>
          <boxGeometry args={[2.0, 2.52, 0.18]} />
          <meshStandardMaterial color="#1f1710" roughness={0.92} />
        </mesh>
        <mesh position={[1.68, 1.26, -2.05]} receiveShadow>
          <boxGeometry args={[1.6, 2.52, 0.18]} />
          <meshStandardMaterial color="#1f1710" roughness={0.92} />
        </mesh>

        {/* Distant alley rooflines */}
        <mesh position={[-2.8, 2.1, -9.2]}>
          <boxGeometry args={[2.0, 4.2, 1.4]} />
          <meshStandardMaterial color="#0b0805" roughness={0.95} />
        </mesh>
        <mesh position={[2.7, 2.3, -9.6]}>
          <boxGeometry args={[2.0, 4.6, 1.4]} />
          <meshStandardMaterial color="#0b0805" roughness={0.95} />
        </mesh>

        <StreetLampProp position={[-1.38, 0, -2.42]} rotationY={0.18} lightColor="#f59e0b" beamOpacity={0.11} lightIntensity={2.1} />
        <StreetLampProp position={[1.38, 0, -3.75]} rotationY={Math.PI - 0.18} lightColor="#60a5fa" beamOpacity={0.07} lightIntensity={1.4} />

        {/* Overhead Boarding-House Signboard (y = 2.28) */}
        <group position={[-0.04, 0, -1.96]}>
          <mesh position={[0, 2.28, 0.16]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#120d07" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.28, 0.194]}>
            <planeGeometry args={[1.10, 0.34]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#dc2626" : "#f59e0b"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.60 : 0.42}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroKosDoor51Prop
          position={[0.42, 0, -1.96]}
          doorOpenProgress={doorOpenProgress}
          isPadlocked={doorOpenProgress < 0.05}
        />

        <HeroTokenMeter51Prop
          position={[-0.36, 0, -1.04]}
          rotationY={0.14}
          frame={frame}
          isTwistMeter={isTwistMeter}
          coverOpenProgress={coverOpenProgress}
        />

        {/* Scene 6 Relic: Charred Blown Fuse & Damp Receipt Fragment on Wet Tiles */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.014, -0.78]}>
            <mesh position={[0.04, 0.012, 0.04]} rotation={[0, 0.4, Math.PI / 2]}>
              <cylinderGeometry args={[0.016, 0.016, 0.075, 12]} />
              <meshStandardMaterial color="#334155" roughness={0.65} metalness={0.65} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.02, 0.002, -0.05]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.10, 0.14]} />
              <meshStandardMaterial color="#991b1b" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#f59e0b" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.075} />
        <DriftingFogLayers frame={frame} color="#fbbf24" opacity={0.09 + clampedRelic * 0.06} />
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
          folderColor="#1f150c"
          waxSeal={false}
        />
      </group>
    </>
  );
};
