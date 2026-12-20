import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getKeyBoard38Texture,
  getKeyBoothSign38Texture,
  getKeyGrinder38Texture,
  getKeyReceipt38Texture,
  getKeyRoad38Texture,
} from "./outdoorTextures";

export type Ep38StageMode = "booth" | "macro_receipt";

export type Ep38DioramaProps = {
  frame: number;
  stageMode: Ep38StageMode;
  isTwistBooth?: boolean;
  grinderAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Timber roadside key-duplication booth: sepia tariff placard + spinning brass grinder wheel & key pegboard. */
const HeroKeyBooth38Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistBooth?: boolean;
  grinderAngle?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistBooth = false,
  grinderAngle = 0,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getKeyBoard38Texture(false), []);
  const twistTex = useMemo(() => getKeyBoard38Texture(true), []);
  const wheelTex = useMemo(() => getKeyGrinder38Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.86, 0.82, 0.50, 3, 0.018);
    const boardFrameGeo = new RoundedBoxGeometry(0.42, 0.34, 0.05, 3, 0.012);
    const grinderMotorGeo = new RoundedBoxGeometry(0.30, 0.34, 0.24, 3, 0.016);
    const pegboardGeo = new RoundedBoxGeometry(0.34, 0.20, 0.04, 2, 0.010);
    return { deskGeo, boardFrameGeo, grinderMotorGeo, pegboardGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Timber Stall Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#24160b" roughness={0.86} metalness={0.14} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Warm Brass Front Trim Strip */}
      <mesh position={[0, 0.78, 0.254]}>
        <boxGeometry args={[0.84, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistBooth ? "#dc2626" : "#d97706"} roughness={0.58} metalness={0.35} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left-Aligned Pegboard With Hanging Brass Keys (keeps right keeper sightline clear) */}
      <mesh geometry={geos.pegboardGeo} position={[-0.18, 1.40, -0.08]} castShadow>
        <meshStandardMaterial color="#180f07" roughness={0.88} transparent={transparent} opacity={opacity} />
      </mesh>
      {[-0.28, -0.18, -0.08].map((kx, idx) => (
        <mesh key={idx} position={[kx, 1.39 + (idx % 2 === 0 ? 0.015 : -0.015), -0.052]} rotation={[0, 0, Math.sin(grinderAngle * 0.2 + idx) * (isTwistBooth ? 0.22 : 0.03)]}>
          <boxGeometry args={[0.026, 0.10, 0.014]} />
          <meshStandardMaterial color="#d4a024" roughness={0.46} metalness={0.65} transparent={transparent} opacity={opacity} />
        </mesh>
      ))}

      {/* Left Tariff Placard (x = -0.20) */}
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

      {/* Right Key-Cutting Motor + Spinning Grinder Wheel (x = +0.18, max x <= +0.32) */}
      <mesh geometry={geos.grinderMotorGeo} position={[0.18, 0.99, 0.0]} castShadow>
        <meshStandardMaterial color="#3b2f24" roughness={0.72} metalness={0.35} transparent={transparent} opacity={opacity} />
      </mesh>
      <group position={[0.18, 1.03, 0.128]} rotation={[0, 0, grinderAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.135, 0.135, 0.026, 24]} />
          <meshStandardMaterial color="#1c1917" roughness={0.70} metalness={0.35} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <circleGeometry args={[0.124, 24]} />
          <meshStandardMaterial
            map={wheelTex}
            color={isTwistBooth ? "#f87171" : "#fbbf24"}
            emissive={isTwistBooth ? "#ef4444" : "#d97706"}
            emissiveMap={wheelTex}
            emissiveIntensity={(isTwistBooth ? 0.68 : 0.36) * opacity}
            roughness={0.68}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>
      {/* Brass Key Vise Clamp Above Motor */}
      <mesh position={[0.18, 1.20, 0.06]}>
        <boxGeometry args={[0.12, 0.06, 0.08]} />
        <meshStandardMaterial color="#a16207" roughness={0.55} metalness={0.55} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Hanging Tungsten Bulb */}
      <mesh position={[-0.41, 1.38, 0.08]}>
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

export const Ep38Diorama: React.FC<Ep38DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  grinderAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P4_SEPIA_NOIR;
  const groundTex = useMemo(() => getKeyRoad38Texture(3, 6), []);
  const baseSignTex = useMemo(() => getKeyBoothSign38Texture(false), []);
  const twistSignTex = useMemo(() => getKeyBoothSign38Texture(true), []);
  const receiptTex = useMemo(() => getKeyReceipt38Texture(), []);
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

        {/* Old Timber Roadside Fence & Distant Shophouse Silhouettes */}
        {[
          [-1.16, -0.5],
          [-1.16, -2.1],
          [1.16, -0.5],
          [1.16, -2.1],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.0, pz]} castShadow>
            <boxGeometry args={[0.08, 2.0, 0.08]} />
            <meshStandardMaterial color="#1f140b" roughness={0.84} />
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

        {/* Overhead Roadside Key Booth Sign (y = 2.18) */}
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

        <HeroKeyBooth38Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          grinderAngle={grinderAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Cold Brass Key & Red Nota Left on Asphalt in Scene 6 */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.012, -0.78]}>
            <mesh position={[0, 0.005, 0.02]} rotation={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.026, 0.026, 0.007, 14]} />
              <meshStandardMaterial color="#b45309" roughness={0.56} metalness={0.6} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[0.045, 0.005, 0.045]} rotation={[0, 0.45, 0]}>
              <boxGeometry args={[0.075, 0.006, 0.016]} />
              <meshStandardMaterial color="#b45309" roughness={0.56} metalness={0.6} transparent opacity={relicOpacity} />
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
