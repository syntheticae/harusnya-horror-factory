import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  MoonBackdrop,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getBridgeDeck35Texture,
  getBridgeSign35Texture,
  getTollBoard35Texture,
  getTollVoucher35Texture,
} from "./outdoorTextures";

export type Ep35StageMode = "bridge" | "macro_voucher";

export type Ep35DioramaProps = {
  frame: number;
  stageMode: Ep35StageMode;
  isTwistToll?: boolean;
  gateAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Moonlight river-bridge toll counter: illuminated cashback screen + mechanical portal gate arm. */
const HeroBridgeToll35Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistToll?: boolean;
  gateAngle?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistToll = false,
  gateAngle = 0,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getTollBoard35Texture(false), []);
  const twistTex = useMemo(() => getTollBoard35Texture(true), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.94, 0.82, 0.52, 3, 0.018);
    const screenFrameGeo = new RoundedBoxGeometry(0.46, 0.34, 0.05, 3, 0.012);
    const gateBoxGeo = new RoundedBoxGeometry(0.24, 0.30, 0.22, 3, 0.014);
    return { deskGeo, screenFrameGeo, gateBoxGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistToll ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Slate-Concrete Toll Booth Counter Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#162133" roughness={0.86} metalness={0.22} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Reflective Moonlit Front Trim */}
      <mesh position={[0, 0.78, 0.264]}>
        <boxGeometry args={[0.92, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistToll ? "#dc2626" : "#38bdf8"} roughness={0.62} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Illuminated Toll Display (y = 1.12) */}
      <mesh geometry={geos.screenFrameGeo} position={[-0.22, 1.12, -0.04]} castShadow>
        <meshStandardMaterial color="#0f172a" roughness={0.72} metalness={0.30} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.22, 1.12, -0.012]}>
        <planeGeometry args={[0.41, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistToll ? "#ef4444" : "#38bdf8"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistToll ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Matte-Steel Barrier Motor Box + Hinged Mini Gate Arm */}
      <mesh geometry={geos.gateBoxGeo} position={[0.16, 0.97, 0.02]} castShadow>
        <meshStandardMaterial color="#334155" roughness={0.74} metalness={0.30} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[0.16, 1.15, 0.04]}>
        <cylinderGeometry args={[0.045, 0.055, 0.06, 12]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.70} metalness={0.30} transparent={transparent} opacity={opacity} />
      </mesh>
      <group position={[0.16, 1.02, 0.14]} rotation={[0, 0, gateAngle]}>
        <mesh position={[0.105, 0, 0]} castShadow>
          <boxGeometry args={[0.23, 0.042, 0.028]} />
          <meshStandardMaterial color={isTwistToll ? "#ef4444" : "#f8fafc"} roughness={0.55} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0.17, 0, 0.002]}>
          <boxGeometry args={[0.075, 0.045, 0.03]} />
          <meshStandardMaterial color="#dc2626" roughness={0.55} transparent={transparent} opacity={opacity} />
        </mesh>
      </group>

      {/* Left-Edge Bridge Lamp Bulb */}
      <mesh position={[-0.42, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistToll ? "#fca5a5" : "#dbeafe"}
          emissive={isTwistToll ? "#ef4444" : "#7dd3fc"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.36, 1.34, 0.14]}
        color={isTwistToll ? "#f87171" : "#7dd3fc"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep35Diorama: React.FC<Ep35DioramaProps> = ({
  frame,
  stageMode,
  isTwistToll = false,
  gateAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;
  const deckTex = useMemo(() => getBridgeDeck35Texture(3, 6), []);
  const baseSignTex = useMemo(() => getBridgeSign35Texture(false), []);
  const twistSignTex = useMemo(() => getBridgeSign35Texture(true), []);
  const voucherTex = useMemo(() => getTollVoucher35Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_voucher";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistToll ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const scrapOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#b8d4ff" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Concrete Bridge Deck & Dark River Mist Beyond */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={deckTex} roughness={0.84} />
        </mesh>

        {/* Left & Right Steel Bridge Guardrail Posts & Rails */}
        {[-1.22, 1.22].map((rx, sIdx) => (
          <group key={sIdx} position={[rx, 0, 0]}>
            {[-0.2, -1.6, -3.0, -4.4].map((pz, pIdx) => (
              <mesh key={pIdx} position={[0, 0.62, pz]} castShadow>
                <boxGeometry args={[0.075, 1.24, 0.075]} />
                <meshStandardMaterial color="#1e293b" roughness={0.78} metalness={0.28} />
              </mesh>
            ))}
            <mesh position={[0, 1.08, -2.3]} castShadow>
              <boxGeometry args={[0.06, 0.06, 4.6]} />
              <meshStandardMaterial color="#334155" roughness={0.76} metalness={0.30} />
            </mesh>
          </group>
        ))}

        {/* High Moonlight Backdrop + Distant Steel Bridge Arch Silhouettes */}
        <MoonBackdrop position={[-2.1, 4.95, -11.5]} moonRadius={0.58} color="#dbeafe" />
        <mesh position={[-2.3, 1.8, -9.4]}>
          <boxGeometry args={[1.4, 3.6, 1.1]} />
          <meshStandardMaterial color="#09111e" roughness={0.94} />
        </mesh>
        <mesh position={[2.3, 2.0, -9.8]}>
          <boxGeometry args={[1.5, 4.0, 1.1]} />
          <meshStandardMaterial color="#09111e" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#7dd3fc" beamOpacity={0.10} lightIntensity={2.1} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#b8d4ff" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Bridge Toll Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.80} metalness={0.25} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.80} metalness={0.25} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#0f172a" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#7dd3fc"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Hero Prop: Bridge Toll Counter + Locking Boom Gate */}
        <HeroBridgeToll35Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistToll={isTwistToll}
          gateAngle={gateAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Soaked River Voucher & Dark Silt Residue Left on Deck in Scene 6 */}
        {scrapOpacity > 0.02 && (
          <group position={[0.24, 0.012, -0.78]}>
            <mesh rotation={[-Math.PI / 2, 0, 0.36]}>
              <planeGeometry args={[0.20, 0.24]} />
              <meshStandardMaterial color="#1e293b" roughness={0.94} transparent opacity={scrapOpacity} />
            </mesh>
            <mesh position={[0.04, 0.004, -0.02]} rotation={[-Math.PI / 2, 0, -0.32]}>
              <planeGeometry args={[0.10, 0.14]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.90} transparent opacity={scrapOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#7dd3fc" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#94a3b8" opacity={0.14 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Wet Cashback Replacement Receipt */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#b8d4ff" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={voucherTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#0f172a"
          waxSeal={true}
        />
      </group>
    </>
  );
};
