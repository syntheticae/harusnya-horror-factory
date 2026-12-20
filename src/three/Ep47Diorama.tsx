import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getStampBoard47Texture,
  getStampDial47Texture,
  getStampReceipt47Texture,
  getStampSign47Texture,
  getTealOfficeAsphalt47Texture,
} from "./outdoorTextures";

export type Ep47StageMode = "booth" | "macro_receipt";

export type Ep47DioramaProps = {
  frame: number;
  stageMode: Ep47StageMode;
  isTwistBooth?: boolean;
  wheelAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Midnight office roadside stamp booth: tariff placard + iron lever stamp press, ink pad & date dial wheel. */
const HeroStampBooth47Prop: React.FC<{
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
  const baseTex = useMemo(() => getStampBoard47Texture(false), []);
  const twistTex = useMemo(() => getStampBoard47Texture(true), []);
  const dialTex = useMemo(() => getStampDial47Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.86, 0.82, 0.50, 3, 0.018);
    const boardFrameGeo = new RoundedBoxGeometry(0.42, 0.34, 0.05, 3, 0.012);
    const pressBaseGeo = new RoundedBoxGeometry(0.32, 0.06, 0.22, 3, 0.01);
    return { deskGeo, boardFrameGeo, pressBaseGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;
  const leverDip = Math.sin(wheelAngle * 0.45) * 0.032;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Road Stall Counter Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#0b1f24" roughness={0.84} metalness={0.18} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Teal / Crimson Front Counter Trim */}
      <mesh position={[0, 0.78, 0.254]}>
        <boxGeometry args={[0.84, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistBooth ? "#dc2626" : "#14b8a6"} roughness={0.55} metalness={0.35} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Tariff Placard (x = -0.20, max y = 1.23) */}
      <mesh geometry={geos.boardFrameGeo} position={[-0.20, 1.06, -0.04]} castShadow>
        <meshStandardMaterial color="#071316" roughness={0.76} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.20, 1.06, -0.012]}>
        <planeGeometry args={[0.37, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistBooth ? "#ef4444" : "#14b8a6"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistBooth ? 0.64 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Heavy Iron Lever Stamp Press + Ink Pad + Date Dial Wheel (x <= +0.34, y <= 1.26) */}
      <mesh geometry={geos.pressBaseGeo} position={[0.16, 0.85, 0.0]} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.62} metalness={0.48} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Ink Pad Bed */}
      <mesh position={[0.14, 0.89, 0.04]}>
        <boxGeometry args={[0.15, 0.022, 0.11]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#991b1b" : "#0f766e"}
          emissive={isTwistBooth ? "#ef4444" : "#14b8a6"}
          emissiveIntensity={(isTwistBooth ? 1.1 : 0.45) * opacity}
          roughness={0.7}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Press Uprights & Stamp Head */}
      <mesh position={[0.14, 1.01, -0.05]} castShadow>
        <boxGeometry args={[0.045, 0.28, 0.045]} />
        <meshStandardMaterial color="#334155" roughness={0.55} metalness={0.6} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[0.14, 1.08 + leverDip, 0.04]} castShadow>
        <boxGeometry args={[0.14, 0.075, 0.10]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#7f1d1d" : "#475569"}
          emissive={isTwistBooth ? "#dc2626" : "#000000"}
          emissiveIntensity={isTwistBooth ? 0.5 * opacity : 0}
          roughness={0.52}
          metalness={0.45}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Lever Arm (stays <= +0.34 in X and <= 1.24 in Y) */}
      <mesh position={[0.20, 1.18 + leverDip, -0.02]} rotation={[0, 0, -0.45]}>
        <cylinderGeometry args={[0.014, 0.014, 0.18, 12]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.4} metalness={0.7} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Protruding Stamped Deed Sheet */}
      <mesh position={[0.14, 0.855, 0.15]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[0.13, 0.006, 0.095]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#e2e8f0"}
          emissive={isTwistBooth ? "#991b1b" : "#000000"}
          emissiveIntensity={isTwistBooth ? 0.48 * opacity : 0}
          roughness={0.85}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Rotating Date Dial Wheel (front face center x=0.22 <= +0.34) */}
      <group position={[0.22, 1.00, 0.092]} rotation={[0, 0, wheelAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.105, 0.105, 0.024, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.68} metalness={0.45} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <circleGeometry args={[0.096, 24]} />
          <meshStandardMaterial
            map={dialTex}
            color={isTwistBooth ? "#f87171" : "#2dd4bf"}
            emissive={isTwistBooth ? "#ef4444" : "#14b8a6"}
            emissiveMap={dialTex}
            emissiveIntensity={(isTwistBooth ? 0.72 : 0.38) * opacity}
            roughness={0.66}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Left Hanging Fluorescent Bulb strictly clear of left placard edge (-0.41) */}
      <mesh position={[-0.46, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#99f6e4"}
          emissive={isTwistBooth ? "#ef4444" : "#14b8a6"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.32, 1.34, 0.16]}
        color={isTwistBooth ? "#f87171" : "#2dd4bf"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep47Diorama: React.FC<Ep47DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  wheelAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;
  const groundTex = useMemo(() => getTealOfficeAsphalt47Texture(3, 6), []);
  const baseSignTex = useMemo(() => getStampSign47Texture(false), []);
  const twistSignTex = useMemo(() => getStampSign47Texture(true), []);
  const receiptTex = useMemo(() => getStampReceipt47Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistBooth ? 0.72 + 0.28 * Math.sin(frame * 0.68) : 1;
  const relicOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#99f6e4" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.82} />
        </mesh>

        {/* Old Government / Corporate Columns & Distant Office Blocks */}
        {[
          [-1.24, -0.5],
          [-1.24, -2.2],
          [1.24, -0.5],
          [1.24, -2.2],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.0, pz]} castShadow>
            <boxGeometry args={[0.14, 2.0, 0.14]} />
            <meshStandardMaterial color="#0f2328" roughness={0.86} />
          </mesh>
        ))}
        <mesh position={[-2.7, 2.3, -9.5]}>
          <boxGeometry args={[2.0, 4.6, 1.4]} />
          <meshStandardMaterial color="#050d10" roughness={0.94} />
        </mesh>
        <mesh position={[2.6, 2.2, -9.8]}>
          <boxGeometry args={[1.9, 4.4, 1.4]} />
          <meshStandardMaterial color="#050d10" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.36, 0, -2.15]} rotationY={0.18} lightColor="#14b8a6" beamOpacity={0.11} lightIntensity={2.1} />
        <StreetLampProp position={[1.36, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#38bdf8" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Fluorescent Office Stamp Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#0b1f24" roughness={0.82} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#0b1f24" roughness={0.82} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#071316" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#14b8a6"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.36}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroStampBooth47Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          wheelAngle={wheelAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Red-Stamped Deed Sheet & Ink Cap Left on Asphalt in Scene 6 */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.014, -0.78]}>
            <mesh position={[0.03, 0.008, 0.04]} castShadow>
              <cylinderGeometry args={[0.024, 0.028, 0.016, 14]} />
              <meshStandardMaterial color="#b91c1c" roughness={0.55} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.02, 0.002, -0.05]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.10, 0.14]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#14b8a6" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#2dd4bf" opacity={0.12 + clampedVanish * 0.07} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#ccfbf1" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={receiptTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#0b1f24"
          waxSeal={true}
        />
      </group>
    </>
  );
};
