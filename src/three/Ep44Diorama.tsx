import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getCobblerBoard44Texture,
  getCobblerReceipt44Texture,
  getCobblerSign44Texture,
  getCobblerWheel44Texture,
  getCobblestonePlaza44Texture,
} from "./outdoorTextures";

export type Ep44StageMode = "booth" | "macro_receipt";

export type Ep44DioramaProps = {
  frame: number;
  stageMode: Ep44StageMode;
  isTwistBooth?: boolean;
  wheelAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Dusk twilight plaza cobbler booth: left tariff placard, right shoe-last anvil + spinning buffing wheel. */
const HeroCobblerStall44Prop: React.FC<{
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
  const baseTex = useMemo(() => getCobblerBoard44Texture(false), []);
  const twistTex = useMemo(() => getCobblerBoard44Texture(true), []);
  const wheelTex = useMemo(() => getCobblerWheel44Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.86, 0.82, 0.50, 3, 0.018);
    const boardFrameGeo = new RoundedBoxGeometry(0.42, 0.34, 0.05, 3, 0.012);
    const motorBaseGeo = new RoundedBoxGeometry(0.30, 0.07, 0.20, 3, 0.010);
    return { deskGeo, boardFrameGeo, motorBaseGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;
  const hammerTap = Math.sin(wheelAngle * 1.1) * 0.022;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Wooden Twilight Cobbler Workbench Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1f172e" roughness={0.86} metalness={0.14} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Warm Amber-Orange Trim Strip */}
      <mesh position={[0, 0.78, 0.254]}>
        <boxGeometry args={[0.84, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistBooth ? "#dc2626" : "#fb923c"} roughness={0.58} metalness={0.35} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Tariff Placard (x = -0.20, max y = 1.23) */}
      <mesh geometry={geos.boardFrameGeo} position={[-0.20, 1.06, -0.04]} castShadow>
        <meshStandardMaterial color="#140f21" roughness={0.76} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.20, 1.06, -0.012]}>
        <planeGeometry args={[0.37, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistBooth ? "#ef4444" : "#fb923c"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistBooth ? 0.64 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Cobbler Anvil Last + Buffing Wheel + Brass Hammer (x <= +0.34, y <= 1.24) */}
      <mesh geometry={geos.motorBaseGeo} position={[0.17, 0.855, 0.0]} castShadow>
        <meshStandardMaterial color="#1e1b2e" roughness={0.62} metalness={0.55} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Iron Shoe-Last Anvil Stand */}
      <mesh position={[0.08, 0.94, 0.04]} castShadow>
        <cylinderGeometry args={[0.025, 0.042, 0.14, 14]} />
        <meshStandardMaterial color="#334155" roughness={0.52} metalness={0.65} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[0.08, 1.02, 0.05]} rotation={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.12, 0.042, 0.075]} />
        <meshStandardMaterial color="#475569" roughness={0.48} metalness={0.7} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Small Bobbing Cobbler Hammer Next to Last */}
      <mesh position={[0.08, 1.12 + hammerTap, 0.05]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.008, 0.008, 0.12, 8]} />
        <meshStandardMaterial color="#92400e" roughness={0.75} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[0.10, 1.17 + hammerTap, 0.05]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.065, 0.028, 0.028]} />
        <meshStandardMaterial color={isTwistBooth ? "#ef4444" : "#d97706"} roughness={0.44} metalness={0.7} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Buffing Motor Housing + Spinning Wheel (x <= +0.34, y <= 1.16) */}
      <mesh position={[0.23, 0.98, -0.02]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 0.14, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.55} transparent={transparent} opacity={opacity} />
      </mesh>
      <group position={[0.21, 1.03, 0.074]} rotation={[0, 0, wheelAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.115, 0.115, 0.026, 24]} />
          <meshStandardMaterial color="#111827" roughness={0.68} metalness={0.45} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <circleGeometry args={[0.106, 24]} />
          <meshStandardMaterial
            map={wheelTex}
            color={isTwistBooth ? "#f87171" : "#fb923c"}
            emissive={isTwistBooth ? "#ef4444" : "#ea580c"}
            emissiveMap={wheelTex}
            emissiveIntensity={(isTwistBooth ? 0.72 : 0.36) * opacity}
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
          color={isTwistBooth ? "#fca5a5" : "#fed7aa"}
          emissive={isTwistBooth ? "#ef4444" : "#fb923c"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.32, 1.34, 0.16]}
        color={isTwistBooth ? "#f87171" : "#fb923c"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep44Diorama: React.FC<Ep44DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  wheelAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P5_TWILIGHT_DUSK;
  const groundTex = useMemo(() => getCobblestonePlaza44Texture(3, 6), []);
  const baseSignTex = useMemo(() => getCobblerSign44Texture(false), []);
  const twistSignTex = useMemo(() => getCobblerSign44Texture(true), []);
  const receiptTex = useMemo(() => getCobblerReceipt44Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistBooth ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const relicOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#c7d2fe" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.82} />
        </mesh>

        {/* Plaza Perimeter Iron Bollards & Distant Dusk Town Hall Silhouettes */}
        {[
          [-1.22, -0.5],
          [-1.22, -2.2],
          [1.22, -0.5],
          [1.22, -2.2],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 0.52, pz]} castShadow>
            <cylinderGeometry args={[0.075, 0.095, 1.04, 12]} />
            <meshStandardMaterial color="#1e1b2e" roughness={0.82} metalness={0.35} />
          </mesh>
        ))}
        <mesh position={[-2.6, 2.0, -9.4]}>
          <boxGeometry args={[1.9, 4.0, 1.4]} />
          <meshStandardMaterial color="#0d0a18" roughness={0.94} />
        </mesh>
        <mesh position={[2.5, 2.2, -9.8]}>
          <boxGeometry args={[1.8, 4.4, 1.4]} />
          <meshStandardMaterial color="#0d0a18" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.36, 0, -2.15]} rotationY={0.18} lightColor="#fb923c" beamOpacity={0.10} lightIntensity={2.0} />
        <StreetLampProp position={[1.36, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#a5b4fc" beamOpacity={0.09} lightIntensity={1.7} />

        {/* Overhead Alun-Alun Cobbler Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1e1b2e" roughness={0.82} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1e1b2e" roughness={0.82} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#140f21" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#fb923c"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.36}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroCobblerStall44Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          wheelAngle={wheelAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Rusty Cobbler Hammer & Crimson Receipt Left on Cobblestone in Scene 6 */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.014, -0.78]}>
            <mesh position={[0, 0.014, 0.02]} rotation={[0, 0.4, Math.PI / 2]}>
              <cylinderGeometry args={[0.010, 0.010, 0.14, 8]} />
              <meshStandardMaterial color="#78350f" roughness={0.82} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[0.055, 0.018, 0.01]} rotation={[0, 0.4, 0]}>
              <boxGeometry args={[0.045, 0.028, 0.082]} />
              <meshStandardMaterial color="#991b1b" roughness={0.62} metalness={0.45} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.02, 0.002, -0.05]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.09, 0.13]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#a5b4fc" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#a5b4fc" opacity={0.12 + clampedVanish * 0.07} />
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
          folderColor="#1e1b2e"
          waxSeal={true}
        />
      </group>
    </>
  );
};
