import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import { DriftingFogLayers, OUTDOOR_PALETTES, VolumetricLightCone } from "./OutdoorAtmosphere";
import {
  getCarriage04PlateTexture,
  getStationBoardTexture,
  getStationTileTexture,
  getTrainTicket13Texture,
} from "./outdoorTextures";

export type Ep13StageMode = "station" | "macro_ticket";

export type Ep13DioramaProps = {
  frame: number;
  stageMode: Ep13StageMode;
  doorOpenProgress?: number;
  boardTwist?: boolean;
  neonIntensity?: number;
};

export const Ep13Diorama: React.FC<Ep13DioramaProps> = ({
  frame,
  stageMode,
  doorOpenProgress = 0.85,
  boardTwist = false,
  neonIntensity = 1.9,
}) => {
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;
  const tileTex = useMemo(() => getStationTileTexture(2, 6), []);
  const boardNormalTex = useMemo(() => getStationBoardTexture("normal"), []);
  const boardTwistTex = useMemo(() => getStationBoardTexture("twist"), []);
  const plate04Tex = useMemo(() => getCarriage04PlateTexture(), []);
  const ticketTex = useMemo(() => getTrainTicket13Texture(), []);

  const geos = useMemo(() => {
    const carriageBodyGeo = new RoundedBoxGeometry(1.3, 2.55, 6.2, 4, 0.08);
    const doorLeafGeo = new RoundedBoxGeometry(0.06, 1.88, 0.92, 3, 0.015);
    const boardBoxGeo = new RoundedBoxGeometry(1.18, 0.56, 0.08, 3, 0.015);
    const plateGeo = new RoundedBoxGeometry(0.03, 0.22, 0.68, 2, 0.008);
    const trayGeo = new RoundedBoxGeometry(0.68, 0.03, 0.54, 3, 0.01);
    const puncherGeo = new RoundedBoxGeometry(0.08, 0.04, 0.16, 3, 0.01);
    return { carriageBodyGeo, doorLeafGeo, boardBoxGeo, plateGeo, trayGeo, puncherGeo };
  }, []);

  // Deterministic subtle ceiling neon flicker
  const flicker =
    (frame % 79 >= 22 && frame % 79 <= 24) || (frame % 113 >= 61 && frame % 113 <= 63)
      ? 0.45
      : 1.0;

  const isMacro = stageMode === "macro_ticket";
  const doorSlideZ = Math.max(0, Math.min(1, doorOpenProgress)) * 0.78;

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#b7e4df" />
      <directionalLight
        position={[1.6, 3.8, 2.4]}
        intensity={palette.fillIntensity}
        color={palette.fillColor}
      />
      <directionalLight
        position={[-2.0, 4.0, -3.2]}
        intensity={palette.rimIntensity}
        color={palette.rimColor}
      />

      {/* MAIN STATION PLATFORM & GERBONG 04 */}
      <group visible={!isMacro}>
        {/* Tiled Station Platform Ground */}
        <mesh position={[0.45, 0, -1.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[2.9, 13.5]} />
          <meshStandardMaterial map={tileTex} roughness={0.34} metalness={0.08} />
        </mesh>

        {/* Concrete Platform Skirt Drop Left Track */}
        <mesh position={[-1.02, -0.35, -1.6]} receiveShadow>
          <boxGeometry args={[0.14, 0.7, 13.5]} />
          <meshStandardMaterial color="#15201e" roughness={0.85} />
        </mesh>

        {/* Steel Rail Tracks Below Left Platform Edge */}
        {[-1.55, -2.05].map((rx, idx) => (
          <mesh key={idx} position={[rx, -0.58, -1.6]}>
            <boxGeometry args={[0.06, 0.06, 13.5]} />
            <meshStandardMaterial color="#475569" roughness={0.38} metalness={0.85} />
          </mesh>
        ))}

        {/* Overhead Station Concrete Canopy & Steel Pillars (Strictly outside center x=-0.7..+0.7 corridor) */}
        <mesh position={[0.45, 2.75, -1.6]} receiveShadow>
          <boxGeometry args={[3.1, 0.14, 13.2]} />
          <meshStandardMaterial color="#0b1716" roughness={0.8} metalness={0.22} />
        </mesh>
        {[-4.2, -1.5, 1.2].map((pz, idx) => (
          <mesh key={idx} position={[1.05, 1.38, pz]} castShadow>
            <cylinderGeometry args={[0.075, 0.085, 2.72, 14]} />
            <meshStandardMaterial color="#1a2c29" roughness={0.55} metalness={0.5} />
          </mesh>
        ))}

        {/* Flickering Teal Fluorescent Ceiling Fixtures */}
        {[-3.4, -0.7, 1.6].map((lz, idx) => (
          <group key={idx} position={[0.08, 2.64, lz]}>
            <mesh>
              <boxGeometry args={[0.72, 0.04, 0.1]} />
              <meshStandardMaterial color="#111827" roughness={0.5} metalness={0.7} />
            </mesh>
            <mesh position={[0, -0.025, 0]}>
              <boxGeometry args={[0.64, 0.02, 0.06]} />
              <meshStandardMaterial
                color="#99f6e4"
                emissive="#99f6e4"
                emissiveIntensity={(idx === 1 ? flicker : 1.0) * 1.9}
                roughness={0.3}
              />
            </mesh>
            {neonIntensity > 0 && (
              <pointLight
                position={[0, -0.18, 0]}
                color="#99f6e4"
                intensity={neonIntensity * (idx === 1 ? flicker : 0.9)}
                distance={5.5}
                decay={1.2}
                castShadow={idx === 1}
              />
            )}
          </group>
        ))}

        {/* Suspended LED Station Board ("Normal" vs "Gerbong 04 Menunggu 1 Penumpang") */}
        <group position={[-0.04, 2.08, -2.55]}>
          {[-0.38, 0.38].map((sx, idx) => (
            <mesh key={idx} position={[sx, 0.42, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.56, 8]} />
              <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.85} />
            </mesh>
          ))}
          <mesh geometry={geos.boardBoxGeo} castShadow>
            <meshStandardMaterial color="#0f172a" roughness={0.42} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[1.1, 0.49]} />
            <meshStandardMaterial
              map={boardTwist ? boardTwistTex : boardNormalTex}
              emissive={boardTwist ? "#fca5a5" : "#5eead4"}
              emissiveMap={boardTwist ? boardTwistTex : boardNormalTex}
              emissiveIntensity={boardTwist ? 0.62 : 0.46}
              roughness={0.84}
            />
          </mesh>
        </group>

        {/* Stainless Ticket Turnstile Gate at Back Platform (-3.8) */}
        <group position={[-0.08, 0, -3.95]}>
          {[-0.36, 0.36].map((tx, idx) => (
            <mesh key={idx} position={[tx, 0.48, 0]} castShadow>
              <boxGeometry args={[0.14, 0.96, 0.72]} />
              <meshStandardMaterial color="#334155" roughness={0.36} metalness={0.82} />
            </mesh>
          ))}
          <mesh position={[-0.12, 0.64, 0.08]} rotation={[0, 0, -0.35]}>
            <cylinderGeometry args={[0.014, 0.014, 0.42, 8]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.28} metalness={0.9} />
          </mesh>
        </group>

        {/* Multi-Part 3D Train Carriage 04 on Left Track (facing +X onto platform) */}
        <group position={[-1.62, 1.05, -0.85]}>
          {/* Dark Brushed Steel Carriage Body */}
          <mesh geometry={geos.carriageBodyGeo} castShadow receiveShadow>
            <meshStandardMaterial color="#162426" roughness={0.44} metalness={0.72} />
          </mesh>
          {/* Corrugated Metallic Side Accent Stripe */}
          <mesh position={[0.66, -0.25, 0]}>
            <boxGeometry args={[0.02, 0.16, 6.08]} />
            <meshStandardMaterial color="#b45309" roughness={0.4} metalness={0.75} />
          </mesh>

          {/* GERBONG 04 Nameplate Above Sliding Door */}
          <mesh geometry={geos.plateGeo} position={[0.66, 0.88, 0.15]}>
            <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.75} />
          </mesh>
          <mesh position={[0.678, 0.88, 0.15]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.64, 0.19]} />
            <meshStandardMaterial
              map={plate04Tex}
              emissive="#99f6e4"
              emissiveMap={plate04Tex}
              emissiveIntensity={0.42}
              roughness={0.82}
            />
          </mesh>

          {/* Sliding Steel Door Cavity + Animated Leaf */}
          <mesh position={[0.62, -0.24, 0.15]}>
            <boxGeometry args={[0.08, 1.88, 0.94]} />
            <meshStandardMaterial color="#040808" roughness={0.9} />
          </mesh>
          <mesh
            geometry={geos.doorLeafGeo}
            position={[0.645, -0.24, 0.15 + doorSlideZ]}
            castShadow
          >
            <meshStandardMaterial color="#1f3133" roughness={0.38} metalness={0.78} />
          </mesh>
          {/* Door Window Slit */}
          <mesh position={[0.678, 0.05, 0.15 + doorSlideZ]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.32, 0.56]} />
            <meshStandardMaterial color="#102224" roughness={0.22} metalness={0.35} />
          </mesh>

          {/* Carriage Side Windows (z = 1.38 and z = -1.18) with Dim Amber Interior & Still Seated Silhouettes */}
          {[1.38, -1.18].map((wz, wi) => (
            <group key={wi} position={[0.65, 0.18, wz]}>
              <mesh>
                <boxGeometry args={[0.04, 0.72, 1.05]} />
                <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.82} />
              </mesh>
              <mesh position={[0.022, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[0.96, 0.62]} />
                <meshStandardMaterial
                  color="#162e2c"
                  emissive="#1e3a38"
                  emissiveIntensity={0.45}
                  roughness={0.25}
                  metalness={0.2}
                />
              </mesh>
              {/* Eerie Back-Facing Passenger Silhouettes Visible Through Glass */}
              {[-0.22, 0.22].map((pz, pi) => (
                <group key={pi} position={[0.015, -0.1, pz]}>
                  <mesh position={[0, 0.14, 0]}>
                    <sphereGeometry args={[0.1, 10, 8]} />
                    <meshStandardMaterial color="#050809" roughness={0.95} />
                  </mesh>
                  <mesh position={[0, -0.06, 0]}>
                    <boxGeometry args={[0.04, 0.24, 0.22]} />
                    <meshStandardMaterial color="#050809" roughness={0.95} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
        </group>

        {/* Cold Teal Drifting Station Haze */}
        <DriftingFogLayers frame={frame} color="#99f6e4" opacity={0.14} />
      </group>

      {/* DEDICATED MACRO STAGE: Crimson-Sealed 2014 Gerbong 04 Ticket + Brass Ticket Clipper */}
      <group visible={isMacro}>
        <pointLight
          position={[0.36, 1.56, 1.35]}
          color="#99f6e4"
          intensity={2.2}
          distance={4.6}
          decay={1.2}
        />
        <VolumetricLightCone
          position={[0.25, 1.36, 0.68]}
          rotation={[-Math.PI / 2 - 0.18, 0, 0.2]}
          color="#99f6e4"
          height={1.45}
          topRadius={0.04}
          bottomRadius={0.42}
          opacity={0.09}
        />

        {/* Weathered Steel Inspection Tray */}
        <mesh
          geometry={geos.trayGeo}
          position={[0, 0.72, -0.02]}
          rotation={[0.08, -0.08, 0]}
          receiveShadow
        >
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.72} />
        </mesh>

        {/* 3D Brass Ticket Clipper beside Ticket */}
        <group position={[-0.23, 0.76, 0.08]} rotation={[0.1, 0.42, 0.04]}>
          <mesh geometry={geos.puncherGeo} castShadow>
            <meshStandardMaterial color="#b45309" roughness={0.32} metalness={0.86} />
          </mesh>
          <mesh position={[0, 0.015, -0.06]} castShadow>
            <boxGeometry args={[0.09, 0.025, 0.05]} />
            <meshStandardMaterial color="#d97706" roughness={0.28} metalness={0.88} />
          </mesh>
        </group>

        {/* Crimson-Sealed Gerbong 04 Archival Ticket */}
        <LayeredDocumentProp
          texture={ticketTex}
          position={[0.02, 1.04, 0.10]}
          rotation={[-0.1, 0.05, -0.02]}
          width={0.34}
          height={0.43}
          folderColor="#1c2726"
          waxSeal={true}
        />
      </group>
    </>
  );
};
