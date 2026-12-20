import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import {
  DriftingFogLayers,
  MoonBackdrop,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getCobbleStone20Texture,
  getWellNote20Texture,
  getWellPlaque20Texture,
} from "./outdoorTextures";

export type Ep20StageMode = "courtyard" | "macro_note";

export type Ep20DioramaProps = {
  frame: number;
  stageMode: Ep20StageMode;
  crankSpinSpeed?: number;
  bucketLiftProgress?: number;
  isTwistPlaque?: boolean;
  moonIntensity?: number;
};

/** Multi-Part Cobblestone Well + Rotating Windlass Crank + Rising Rusted Bucket with Keys & Note. */
const HeroStoneWellProp: React.FC<{
  position?: [number, number, number];
  frame: number;
  crankSpinSpeed?: number;
  bucketLiftProgress?: number;
  cobbleTex: THREE.Texture;
}> = ({
  position = [0, 0, 0],
  frame,
  crankSpinSpeed = 0,
  bucketLiftProgress = 0,
  cobbleTex,
}) => {
  const clampedLift = Math.max(0, Math.min(1, bucketLiftProgress));
  // Bucket rises smoothly from inside dark shaft (y = 0.44) up over stone rim (y = 0.92)
  const bucketY = 0.44 + clampedLift * 0.48;
  const ropeTopY = 1.48;
  const ropeLen = Math.max(0.18, ropeTopY - (bucketY + 0.16));
  const ropeCenterY = (ropeTopY + (bucketY + 0.16)) * 0.5;
  const crankAngle = frame * crankSpinSpeed;

  const noteGeo = useMemo(() => new RoundedBoxGeometry(0.10, 0.006, 0.12, 2, 0.002), []);

  return (
    <group position={position}>
      {/* Outer Cobblestone Well Ring Wall */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.44, 0.72, 24, 1, true]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.88} side={THREE.DoubleSide} />
      </mesh>
      {/* Inner Dark Shaft Cylinder Wall */}
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.33, 0.33, 0.71, 22, 1, true]} />
        <meshStandardMaterial color="#090d14" roughness={0.96} side={THREE.DoubleSide} />
      </mesh>
      {/* Deep Dark Water Disc Inside Well */}
      <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.325, 22]} />
        <meshStandardMaterial color="#06101a" roughness={0.22} metalness={0.35} />
      </mesh>
      {/* Carved Stone Rim Collar */}
      <mesh position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.38, 0.056, 12, 26]} />
        <meshStandardMaterial color="#334155" roughness={0.86} />
      </mesh>

      {/* Twin Timber Roof Support Posts */}
      <mesh position={[-0.41, 1.26, 0]} castShadow>
        <boxGeometry args={[0.065, 1.18, 0.065]} />
        <meshStandardMaterial color="#2c1d13" roughness={0.9} />
      </mesh>
      <mesh position={[0.41, 1.26, 0]} castShadow>
        <boxGeometry args={[0.065, 1.18, 0.065]} />
        <meshStandardMaterial color="#2c1d13" roughness={0.9} />
      </mesh>

      {/* Pitched Dark Wood Well Roof */}
      <group position={[0, 1.84, 0]}>
        <mesh position={[-0.24, 0, 0]} rotation={[0, 0, 0.46]} castShadow>
          <boxGeometry args={[0.58, 0.04, 0.62]} />
          <meshStandardMaterial color="#1f1712" roughness={0.88} />
        </mesh>
        <mesh position={[0.24, 0, 0]} rotation={[0, 0, -0.46]} castShadow>
          <boxGeometry args={[0.58, 0.04, 0.62]} />
          <meshStandardMaterial color="#1f1712" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.13, 0]} castShadow>
          <boxGeometry args={[0.09, 0.06, 0.65]} />
          <meshStandardMaterial color="#2c1d13" roughness={0.86} />
        </mesh>
      </group>

      {/* Rotating Wooden Windlass Drum + Iron Crank Arm */}
      <group position={[0, 1.48, 0]} rotation={[crankAngle, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.048, 0.048, 0.86, 14]} />
          <meshStandardMaterial color="#3f2718" roughness={0.86} />
        </mesh>
        {/* Iron Hand Crank Arm on Right Post */}
        <mesh position={[0.45, -0.07, 0]} castShadow>
          <boxGeometry args={[0.025, 0.18, 0.025]} />
          <meshStandardMaterial color="#475569" roughness={0.42} metalness={0.82} />
        </mesh>
        <mesh position={[0.50, -0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, 0.10, 10]} />
          <meshStandardMaterial color="#64748b" roughness={0.4} metalness={0.85} />
        </mesh>
      </group>

      {/* Hanging Taut Hemp Rope Connecting Windlass to Bucket */}
      <mesh position={[0, ropeCenterY, 0]}>
        <cylinderGeometry args={[0.012, 0.012, ropeLen, 8]} />
        <meshStandardMaterial color="#786145" roughness={0.94} />
      </mesh>

      {/* Rising Rusted Metal Bucket Holding 3 Tenant Keys & Damp Note */}
      <group position={[0, bucketY, 0]}>
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.145, 0.11, 0.17, 18, 1, true]} />
          <meshStandardMaterial color="#614636" roughness={0.68} metalness={0.58} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.082, 0]}>
          <cylinderGeometry args={[0.11, 0.106, 0.012, 18]} />
          <meshStandardMaterial color="#423026" roughness={0.74} metalness={0.55} />
        </mesh>
        {/* Top Bucket Wire Handle */}
        <mesh position={[0, 0.082, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.142, 0.008, 8, 20, Math.PI]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.42} metalness={0.82} />
        </mesh>

        {/* Damp Folded Note & 3 Brass Key Charms Inside Upper Bucket */}
        <mesh geometry={noteGeo} position={[-0.025, 0.018, 0.02]} rotation={[0.44, 0.25, 0.12]}>
          <meshStandardMaterial color="#dbe4de" roughness={0.84} />
        </mesh>
        {[
          [0.044, 0.024, -0.024, 0.35],
          [0.056, 0.026, 0.022, -0.25],
          [0.022, 0.02, 0.048, 0.85],
        ].map(([kx, ky, kz, kr], idx) => (
          <mesh key={idx} position={[kx, ky, kz]} rotation={[Math.PI / 2, kr, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.007, 14]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#78350f"
              emissiveIntensity={0.25}
              roughness={0.24}
              metalness={0.9}
            />
          </mesh>
        ))}

        {/* Capped Soft Moonlight Inside Bucket (<= 0.55 intensity so note never washes out) */}
        <pointLight position={[0, 0.22, 0.14]} color="#dbeafe" intensity={0.55} distance={1.5} decay={1.2} />
      </group>
    </group>
  );
};

