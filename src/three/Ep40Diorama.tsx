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
  getCinemaBoard40Texture,
  getCinemaSign40Texture,
  getCinemaTicket40Texture,
  getFieldGrass40Texture,
  getFilmReel40Texture,
} from "./outdoorTextures";

export type Ep40StageMode = "booth" | "macro_ticket";

export type Ep40DioramaProps = {
  frame: number;
  stageMode: Ep40StageMode;
  isTwistBooth?: boolean;
  reelAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Moonlit outdoor layar tancap projector booth: ticket board + twin spinning 35mm film reels & beam lens. */
const HeroCinemaBooth40Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistBooth?: boolean;
  reelAngle?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistBooth = false,
  reelAngle = 0,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getCinemaBoard40Texture(false), []);
  const twistTex = useMemo(() => getCinemaBoard40Texture(true), []);
  const reelTex = useMemo(() => getFilmReel40Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.86, 0.82, 0.50, 3, 0.018);
    const boardFrameGeo = new RoundedBoxGeometry(0.42, 0.34, 0.05, 3, 0.012);
    const projectorBodyGeo = new RoundedBoxGeometry(0.28, 0.30, 0.24, 3, 0.016);
    return { deskGeo, boardFrameGeo, projectorBodyGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Ticket Booth Wooden Counter Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#0d1726" roughness={0.82} metalness={0.22} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Silver-Blue Front Trim */}
      <mesh position={[0, 0.78, 0.254]}>
        <boxGeometry args={[0.84, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistBooth ? "#dc2626" : "#60a5fa"} roughness={0.58} metalness={0.35} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Layar Tancap Prize Board (x = -0.20) */}
      <mesh geometry={geos.boardFrameGeo} position={[-0.20, 1.06, -0.04]} castShadow>
        <meshStandardMaterial color="#07101f" roughness={0.74} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.20, 1.06, -0.012]}>
        <planeGeometry args={[0.37, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistBooth ? "#ef4444" : "#93c5fd"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistBooth ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Vintage 35mm Projector + Twin Spinning Film Reels (max x <= +0.34) */}
      <mesh geometry={geos.projectorBodyGeo} position={[0.18, 0.97, 0.0]} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.68} metalness={0.38} transparent={transparent} opacity={opacity} />
      </mesh>
      {[
        [0.14, 1.24, 0.095],
        [0.25, 1.18, 0.085],
      ].map(([rx, ry, rad], idx) => (
        <group key={idx} position={[rx, ry, 0.13]} rotation={[0, 0, idx === 0 ? reelAngle : -reelAngle * 1.15]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[rad, rad, 0.022, 24]} />
            <meshStandardMaterial color="#0f172a" roughness={0.70} metalness={0.35} transparent={transparent} opacity={opacity} />
          </mesh>
          <mesh position={[0, 0, 0.013]}>
            <circleGeometry args={[rad - 0.008, 24]} />
            <meshStandardMaterial
              map={reelTex}
              color={isTwistBooth ? "#f87171" : "#bfdbfe"}
              emissive={isTwistBooth ? "#ef4444" : "#60a5fa"}
              emissiveMap={reelTex}
              emissiveIntensity={(isTwistBooth ? 0.68 : 0.36) * opacity}
              roughness={0.65}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
        </group>
      ))}
      {/* Glowing Projector Lens Barrel */}
      <mesh position={[0.18, 1.00, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.042, 0.052, 0.08, 14]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#e0f2fe"}
          emissive={isTwistBooth ? "#ef4444" : "#93c5fd"}
          emissiveIntensity={1.5 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Left Hanging Projector Lamp Bulb */}
      <mesh position={[-0.36, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#e0f2fe"}
          emissive={isTwistBooth ? "#ef4444" : "#93c5fd"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.30, 1.34, 0.16]}
        color={isTwistBooth ? "#f87171" : "#93c5fd"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep40Diorama: React.FC<Ep40DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  reelAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;
  const groundTex = useMemo(() => getFieldGrass40Texture(3, 6), []);
  const baseSignTex = useMemo(() => getCinemaSign40Texture(false), []);
  const twistSignTex = useMemo(() => getCinemaSign40Texture(true), []);
  const ticketTex = useMemo(() => getCinemaTicket40Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_ticket";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistBooth ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const relicOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#bae6fd" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        <MoonBackdrop position={[-1.4, 5.0, -7.8]} color="#cbd5e1" moonRadius={0.85} />

        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.86} />
        </mesh>

        {/* Field Wooden Posts & Right-Background Layar Tancap Outdoor Screen */}
        {[
          [-1.16, -0.5],
          [-1.16, -2.1],
          [1.16, -0.5],
          [1.16, -2.1],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.0, pz]} castShadow>
            <boxGeometry args={[0.08, 2.0, 0.08]} />
            <meshStandardMaterial color="#0f172a" roughness={0.84} />
          </mesh>
        ))}

        {/* Weathered Outdoor Layar Tancap Cloth Screen in Right Distance (keeps Moon clear at left-top) */}
        <group position={[2.2, 1.85, -6.8]} rotation={[0, -0.35, 0]}>
          <mesh position={[-1.05, 0, 0]}>
            <boxGeometry args={[0.10, 3.7, 0.10]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
          <mesh position={[1.05, 0, 0]}>
            <boxGeometry args={[0.10, 3.7, 0.10]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.45, 0.04]}>
            <planeGeometry args={[2.0, 1.35]} />
            <meshStandardMaterial
              color={isTwistBooth ? "#fee2e2" : "#cbd5e1"}
              emissive={isTwistBooth ? "#ef4444" : "#60a5fa"}
              emissiveIntensity={0.28 * yardOpacity}
              roughness={0.92}
              transparent={yardOpacity < 0.99}
              opacity={yardOpacity}
            />
          </mesh>
        </group>

        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#93c5fd" beamOpacity={0.10} lightIntensity={2.1} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#fbbf24" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Field Cinema Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#0f172a" roughness={0.80} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#0f172a" roughness={0.80} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#07101f" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#93c5fd"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroCinemaBooth40Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          reelAngle={reelAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Rolled 35mm Film Strip & Cold Red Ticket Stub Left on Grass in Scene 6 */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.014, -0.78]}>
            <mesh position={[0, 0.012, 0.02]}>
              <cylinderGeometry args={[0.042, 0.042, 0.018, 16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.45} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[0.04, 0.003, -0.02]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.09, 0.13]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#93c5fd" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#bae6fd" opacity={0.11 + clampedVanish * 0.06} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#dbeafe" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={ticketTex}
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
