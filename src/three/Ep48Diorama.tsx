import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getFilmReel48Texture,
  getPhotoBoard48Texture,
  getPhotoReceipt48Texture,
  getPhotoSign48Texture,
  getSepiaStationPaving48Texture,
} from "./outdoorTextures";

export type Ep48StageMode = "booth" | "macro_receipt";

export type Ep48DioramaProps = {
  frame: number;
  stageMode: Ep48StageMode;
  isTwistBooth?: boolean;
  wheelAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Sepia station-alley quick-photo booth: tariff placard + vintage box camera, brass lens, flash reflector & film-reel wheel. */
const HeroPhotoBooth48Prop: React.FC<{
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
  const baseTex = useMemo(() => getPhotoBoard48Texture(false), []);
  const twistTex = useMemo(() => getPhotoBoard48Texture(true), []);
  const reelTex = useMemo(() => getFilmReel48Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.86, 0.82, 0.50, 3, 0.018);
    const boardFrameGeo = new RoundedBoxGeometry(0.42, 0.34, 0.05, 3, 0.012);
    const camBoxGeo = new RoundedBoxGeometry(0.24, 0.22, 0.20, 3, 0.014);
    return { deskGeo, boardFrameGeo, camBoxGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Warm Sepia Wooden Stall Counter (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#23160c" roughness={0.85} metalness={0.14} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Amber-Sepia Front Counter Trim */}
      <mesh position={[0, 0.78, 0.254]}>
        <boxGeometry args={[0.84, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistBooth ? "#dc2626" : "#d97706"} roughness={0.55} metalness={0.35} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Tariff Placard (x = -0.20, max y = 1.23) */}
      <mesh geometry={geos.boardFrameGeo} position={[-0.20, 1.06, -0.04]} castShadow>
        <meshStandardMaterial color="#160d06" roughness={0.76} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.20, 1.06, -0.012]}>
        <planeGeometry args={[0.37, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistBooth ? "#ef4444" : "#d97706"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistBooth ? 0.64 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Vintage Brass & Wood Box Camera + Flash Dish + Film Reel Wheel (x <= +0.34, y <= 1.26) */}
      <mesh position={[0.15, 0.85, 0.0]} castShadow>
        <boxGeometry args={[0.28, 0.06, 0.20]} />
        <meshStandardMaterial color="#1c1917" roughness={0.72} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh geometry={geos.camBoxGeo} position={[0.15, 0.99, 0.0]} castShadow>
        <meshStandardMaterial color="#451a03" roughness={0.58} metalness={0.28} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Brass Lens Barrel */}
      <mesh position={[0.15, 0.99, 0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.056, 0.064, 0.075, 20]} />
        <meshStandardMaterial color="#b45309" roughness={0.38} metalness={0.72} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Camera Glass Eye */}
      <mesh position={[0.15, 0.99, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.042, 0.042, 0.01, 20]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#bae6fd"}
          emissive={isTwistBooth ? "#ef4444" : "#f59e0b"}
          emissiveIntensity={(isTwistBooth ? 1.5 : 0.55) * opacity}
          roughness={0.2}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Top Flash Reflector Dish (top y ~ 1.21 <= 1.26) */}
      <mesh position={[0.09, 1.15, 0.03]}>
        <cylinderGeometry args={[0.062, 0.025, 0.045, 16]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#fde68a"}
          emissive={isTwistBooth ? "#ef4444" : "#fbbf24"}
          emissiveIntensity={(isTwistBooth ? 1.8 : 0.8) * opacity * flickerMul}
          roughness={0.35}
          metalness={0.4}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Protruding Developing Portrait Print */}
      <mesh position={[0.12, 0.885, 0.15]} rotation={[-0.20, 0, 0]}>
        <boxGeometry args={[0.11, 0.006, 0.085]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#dc2626" : "#f5f5f4"}
          emissive={isTwistBooth ? "#991b1b" : "#000000"}
          emissiveIntensity={isTwistBooth ? 0.52 * opacity : 0}
          roughness={0.84}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Rotating Film Reel Crank Wheel (center x=0.23, radius 0.10 -> max x = 0.33 <= +0.34) */}
      <group position={[0.23, 1.01, 0.108]} rotation={[0, 0, wheelAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.102, 0.102, 0.024, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.68} metalness={0.45} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <circleGeometry args={[0.094, 24]} />
          <meshStandardMaterial
            map={reelTex}
            color={isTwistBooth ? "#f87171" : "#fbbf24"}
            emissive={isTwistBooth ? "#ef4444" : "#d97706"}
            emissiveMap={reelTex}
            emissiveIntensity={(isTwistBooth ? 0.72 : 0.38) * opacity}
            roughness={0.66}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Left Hanging Tungsten Bulb strictly clear of left placard edge (-0.41) */}
      <mesh position={[-0.46, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#fde68a"}
          emissive={isTwistBooth ? "#ef4444" : "#d97706"}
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

export const Ep48Diorama: React.FC<Ep48DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  wheelAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P4_SEPIA_NOIR;
  const groundTex = useMemo(() => getSepiaStationPaving48Texture(3, 6), []);
  const baseSignTex = useMemo(() => getPhotoSign48Texture(false), []);
  const twistSignTex = useMemo(() => getPhotoSign48Texture(true), []);
  const receiptTex = useMemo(() => getPhotoReceipt48Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistBooth ? 0.72 + 0.28 * Math.sin(frame * 0.62) : 1;
  const relicOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#fde68a" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.84} />
        </mesh>

        {/* Station Alley Brick Pillars & Old Shed Silhouettes */}
        {[
          [-1.22, -0.5],
          [-1.22, -2.2],
          [1.22, -0.5],
          [1.22, -2.2],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.0, pz]} castShadow>
            <boxGeometry args={[0.16, 2.0, 0.16]} />
            <meshStandardMaterial color="#23160c" roughness={0.88} />
          </mesh>
        ))}
        <mesh position={[-2.6, 1.9, -9.2]}>
          <boxGeometry args={[2.0, 3.8, 1.4]} />
          <meshStandardMaterial color="#0d0805" roughness={0.94} />
        </mesh>
        <mesh position={[2.6, 2.1, -9.6]}>
          <boxGeometry args={[1.9, 4.2, 1.4]} />
          <meshStandardMaterial color="#0d0805" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.36, 0, -2.15]} rotationY={0.18} lightColor="#d97706" beamOpacity={0.11} lightIntensity={2.1} />
        <StreetLampProp position={[1.36, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#92400e" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Sepia Station Alley Photo Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#23160c" roughness={0.82} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#23160c" roughness={0.82} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#160d06" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#d97706"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.36}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroPhotoBooth48Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          wheelAngle={wheelAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Crimson Portrait Print & Broken Brass Film Spool Left on Paving in Scene 6 */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.014, -0.78]}>
            <mesh position={[0.03, 0.009, 0.04]} rotation={[Math.PI / 2, 0, 0.25]} castShadow>
              <cylinderGeometry args={[0.026, 0.026, 0.018, 14]} />
              <meshStandardMaterial color="#b45309" roughness={0.45} metalness={0.6} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.02, 0.002, -0.05]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.09, 0.12]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#d97706" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#fbbf24" opacity={0.12 + clampedVanish * 0.07} />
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
          folderColor="#23160c"
          waxSeal={true}
        />
      </group>
    </>
  );
};
