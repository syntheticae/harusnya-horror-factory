import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getLockerPanel28Texture,
  getLockerTicket28Texture,
  getTerminalSign28Texture,
  getWetAsphaltTexture,
} from "./outdoorTextures";

export type Ep28StageMode = "terminal" | "macro_ticket";

export type Ep28DioramaProps = {
  frame: number;
  stageMode: Ep28StageMode;
  isTwistLocker?: boolean;
  doorOpenProgress?: number;
  isTwistSign?: boolean;
};

/** Grounded 2x2 Steel Coin Locker Bank (#13 has real hinged steel door revealing doubled cash bundles). */
const HeroLockerBank28Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistLocker?: boolean;
  doorOpenProgress?: number;
}> = ({ position = [0, 0, 0], rotationY = 0, isTwistLocker = false, doorOpenProgress = 0 }) => {
  const basePanelTex = useMemo(() => getLockerPanel28Texture(false), []);
  const twistPanelTex = useMemo(() => getLockerPanel28Texture(true), []);
  const geos = useMemo(() => {
    const curbGeo = new RoundedBoxGeometry(0.98, 0.12, 0.48, 2, 0.014);
    const bodyGeo = new RoundedBoxGeometry(0.90, 1.32, 0.40, 3, 0.016);
    const collarGeo = new RoundedBoxGeometry(0.41, 0.60, 0.048, 2, 0.008);
    const doorGeo = new RoundedBoxGeometry(0.38, 0.56, 0.024, 2, 0.006);
    const bundleGeo = new RoundedBoxGeometry(0.14, 0.048, 0.028, 2, 0.006);
    return { curbGeo, bodyGeo, collarGeo, doorGeo, bundleGeo };
  }, []);

  const clampedDoor = Math.max(0, Math.min(1, doorOpenProgress));
  const doorAngleY = clampedDoor * 1.48;
  const activeTex = isTwistLocker ? twistPanelTex : basePanelTex;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Concrete Plinth Curb */}
      <mesh geometry={geos.curbGeo} position={[0, 0.06, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.86} />
      </mesh>
      {/* Steel Locker Cabinet Shell (y = 0.12..1.44 <= 1.50, front at z = 0.18) */}
      <mesh geometry={geos.bodyGeo} position={[0, 0.78, -0.02]} castShadow receiveShadow>
        <meshStandardMaterial color="#1f2d2c" metalness={0.32} roughness={0.72} />
      </mesh>
      {/* Left Bay Control Display Plate Facing +Z */}
      <mesh position={[-0.22, 1.04, 0.184]}>
        <planeGeometry args={[0.38, 0.28]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistLocker ? "#ef4444" : "#2dd4bf"}
          emissiveMap={activeTex}
          emissiveIntensity={isTwistLocker ? 0.62 : 0.42}
          roughness={0.78}
        />
      </mesh>
      {/* Protruding Locker #13 Recess Collar Frame (depth z = 0.172..0.220) + Dark Interior Cavity */}
      <mesh geometry={geos.collarGeo} position={[0.21, 1.04, 0.194]} castShadow>
        <meshStandardMaterial color="#162221" metalness={0.35} roughness={0.74} />
      </mesh>
      <mesh position={[0.21, 1.04, 0.219]}>
        <planeGeometry args={[0.36, 0.52]} />
        <meshStandardMaterial color="#070c0b" roughness={0.92} />
      </mesh>
      {/* Cash Bundles Recessed Cleanly Behind Door Plane (z = 0.220..0.248 < door back 0.252) */}
      {clampedDoor > 0.06 && (
        <group position={[0.21, 0.86, 0.224]}>
          <mesh geometry={geos.bundleGeo} position={[-0.07, 0.04, 0.014]} castShadow>
            <meshStandardMaterial color="#dc2626" roughness={0.78} />
          </mesh>
          <mesh geometry={geos.bundleGeo} position={[0.07, 0.04, 0.014]} castShadow>
            <meshStandardMaterial color="#dc2626" roughness={0.78} />
          </mesh>
          <mesh geometry={geos.bundleGeo} position={[0.0, 0.09, 0.012]} castShadow>
            <meshStandardMaterial color="#991b1b" roughness={0.78} />
          </mesh>
          <pointLight position={[0, 0.20, 0.16]} color={isTwistLocker ? "#fca5a5" : "#5eead4"} intensity={0.55} distance={1.5} decay={1.2} />
        </group>
      )}
      {/* Hinged Steel Door for Locker #13 Seated Flush in Front of Cash (z = 0.264, back = 0.252) */}
      <group position={[0.40, 1.04, 0.264]} rotation={[0, doorAngleY, 0]}>
        <mesh geometry={geos.doorGeo} position={[-0.19, 0, 0]} castShadow>
          <meshStandardMaterial color="#2a3d3b" metalness={0.36} roughness={0.70} />
        </mesh>
        <mesh position={[-0.33, 0, 0.018]}>
          <boxGeometry args={[0.02, 0.09, 0.018]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.5} />
        </mesh>
      </group>
      {/* Top Buzzing Indicator Strip Above Cabinet */}
      <mesh position={[0, 1.46, 0.12]}>
        <boxGeometry args={[0.78, 0.036, 0.06]} />
        <meshStandardMaterial
          color={isTwistLocker ? "#fca5a5" : "#99f6e4"}
          emissive={isTwistLocker ? "#ef4444" : "#2dd4bf"}
          emissiveIntensity={1.5}
          roughness={0.3}
        />
      </mesh>
      <pointLight
        position={[0, 1.42, 0.24]}
        color={isTwistLocker ? "#ef4444" : "#5eead4"}
        intensity={1.65}
        distance={5.2}
        decay={1.2}
      />
    </group>
  );
};

