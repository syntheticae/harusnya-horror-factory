import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getDuskCourtTile49Texture,
  getPlatenKnob49Texture,
  getTypewriterBoard49Texture,
  getTypewriterReceipt49Texture,
  getTypewriterSign49Texture,
} from "./outdoorTextures";

export type Ep49StageMode = "booth" | "macro_receipt";

export type Ep49DioramaProps = {
  frame: number;
  stageMode: Ep49StageMode;
  isTwistBooth?: boolean;
  wheelAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Dusk court-side typing stall: tariff placard + iron mechanical typewriter, sloped keybank, carriage & platen knob. */
const HeroTypewriterStall49Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistBooth?: boolean;
  wheelAngle?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistBooth = false,
  wheelAngle = 0,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getTypewriterBoard49Texture(false), []);
  const twistTex = useMemo(() => getTypewriterBoard49Texture(true), []);
  const knobTex = useMemo(() => getPlatenKnob49Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.86, 0.82, 0.50, 3, 0.018);
    const boardFrameGeo = new RoundedBoxGeometry(0.42, 0.34, 0.05, 3, 0.012);
    const bodyGeo = new RoundedBoxGeometry(0.28, 0.12, 0.22, 3, 0.012);
    return { deskGeo, boardFrameGeo, bodyGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;
  const carriageSlide = Math.sin(wheelAngle * 0.55) * 0.04;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Dusk Court Roadside Desk Counter (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1d1128" roughness={0.84} metalness={0.16} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Violet / Crimson Front Counter Strip */}
      <mesh position={[0, 0.78, 0.254]}>
        <boxGeometry args={[0.84, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistBooth ? "#dc2626" : "#a855f7"} roughness={0.55} metalness={0.35} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Tariff Placard (x = -0.20, max y = 1.23) */}
      <mesh geometry={geos.boardFrameGeo} position={[-0.20, 1.06, -0.04]} castShadow>
        <meshStandardMaterial color="#12091a" roughness={0.76} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.20, 1.06, -0.012]}>
        <planeGeometry args={[0.37, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistBooth ? "#ef4444" : "#a855f7"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistBooth ? 0.64 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Mechanical Typewriter + Keybank + Platen Carriage + Knob Wheel (x <= +0.34, y <= 1.26) */}
      <mesh geometry={geos.bodyGeo} position={[0.14, 0.88, 0.0]} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.58} metalness={0.45} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Sloped Keybank Bed */}
      <mesh position={[0.14, 0.90, 0.11]} rotation={[0.28, 0, 0]}>
        <boxGeometry args={[0.24, 0.035, 0.10]} />
        <meshStandardMaterial color="#0f172a" roughness={0.62} metalness={0.4} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Key Rows Glowing Dots */}
      {[-0.08, -0.04, 0.0, 0.04, 0.08].map((kx, idx) => (
        <mesh key={idx} position={[0.14 + kx, 0.922, 0.11 + (idx % 2) * 0.018]}>
          <cylinderGeometry args={[0.011, 0.011, 0.012, 10]} />
          <meshStandardMaterial
            color={isTwistBooth ? "#f87171" : "#e2e8f0"}
            emissive={isTwistBooth ? "#dc2626" : "#a855f7"}
            emissiveIntensity={(isTwistBooth ? 0.95 : 0.35) * opacity}
            roughness={0.4}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      ))}
      {/* Silver Platen Roller Carriage */}
      <mesh position={[0.14 + carriageSlide, 0.985, -0.045]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.036, 0.036, 0.25, 16]} />
        <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.65} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Upright Claim Paper Sheet in Typewriter (top y ~ 1.19 <= 1.26) */}
      <mesh position={[0.14 + carriageSlide, 1.09, -0.06]} rotation={[-0.14, 0, 0]}>
        <boxGeometry args={[0.16, 0.18, 0.006]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#f1f5f9"}
          emissive={isTwistBooth ? "#991b1b" : "#000000"}
          emissiveIntensity={isTwistBooth ? 0.48 * opacity : 0}
          roughness={0.85}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Rotating Platen Knob Wheel (center x=0.23, radius 0.10 -> max x = 0.33 <= +0.34) */}
      <group position={[0.23, 0.99, 0.098]} rotation={[0, 0, wheelAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.102, 0.102, 0.024, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.68} metalness={0.45} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <circleGeometry args={[0.094, 24]} />
          <meshStandardMaterial
            map={knobTex}
            color={isTwistBooth ? "#f87171" : "#c084fc"}
            emissive={isTwistBooth ? "#ef4444" : "#a855f7"}
            emissiveMap={knobTex}
            emissiveIntensity={(isTwistBooth ? 0.72 : 0.38) * opacity}
            roughness={0.66}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Left Hanging Dusk Bulb strictly clear of left placard edge (-0.41) */}
      <mesh position={[-0.46, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#fde68a"}
          emissive={isTwistBooth ? "#ef4444" : "#f59e0b"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.32, 1.34, 0.16]}
        color={isTwistBooth ? "#f87171" : "#c084fc"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep49Diorama: React.FC<Ep49DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  wheelAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P5_TWILIGHT_DUSK;
  const groundTex = useMemo(() => getDuskCourtTile49Texture(3, 6), []);
  const baseSignTex = useMemo(() => getTypewriterSign49Texture(false), []);
  const twistSignTex = useMemo(() => getTypewriterSign49Texture(true), []);
  const receiptTex = useMemo(() => getTypewriterReceipt49Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistBooth ? 0.72 + 0.28 * Math.sin(frame * 0.65) : 1;
  const relicOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#e9d5ff" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.82} />
        </mesh>

        {/* Courthouse Garden Fence Pillars & Dusk Roof Silhouettes */}
        {[
          [-1.24, -0.5],
          [-1.24, -2.2],
          [1.24, -0.5],
          [1.24, -2.2],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.0, pz]} castShadow>
            <boxGeometry args={[0.14, 2.0, 0.14]} />
            <meshStandardMaterial color="#1d1128" roughness={0.86} />
          </mesh>
        ))}
        <mesh position={[-2.7, 2.2, -9.5]}>
          <boxGeometry args={[2.1, 4.4, 1.4]} />
          <meshStandardMaterial color="#0e0615" roughness={0.94} />
        </mesh>
        <mesh position={[2.6, 2.3, -9.8]}>
          <boxGeometry args={[1.9, 4.6, 1.4]} />
          <meshStandardMaterial color="#0e0615" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.36, 0, -2.15]} rotationY={0.18} lightColor="#f59e0b" beamOpacity={0.11} lightIntensity={2.1} />
        <StreetLampProp position={[1.36, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#a855f7" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Twilight Court Typing Stall Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1d1128" roughness={0.82} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1d1128" roughness={0.82} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#12091a" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#a855f7"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.36}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroTypewriterStall49Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          wheelAngle={wheelAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Crimson Typed Severance Sheet & Ink Ribbon Spool Left on Court Tiles in Scene 6 */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.014, -0.78]}>
            <mesh position={[0.03, 0.008, 0.04]} castShadow>
              <cylinderGeometry args={[0.024, 0.024, 0.016, 14]} />
              <meshStandardMaterial color="#991b1b" roughness={0.55} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.02, 0.002, -0.05]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.10, 0.14]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#a855f7" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#c084fc" opacity={0.12 + clampedVanish * 0.07} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#f3e8ff" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={receiptTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#1d1128"
          waxSeal={true}
        />
      </group>
    </>
  );
};
