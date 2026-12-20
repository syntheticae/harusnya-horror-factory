import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  RainParticles,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getBridgeWarningSignTexture,
  getBusStopSignTexture,
  getKm19LetterTexture,
  getWetAsphaltTexture,
} from "./outdoorTextures";

export type Ep11StageMode = "road" | "macro_evidence";

export type Ep11DioramaProps = {
  frame: number;
  stageMode: Ep11StageMode;
  rainCount?: number;
  hazardPulse?: number;
  lampIntensity?: number;
};

const TREE_POSTS: Array<{ x: number; z: number; h: number; lean: number }> = [
  { x: -1.85, z: -6.8, h: 3.4, lean: 0.08 },
  { x: 1.75, z: -6.2, h: 3.2, lean: -0.06 },
  { x: -1.9, z: -3.4, h: 3.6, lean: 0.05 },
  { x: 1.65, z: -2.6, h: 3.1, lean: -0.07 },
  { x: -1.8, z: -0.2, h: 3.3, lean: 0.04 },
  { x: 1.72, z: 0.5, h: 3.5, lean: -0.05 },
  { x: -1.85, z: 2.2, h: 3.2, lean: 0.06 },
  { x: 1.78, z: 2.8, h: 3.1, lean: -0.06 },
];

export const Ep11Diorama: React.FC<Ep11DioramaProps> = ({
  frame,
  stageMode,
  rainCount = 34,
  hazardPulse = 1.0,
  lampIntensity = 2.8,
}) => {
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;
  const asphaltTex = useMemo(() => getWetAsphaltTexture(1, 7), []);
  const halteSignTex = useMemo(() => getBusStopSignTexture(), []);
  const bridgeSignTex = useMemo(() => getBridgeWarningSignTexture(), []);
  const letterTex = useMemo(() => getKm19LetterTexture(), []);

  const geos = useMemo(() => {
    const barrierGeo = new RoundedBoxGeometry(1.12, 0.52, 0.28, 4, 0.04);
    const benchGeo = new RoundedBoxGeometry(1.25, 0.07, 0.34, 3, 0.018);
    const signBoardGeo = new RoundedBoxGeometry(0.96, 0.48, 0.04, 3, 0.01);
    return { barrierGeo, benchGeo, signBoardGeo };
  }, []);

  const isMacro = stageMode === "macro_evidence";

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#d6e2f0" />
      <directionalLight
        position={[1.8, 3.6, 2.6]}
        intensity={palette.fillIntensity}
        color={palette.fillColor}
      />
      <directionalLight
        position={[-2.2, 4.2, -3.5]}
        intensity={palette.rimIntensity}
        color={palette.rimColor}
      />

      {/* OUTDOOR RAINY ROAD & HALTE KILOMETER 19 */}
      <group visible={!isMacro}>
        {/* Wet Asphalt Road */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[2.8, 16.5]} />
          <meshStandardMaterial
            map={asphaltTex}
            roughness={0.24}
            metalness={0.14}
          />
        </mesh>

        {/* Concrete Curb & Raised Sidewalk Left */}
        <mesh position={[-1.7, 0.045, -2.5]} receiveShadow>
          <boxGeometry args={[0.92, 0.09, 16.5]} />
          <meshStandardMaterial color="#1f242c" roughness={0.84} />
        </mesh>

        {/* Roadside Dark Verge Right */}
        <mesh position={[2.25, 0.01, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.8, 16.5]} />
          <meshStandardMaterial color="#111612" roughness={0.95} />
        </mesh>

        {/* Halte Kilometer 19 Shelter (z = -4.5, Facing +Z down road) */}
        <group position={[-0.45, 0, -4.5]}>
          {/* Steel Shelter Base Pad */}
          <mesh position={[0, 0.055, 0]} receiveShadow>
            <boxGeometry args={[1.65, 0.11, 0.95]} />
            <meshStandardMaterial color="#272e38" roughness={0.78} />
          </mesh>

          {/* Back Frame & Slatted Steel Posts */}
          {[-0.72, 0.72].map((px, i) => (
            <mesh key={i} position={[px, 1.15, -0.34]} castShadow>
              <cylinderGeometry args={[0.038, 0.042, 2.22, 12]} />
              <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.8} />
            </mesh>
          ))}

          {/* Shelter Roof */}
          <mesh position={[0, 2.28, -0.02]} rotation={[0.1, 0, 0]} castShadow>
            <boxGeometry args={[1.76, 0.07, 1.12]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.75} />
          </mesh>

          {/* Back Weathered Glass Partition */}
          <mesh position={[0, 1.25, -0.34]}>
            <boxGeometry args={[1.38, 1.65, 0.025]} />
            <meshPhysicalMaterial
              color="#94a3b8"
              transparent
              opacity={0.26}
              roughness={0.2}
              metalness={0.1}
            />
          </mesh>

          {/* Illuminated HALTE KM 19 Nameplate */}
          <group position={[0, 1.98, 0.14]}>
            <mesh geometry={geos.signBoardGeo} castShadow>
              <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.023]}>
              <planeGeometry args={[0.88, 0.42]} />
              <meshStandardMaterial
                map={halteSignTex}
                emissive="#f59e0b"
                emissiveMap={halteSignTex}
                emissiveIntensity={0.48}
                roughness={0.82}
              />
            </mesh>
          </group>

          {/* Shelter Bench */}
          <mesh geometry={geos.benchGeo} position={[0, 0.48, -0.14]} castShadow receiveShadow>
            <meshStandardMaterial color="#475569" roughness={0.55} metalness={0.65} />
          </mesh>
          {[-0.45, 0.45].map((lx, i) => (
            <mesh key={i} position={[lx, 0.25, -0.14]} castShadow>
              <boxGeometry args={[0.06, 0.42, 0.24]} />
              <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.8} />
            </mesh>
          ))}
        </group>

        {/* Active Amber StreetLamp Lighting Halte KM 19 */}
        <StreetLampProp
          position={[-1.28, 0, -4.15]}
          lightColor={palette.keyColor}
          lightIntensity={lampIntensity}
          beamOpacity={0.12}
          castShadow
        />

        {/* Dead/Dark StreetLamps Ahead ("Lampu jalannya mati semua") */}
        <StreetLampProp
          position={[-1.28, 0, -0.8]}
          lightColor="#475569"
          lightIntensity={0}
          beamOpacity={0}
        />
        <StreetLampProp
          position={[-1.28, 0, 1.9]}
          lightColor="#475569"
          lightIntensity={0}
          beamOpacity={0}
        />

        {/* Concrete Road Closure Barricade & Warning Sign Ahead (placed cleanly at z = +1.65 facing +Z for final pullback) */}
        <group position={[-0.50, 0, 1.65]} rotation={[0, 0.28, 0]}>
          <mesh geometry={geos.barrierGeo} scale={[0.82, 0.85, 0.85]} position={[0, 0.22, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#374151" roughness={0.82} />
          </mesh>
          {/* Steel Sign Post & Hazard Board */}
          <mesh position={[0, 0.78, 0]} castShadow>
            <cylinderGeometry args={[0.025, 0.028, 1.15, 10]} />
            <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.82} />
          </mesh>
          <group position={[0, 1.12, 0.04]}>
            <mesh geometry={geos.signBoardGeo} scale={[0.72, 0.72, 0.72]} castShadow>
              <meshStandardMaterial color="#1f2937" roughness={0.5} metalness={0.65} />
            </mesh>
            <mesh position={[0, 0, 0.018]}>
              <planeGeometry args={[0.64, 0.32]} />
              <meshStandardMaterial
                map={bridgeSignTex}
                emissive="#f59e0b"
                emissiveMap={bridgeSignTex}
                emissiveIntensity={0.28}
                roughness={0.8}
              />
            </mesh>
            {/* Flashing Amber Hazard Beacon Top */}
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.042, 0.048, 0.075, 12]} />
              <meshStandardMaterial
                color="#f59e0b"
                emissive="#f59e0b"
                emissiveIntensity={0.9 + hazardPulse * 1.3}
                roughness={0.35}
              />
            </mesh>
            <pointLight
              position={[0, 0.26, 0.14]}
              color="#f59e0b"
              intensity={0.7 + hazardPulse * 0.9}
              distance={3.8}
              decay={1.2}
            />
          </group>
        </group>

        {/* Roadside Tree Silhouettes Strictly Outside Central Corridor */}
        {TREE_POSTS.map((tr, i) => (
          <group key={i} position={[tr.x, 0, tr.z]} rotation={[0, 0, tr.lean]}>
            <mesh position={[0, tr.h * 0.5, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.16, tr.h, 10]} />
              <meshStandardMaterial color="#161412" roughness={0.94} />
            </mesh>
            <mesh position={[0, tr.h, 0]}>
              <sphereGeometry args={[0.68, 10, 8]} />
              <meshStandardMaterial color="#101815" roughness={0.95} />
            </mesh>
          </group>
        ))}

        {/* 3-Layer Depth: Drifting Fog + Deterministic Falling Rain */}
        <DriftingFogLayers frame={frame} color="#94a3b8" opacity={0.14} />
        <RainParticles
          frame={frame}
          count={rainCount}
          areaWidth={2.5}
          areaDepth={5.2}
          height={3.4}
          speed={0.24}
          opacity={0.34}
          centerZ={-0.6}
        />
      </group>

      {/* DEDICATED MACRO STAGE: Crimson-Sealed KM 19 Landslide Report */}
      <group visible={isMacro}>
        <pointLight
          position={[0.35, 1.55, 1.35]}
          color="#fef08a"
          intensity={2.35}
          distance={4.5}
          decay={1.2}
        />
        <VolumetricLightCone
          position={[0.28, 1.35, 0.72]}
          rotation={[-Math.PI / 2 - 0.18, 0, 0.22]}
          color="#fef08a"
          height={1.45}
          topRadius={0.04}
          bottomRadius={0.42}
          opacity={0.1}
        />
        <LayeredDocumentProp
          texture={letterTex}
          position={[0, 1.05, 0.08]}
          rotation={[-0.12, 0.06, -0.02]}
          width={0.35}
          height={0.44}
          folderColor="#292524"
          waxSeal={true}
        />
        <RainParticles
          frame={frame}
          count={18}
          areaWidth={1.6}
          areaDepth={1.4}
          height={2.4}
          speed={0.22}
          opacity={0.28}
          centerZ={0.5}
        />
      </group>
    </>
  );
};