export const Ep28Diorama: React.FC<Ep28DioramaProps> = ({
  frame,
  stageMode,
  isTwistLocker = false,
  doorOpenProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;
  const asphaltTex = useMemo(() => getWetAsphaltTexture(2, 6), []);
  const baseSignTex = useMemo(() => getTerminalSign28Texture(false), []);
  const twistSignTex = useMemo(() => getTerminalSign28Texture(true), []);
  const ticketTex = useMemo(() => getLockerTicket28Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_ticket";
  const stripColor = isTwistSign ? "#ef4444" : "#5eead4";

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#99f6e4" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Open-Air Concourse Ground Slab */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.42} metalness={0.22} />
        </mesh>

        {/* Flanking Concrete Concourse Columns (|x| = 1.10) + Overhead Fluorescent Bars */}
        {[
          [-1.10, -0.5],
          [-1.10, -2.0],
          [1.10, -0.5],
          [1.10, -2.0],
        ].map(([cx, cz], i) => (
          <mesh key={i} position={[cx, 1.4, cz]} castShadow>
            <boxGeometry args={[0.16, 2.8, 0.16]} />
            <meshStandardMaterial color="#182224" roughness={0.82} />
          </mesh>
        ))}

        {/* Overhead Open-Air Terminal Canopy Strip Beam (open rear horizon to bus bays) */}
        <mesh position={[0, 2.66, -1.25]}>
          <boxGeometry args={[2.36, 0.08, 1.9]} />
          <meshStandardMaterial color="#0f171a" roughness={0.86} />
        </mesh>
        <mesh position={[0, 2.60, -1.25]}>
          <boxGeometry args={[1.48, 0.03, 0.10]} />
          <meshStandardMaterial color={stripColor} emissive={stripColor} emissiveIntensity={1.65} roughness={0.28} />
        </mesh>

        {/* Distant Parked Bus Shelter Silhouette in Teal Fog */}
        <mesh position={[-1.4, 1.25, -8.5]}>
          <boxGeometry args={[1.6, 2.5, 4.2]} />
          <meshStandardMaterial color="#061211" roughness={0.92} />
        </mesh>
        <mesh position={[1.9, 1.45, -9.6]}>
          <boxGeometry args={[2.2, 2.9, 2.0]} />
          <meshStandardMaterial color="#061211" roughness={0.92} />
        </mesh>

        {/* Overhead Terminal Gate Sign Arch (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#182224" roughness={0.82} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#182224" roughness={0.82} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#091514" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#2dd4bf"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Hero Prop: Coin Locker Bank #13 */}
        <HeroLockerBank28Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistLocker={isTwistLocker}
          doorOpenProgress={doorOpenProgress}
        />

        <VolumetricLightCone position={[0, 1.5, -1.1]} color={stripColor} height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.06} />
        <DriftingFogLayers frame={frame} color="#5eead4" opacity={0.12} />
      </group>

      {/* DEDICATED MACRO STAGE: Wet Locker #13 Ticket ("GANTIKAN PENGHUNI LOKER") */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#99f6e4" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={ticketTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#091a18"
          waxSeal={true}
        />
      </group>
    </>
  );
};
