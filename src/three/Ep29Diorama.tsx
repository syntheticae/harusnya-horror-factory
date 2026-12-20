import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getGoldSlip29Texture,
  getGoldTester29Texture,
  getHarborQuay29Texture,
  getHarborSign29Texture,
} from "./outdoorTextures";

export type Ep29StageMode = "harbor" | "macro_slip";

export type Ep29DioramaProps = {
  frame: number;
  stageMode: Ep29StageMode;
  isTwistCase?: boolean;
  caseVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Wooden harbor crate counter with open velvet chest, digital karat screen & 24K gold bars. */
const HeroGoldCase29Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistCase?: boolean;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistCase = false,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getGoldTester29Texture(false), []);
  const twistTex = useMemo(() => getGoldTester29Texture(true), []);
  const geos = useMemo(() => {
    const crateGeo = new RoundedBoxGeometry(0.92, 0.78, 0.56, 3, 0.018);
    const chestGeo = new RoundedBoxGeometry(0.46, 0.14, 0.34, 3, 0.014);
    const screenGeo = new RoundedBoxGeometry(0.46, 0.34, 0.05, 3, 0.012);
    const barGeo = new RoundedBoxGeometry(0.14, 0.042, 0.075, 2, 0.008);
    return { crateGeo, chestGeo, screenGeo, barGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistCase ? twistTex : baseTex;
  const transparent = opacity < 0.99;
  const barColor = isTwistCase ? "#1c1917" : "#f59e0b";
  const barMetal = isTwistCase ? 0.15 : 0.78;
  const barRough = isTwistCase ? 0.92 : 0.32;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Grounded Harbor Cargo Crate Table (y = 0..0.78) */}
      <mesh geometry={geos.crateGeo} position={[0, 0.39, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#3b2718" roughness={0.88} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Velvet Appraisal Chest Base on Crate (y = 0.78..0.92) */}
      <mesh geometry={geos.chestGeo} position={[0.16, 0.85, 0.08]} castShadow receiveShadow>
        <meshStandardMaterial color="#18181b" roughness={0.84} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Two 24K Gold Bars (darken/char black on twist) */}
      <mesh geometry={geos.barGeo} position={[0.08, 0.94, 0.10]} rotation={[0, 0.12, 0]} castShadow>
        <meshStandardMaterial color={barColor} metalness={barMetal} roughness={barRough} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh geometry={geos.barGeo} position={[0.24, 0.94, 0.06]} rotation={[0, -0.14, 0]} castShadow>
        <meshStandardMaterial color={barColor} metalness={barMetal} roughness={barRough} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Backlit Digital Gold Tester Screen (top y = 1.41 <= 1.44) */}
      <mesh geometry={geos.screenGeo} position={[-0.22, 1.08, -0.06]} castShadow>
        <meshStandardMaterial color="#181226" roughness={0.70} metalness={0.32} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.22, 1.08, -0.032]}>
        <planeGeometry args={[0.41, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistCase ? "#ef4444" : "#fb923c"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistCase ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Left-Edge Stall Lantern (clear of right-side villain in OTS) */}
      <mesh position={[-0.42, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistCase ? "#fca5a5" : "#fed7aa"}
          emissive={isTwistCase ? "#ef4444" : "#fb923c"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.36, 1.34, 0.14]}
        color={isTwistCase ? "#f87171" : "#fb923c"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep29Diorama: React.FC<Ep29DioramaProps> = ({
  frame,
  stageMode,
  isTwistCase = false,
  caseVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P5_TWILIGHT_DUSK;
  const quayTex = useMemo(() => getHarborQuay29Texture(3, 6), []);
  const baseSignTex = useMemo(() => getHarborSign29Texture(false), []);
  const twistSignTex = useMemo(() => getHarborSign29Texture(true), []);
  const slipTex = useMemo(() => getGoldSlip29Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_slip";
  const clampedVanish = Math.max(0, Math.min(1, caseVanishProgress));
  const caseOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistCase ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const rustOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#fed7aa" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Twilight Stone Harbor Quay Ground */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={quayTex} roughness={0.78} metalness={0.14} />
        </mesh>

        {/* Flanking Iron Harbor Mooring Bollards (|x| = 1.08, center clear) */}
        {[
          [-1.08, -0.5],
          [-1.08, -2.0],
          [1.08, -0.5],
          [1.08, -2.0],
        ].map(([bx, bz], i) => (
          <mesh key={i} position={[bx, 0.24, bz]} castShadow>
            <cylinderGeometry args={[0.08, 0.11, 0.48, 12]} />
            <meshStandardMaterial color="#1f1b2e" roughness={0.76} metalness={0.45} />
          </mesh>
        ))}

        {/* Distant Harbor Crane & Warehouse Silhouettes in Dusk Mist */}
        <mesh position={[-2.4, 1.8, -9.2]}>
          <boxGeometry args={[2.0, 3.6, 2.2]} />
          <meshStandardMaterial color="#100c1c" roughness={0.94} />
        </mesh>
        <mesh position={[2.2, 2.1, -10.0]}>
          <boxGeometry args={[1.8, 4.2, 1.8]} />
          <meshStandardMaterial color="#100c1c" roughness={0.94} />
        </mesh>

        {/* Permanent Overhead Harbor Arch Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#231c35" roughness={0.82} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#231c35" roughness={0.82} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#140e24" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#fb923c"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Hero Prop: Gold Appraisal Chest & Scale */}
        <HeroGoldCase29Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistCase={isTwistCase}
          opacity={caseOpacity}
          flickerMul={flickerMul}
        />

        {/* Rusted Iron Bars Remaining on Quay Stone in Scene 6 */}
        {rustOpacity > 0.02 && (
          <group position={[0.24, 0.024, -0.78]}>
            <mesh position={[-0.06, 0, 0]} rotation={[0, 0.35, 0]} castShadow>
              <boxGeometry args={[0.14, 0.035, 0.06]} />
              <meshStandardMaterial color="#5c2818" roughness={0.92} transparent opacity={rustOpacity} />
            </mesh>
            <mesh position={[0.09, 0, -0.05]} rotation={[0, -0.45, 0]} castShadow>
              <boxGeometry args={[0.14, 0.035, 0.06]} />
              <meshStandardMaterial color="#451a0e" roughness={0.92} transparent opacity={rustOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#fb923c" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#a5b4fc" opacity={0.13 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Harbor Purchase Slip */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#fed7aa" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={slipTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#1e1b4b"
          waxSeal={true}
        />
      </group>
    </>
  );
};