export const Ep20Diorama: React.FC<Ep20DioramaProps> = ({
  frame,
  stageMode,
  crankSpinSpeed = 0,
  bucketLiftProgress = 0,
  isTwistPlaque = false,
  moonIntensity = 1.9,
}) => {
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;
  const cobbleTex = useMemo(() => getCobbleStone20Texture(4, 4), []);
  const normalPlaqueTex = useMemo(() => getWellPlaque20Texture(false), []);
  const twistPlaqueTex = useMemo(() => getWellPlaque20Texture(true), []);
  const wellNoteTex = useMemo(() => getWellNote20Texture(), []);

  const plaqueFrameGeo = useMemo(() => new RoundedBoxGeometry(1.26, 0.42, 0.06, 3, 0.012), []);
  const isMacro = stageMode === "macro_note";

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#bfdbfe" />
      <directionalLight
        position={[1.8, 3.8, 3.6]}
        intensity={palette.fillIntensity}
        color={palette.fillColor}
      />
      <directionalLight
        position={[-2.0, 4.0, -3.2]}
        intensity={palette.rimIntensity}
        color={palette.rimColor}
      />

      {/* OUTDOOR MOONLIT BACKYARD COURTYARD */}
      <group visible={!isMacro}>
        {/* Cobblestone Courtyard Floor */}
        <mesh position={[0, 0, -0.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial map={cobbleTex} roughness={0.84} />
        </mesh>

        {/* Full Moon & Halo in Night Sky Above Rear Brick Wall */}
        <MoonBackdrop position={[0.65, 4.75, -7.8]} color="#dbeafe" moonRadius={0.56} />

        {/* Moonlight Key Beam & Volumetric Cone Over Courtyard */}
        {moonIntensity > 0 && (
          <group position={[0.4, 3.1, -1.3]}>
            <VolumetricLightCone
              position={[-0.2, -1.45, 0.1]}
              rotation={[0.08, 0, 0.14]}
              color="#93c5fd"
              height={3.2}
              topRadius={0.22}
              bottomRadius={1.15}
              opacity={0.075}
            />
            <pointLight
              position={[0.3, 0.1, 0.4]}
              color="#bfdbfe"
              intensity={moonIntensity}
              distance={7.5}
              decay={1.2}
              castShadow
              shadow-mapSize={[512, 512]}
            />
          </group>
        )}

        {/* Centerpiece Stone Well Offset Left (-0.22) so Rear Gate & Plaque Read Cleanly */}
        <HeroStoneWellProp
          position={[-0.22, 0, -1.16]}
          frame={frame}
          crankSpinSpeed={crankSpinSpeed}
          bucketLiftProgress={bucketLiftProgress}
          cobbleTex={cobbleTex}
        />

        {/* Rear Mossy Brick Courtyard Wall, Locked Iron Gate & Plaque (z = -2.28) */}
        <group position={[0, 0, -2.28]}>
          <mesh position={[-1.48, 1.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.65, 2.7, 0.24]} />
            <meshStandardMaterial map={cobbleTex} roughness={0.9} />
          </mesh>
          <mesh position={[1.48, 1.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.65, 2.7, 0.24]} />
            <meshStandardMaterial map={cobbleTex} roughness={0.9} />
          </mesh>
          {/* Arch Header Beam Over Courtyard Gate */}
          <mesh position={[0, 2.38, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.45, 0.64, 0.26]} />
            <meshStandardMaterial color="#1e293b" roughness={0.88} />
          </mesh>

          {/* Iron Gate Bars with Heavy Center Padlock (x = -0.54..+0.54) */}
          {[-0.48, -0.32, -0.16, 0.0, 0.16, 0.32, 0.48].map((bx, idx) => (
            <mesh key={idx} position={[bx, 1.02, 0.02]} castShadow>
              <cylinderGeometry args={[0.016, 0.016, 2.02, 8]} />
              <meshStandardMaterial color="#334155" roughness={0.44} metalness={0.82} />
            </mesh>
          ))}
          <mesh position={[0, 1.06, 0.04]}>
            <boxGeometry args={[1.18, 0.06, 0.04]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.78} />
          </mesh>
          {/* Heavy Brass Padlock Center Clasp */}
          <mesh position={[0.08, 1.02, 0.075]} castShadow>
            <boxGeometry args={[0.09, 0.11, 0.045]} />
            <meshStandardMaterial color="#b45309" roughness={0.35} metalness={0.84} />
          </mesh>

          {/* Courtyard Signboard Plaque Mounted Cleanly High on Wall Arch (y = 2.34, z = 0.15) */}
          <group position={[0.06, 2.34, 0.15]}>
            <mesh geometry={plaqueFrameGeo} castShadow>
              <meshStandardMaterial color="#0f172a" roughness={0.62} metalness={0.55} />
            </mesh>
            <mesh position={[0, 0, 0.034]}>
              <planeGeometry args={[1.18, 0.36]} />
              <meshStandardMaterial
                map={isTwistPlaque ? twistPlaqueTex : normalPlaqueTex}
                emissive="#ffffff"
                emissiveMap={isTwistPlaque ? twistPlaqueTex : normalPlaqueTex}
                emissiveIntensity={isTwistPlaque ? 0.6 : 0.36}
                roughness={0.78}
              />
            </mesh>
          </group>
        </group>

        {/* Dark Courtyard Tree Silhouettes */}
        {[
          [-1.85, -1.75, 1.1],
          [1.92, -1.65, 1.15],
        ].map(([tx, tz, sc], idx) => (
          <group key={idx} position={[tx, 0, tz]} scale={sc}>
            <mesh position={[0, 1.1, 0]}>
              <cylinderGeometry args={[0.1, 0.14, 2.2, 10]} />
              <meshStandardMaterial color="#111827" roughness={0.94} />
            </mesh>
            <mesh position={[0, 2.3, 0]}>
              <dodecahedronGeometry args={[0.72, 1]} />
              <meshStandardMaterial color="#0b1514" roughness={0.92} />
            </mesh>
          </group>
        ))}

        <DriftingFogLayers frame={frame} color="#93c5fd" opacity={0.14} />
      </group>

      {/* DEDICATED MACRO STAGE: Damp Tenant Warning Note ("3 KUNCI • JANGAN TENGOK SUMUR") */}
      <group visible={isMacro}>
        <pointLight
          position={[0.35, 1.48, 1.28]}
          color="#dbeafe"
          intensity={2.2}
          distance={4.8}
          decay={1.2}
        />
        <pointLight
          position={[-0.55, 1.15, -0.4]}
          color="#60a5fa"
          intensity={1.15}
          distance={3.8}
          decay={1.2}
        />
        <LayeredDocumentProp
          texture={wellNoteTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#1e293b"
          waxSeal={true}
        />
      </group>
    </>
  );
};
