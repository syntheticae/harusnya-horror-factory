import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getOldTownTile43Texture,
  getSewingBoard43Texture,
  getSewingReceipt43Texture,
  getSewingSign43Texture,
  getSewingWheel43Texture,
} from "./outdoorTextures";

export type Ep43StageMode = "booth" | "macro_receipt";

export type Ep43DioramaProps = {
  frame: number;
  stageMode: Ep43StageMode;
  isTwistBooth?: boolean;
  wheelAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Sepia old-town tailor booth: tariff placard + cast-iron sewing machine arm, bobbing needle & flywheel. */
const HeroSewingStall43Prop: React.FC<{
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
  const baseTex = useMemo(() => getSewingBoard43Texture(false), []);
  const twistTex = useMemo(() => getSewingBoard43Texture(true), []);
  const wheelTex = useMemo(() => getSewingWheel43Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.86, 0.82, 0.50, 3, 0.018);
    const boardFrameGeo = new RoundedBoxGeometry(0.42, 0.34, 0.05, 3, 0.012);
    const machineBedGeo = new RoundedBoxGeometry(0.32, 0.06, 0.20, 3, 0.010);
    return { deskGeo, boardFrameGeo, machineBedGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;
  const needleBob = Math.sin(wheelAngle * 1.4) * 0.028;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Wooden Old-Town Tailor Workbench Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#24160b" roughness={0.86} metalness={0.14} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Warm Brass Front Trim Strip */}
      <mesh position={[0, 0.78, 0.254]}>
        <boxGeometry args={[0.84, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistBooth ? "#dc2626" : "#d97706"} roughness={0.58} metalness={0.35} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Tariff Placard (x = -0.20, max y = 1.23) */}
      <mesh geometry={geos.boardFrameGeo} position={[-0.20, 1.06, -0.04]} castShadow>
        <meshStandardMaterial color="#160e07" roughness={0.76} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.20, 1.06, -0.012]}>
        <planeGeometry args={[0.37, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistBooth ? "#ef4444" : "#f59e0b"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistBooth ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Cast-Iron Vintage Sewing Machine + Bobbing Needle + Flywheel (x <= +0.34, y <= 1.24) */}
      <mesh geometry={geos.machineBedGeo} position={[0.16, 0.85, 0.0]} castShadow>
        <meshStandardMaterial color="#111827" roughness={0.62} metalness={0.55} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Vertical Pillar + Horizontal Sewing Arm */}
      <mesh position={[0.24, 0.99, 0.0]} castShadow>
        <boxGeometry args={[0.08, 0.24, 0.11]} />
        <meshStandardMaterial color="#1f2937" roughness={0.58} metalness={0.55} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[0.15, 1.11, 0.0]} castShadow>
        <boxGeometry args={[0.22, 0.075, 0.10]} />
        <meshStandardMaterial color="#1f2937" roughness={0.58} metalness={0.55} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Bobbing Steel Needle */}
      <mesh position={[0.06, 1.02 + needleBob, 0.01]}>
        <cylinderGeometry args={[0.008, 0.005, 0.12, 8]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.32} metalness={0.85} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Red Thread Spool Top */}
      <mesh position={[0.19, 1.19, -0.01]}>
        <cylinderGeometry args={[0.026, 0.026, 0.065, 14]} />
        <meshStandardMaterial color={isTwistBooth ? "#ef4444" : "#991b1b"} roughness={0.72} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Rotating Cast-Iron Flywheel */}
      <group position={[0.21, 1.02, 0.074]} rotation={[0, 0, wheelAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.115, 0.115, 0.024, 24]} />
          <meshStandardMaterial color="#111827" roughness={0.68} metalness={0.45} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <circleGeometry args={[0.106, 24]} />
          <meshStandardMaterial
            map={wheelTex}
            color={isTwistBooth ? "#f87171" : "#fbbf24"}
            emissive={isTwistBooth ? "#ef4444" : "#d97706"}
            emissiveMap={wheelTex}
            emissiveIntensity={(isTwistBooth ? 0.68 : 0.36) * opacity}
            roughness={0.66}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Left Hanging Filament Bulb */}
      <mesh position={[-0.39, 1.38, 0.08]}>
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
        position={[-0.30, 1.34, 0.16]}
        color={isTwistBooth ? "#f87171" : "#f59e0b"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep43Diorama: React.FC<Ep43DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  wheelAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P4_SEPIA_NOIR;
  const groundTex = useMemo(() => getOldTownTile43Texture(3, 6), []);
  const baseSignTex = useMemo(() => getSewingSign43Texture(false), []);
  const twistSignTex = useMemo(() => getSewingSign43Texture(true), []);
  const receiptTex = useMemo(() => getSewingReceipt43Texture(), []);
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
          <meshStandardMaterial map={groundTex} roughness={0.82} />
        </mesh>

        {/* Old-Town Colonial Masonry Pillars & Shophouse Silhouettes */}
        {[
          [-1.18, -0.5],
          [-1.18, -2.1],
          [1.18, -0.5],
          [1.18, -2.1],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.05, pz]} castShadow>
            <boxGeometry args={[0.14, 2.1, 0.14]} />
            <meshStandardMaterial color="#24160d" roughness={0.88} />
          </mesh>
        ))}
        <mesh position={[-2.6, 1.9, -9.2]}>
          <boxGeometry args={[1.9, 3.8, 1.4]} />
          <meshStandardMaterial color="#100a05" roughness={0.94} />
        </mesh>
        <mesh position={[2.5, 2.1, -9.6]}>
          <boxGeometry args={[1.8, 4.2, 1.4]} />
          <meshStandardMaterial color="#100a05" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#f59e0b" beamOpacity={0.10} lightIntensity={2.1} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#fb923c" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Old-Town Tailor Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#24160b" roughness={0.82} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#24160b" roughness={0.82} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#160e07" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#f59e0b"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroSewingStall43Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          wheelAngle={wheelAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Red Thread Spool & Crimson Tailor Receipt Left on Old-Town Tile in Scene 6 */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.014, -0.78]}>
            <mesh position={[0, 0.022, 0.02]}>
              <cylinderGeometry args={[0.022, 0.022, 0.044, 14]} />
              <meshStandardMaterial color="#b91c1c" roughness={0.72} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.02, 0.002, -0.04]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.09, 0.13]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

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
          folderColor="#291d12"
          waxSeal={true}
        />
      </group>
    </>
  );
};
