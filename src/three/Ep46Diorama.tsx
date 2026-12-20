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
  getCopyBoard46Texture,
  getCopyReceipt46Texture,
  getCopyRoller46Texture,
  getCopySign46Texture,
  getRainCampusAsphalt46Texture,
} from "./outdoorTextures";

export type Ep46StageMode = "booth" | "macro_receipt";

export type Ep46DioramaProps = {
  frame: number;
  stageMode: Ep46StageMode;
  isTwistBooth?: boolean;
  wheelAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Rainy campus photocopy booth: tariff placard + desktop copier chassis, scanner bar & paper roller wheel. */
const HeroCopyBooth46Prop: React.FC<{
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
  const baseTex = useMemo(() => getCopyBoard46Texture(false), []);
  const twistTex = useMemo(() => getCopyBoard46Texture(true), []);
  const rollerTex = useMemo(() => getCopyRoller46Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.86, 0.82, 0.50, 3, 0.018);
    const boardFrameGeo = new RoundedBoxGeometry(0.42, 0.34, 0.05, 3, 0.012);
    const copierBodyGeo = new RoundedBoxGeometry(0.32, 0.16, 0.22, 3, 0.012);
    return { deskGeo, boardFrameGeo, copierBodyGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;
  const scanSlideX = Math.sin(wheelAngle * 0.65) * 0.095;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Rain-Sheltered Wooden Counter Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1f150c" roughness={0.84} metalness={0.14} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Amber / Crimson Front Counter Strip */}
      <mesh position={[0, 0.78, 0.254]}>
        <boxGeometry args={[0.84, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistBooth ? "#dc2626" : "#f59e0b"} roughness={0.55} metalness={0.35} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Tariff Placard (x = -0.20, max y = 1.23) */}
      <mesh geometry={geos.boardFrameGeo} position={[-0.20, 1.06, -0.04]} castShadow>
        <meshStandardMaterial color="#140d05" roughness={0.76} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.20, 1.06, -0.012]}>
        <planeGeometry args={[0.37, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistBooth ? "#ef4444" : "#f59e0b"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistBooth ? 0.64 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Vintage Photocopy Machine + Sweeping Scanner Bar + Roller Wheel (x <= +0.34, y <= 1.18) */}
      <mesh geometry={geos.copierBodyGeo} position={[0.16, 0.90, 0.0]} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.62} metalness={0.38} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Glass Platen Top */}
      <mesh position={[0.16, 0.985, 0.0]}>
        <boxGeometry args={[0.26, 0.012, 0.17]} />
        <meshStandardMaterial color="#0f172a" roughness={0.22} metalness={0.5} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Sweeping Scanner Glow Bar */}
      <mesh position={[0.16 + scanSlideX, 0.994, 0.0]}>
        <boxGeometry args={[0.018, 0.008, 0.15]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#fef08a"}
          emissive={isTwistBooth ? "#ef4444" : "#f59e0b"}
          emissiveIntensity={(isTwistBooth ? 1.5 : 0.9) * opacity}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Protruding Output Sheet */}
      <mesh position={[0.13, 0.89, 0.13]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[0.12, 0.006, 0.09]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#b91c1c" : "#e2e8f0"}
          emissive={isTwistBooth ? "#7f1d1d" : "#000000"}
          emissiveIntensity={isTwistBooth ? 0.45 * opacity : 0}
          roughness={0.85}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Rotating Paper Feed Roller Wheel */}
      <group position={[0.21, 1.03, 0.082]} rotation={[0, 0, wheelAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.115, 0.115, 0.024, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.68} metalness={0.45} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <circleGeometry args={[0.106, 24]} />
          <meshStandardMaterial
            map={rollerTex}
            color={isTwistBooth ? "#f87171" : "#fbbf24"}
            emissive={isTwistBooth ? "#ef4444" : "#d97706"}
            emissiveMap={rollerTex}
            emissiveIntensity={(isTwistBooth ? 0.72 : 0.36) * opacity}
            roughness={0.66}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Left Hanging Amber Bulb strictly clear of left placard edge (-0.41) */}
      <mesh position={[-0.46, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#fef08a"}
          emissive={isTwistBooth ? "#ef4444" : "#f59e0b"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.32, 1.34, 0.16]}
        color={isTwistBooth ? "#f87171" : "#f59e0b"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep46Diorama: React.FC<Ep46DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  wheelAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;
  const groundTex = useMemo(() => getRainCampusAsphalt46Texture(3, 6), []);
  const baseSignTex = useMemo(() => getCopySign46Texture(false), []);
  const twistSignTex = useMemo(() => getCopySign46Texture(true), []);
  const receiptTex = useMemo(() => getCopyReceipt46Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistBooth ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const relicOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#fde68a" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.78} />
        </mesh>

        {/* Campus Gate Columns & Distant Rain-Washed Faculty Silhouettes */}
        {[
          [-1.22, -0.5],
          [-1.22, -2.2],
          [1.22, -0.5],
          [1.22, -2.2],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.0, pz]} castShadow>
            <boxGeometry args={[0.14, 2.0, 0.14]} />
            <meshStandardMaterial color="#1f150c" roughness={0.86} />
          </mesh>
        ))}
        <mesh position={[-2.6, 2.0, -9.4]}>
          <boxGeometry args={[1.9, 4.0, 1.4]} />
          <meshStandardMaterial color="#0b0805" roughness={0.94} />
        </mesh>
        <mesh position={[2.6, 2.1, -9.8]}>
          <boxGeometry args={[1.8, 4.2, 1.4]} />
          <meshStandardMaterial color="#0b0805" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.36, 0, -2.15]} rotationY={0.18} lightColor="#f59e0b" beamOpacity={0.11} lightIntensity={2.1} />
        <StreetLampProp position={[1.36, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#60a5fa" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Campus Photocopy Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1f150c" roughness={0.82} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1f150c" roughness={0.82} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#140d05" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#f59e0b"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.36}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroCopyBooth46Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          wheelAngle={wheelAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Wet Crimson ID Copy Sheet & Laminated Tag Left on Asphalt in Scene 6 */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.014, -0.78]}>
            <mesh position={[0.02, 0.004, 0.03]} rotation={[-Math.PI / 2, 0, 0.3]}>
              <planeGeometry args={[0.08, 0.055]} />
              <meshStandardMaterial color="#b91c1c" roughness={0.55} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.02, 0.002, -0.05]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.09, 0.13]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <RainParticles frame={frame} count={36} areaWidth={2.8} areaDepth={4.2} height={3.8} speed={0.26} opacity={0.34} color="#fde68a" centerZ={-0.6} />
        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#f59e0b" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#fbbf24" opacity={0.11 + clampedVanish * 0.06} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#fde68a" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={receiptTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#1f150c"
          waxSeal={true}
        />
      </group>
    </>
  );
};
