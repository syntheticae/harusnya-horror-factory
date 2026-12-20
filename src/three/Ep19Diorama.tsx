import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import { DriftingFogLayers, OUTDOOR_PALETTES, VolumetricLightCone } from "./OutdoorAtmosphere";
import {
  getLandslideSign19Texture,
  getWarungBanner19Texture,
  getWarungReceipt19Texture,
  getWetAsphaltTexture,
} from "./outdoorTextures";

export type Ep19StageMode = "roadside" | "macro_receipt";

export type Ep19DioramaProps = {
  frame: number;
  stageMode: Ep19StageMode;
  mudMorphProgress?: number;
  vanishProgress?: number;
  bulbIntensity?: number;
};

/** Multi-part glazed ceramic soup bowl whose broth morphs into wet earth and dry leaves. */
const HeroWarungBowlProp: React.FC<{
  position?: [number, number, number];
  mudMorphProgress?: number;
  ghostOpacity?: number;
}> = ({ position = [0, 0, 0], mudMorphProgress = 0, ghostOpacity = 1 }) => {
  const clampedMud = Math.max(0, Math.min(1, mudMorphProgress));
  const receiptGeo = useMemo(() => new RoundedBoxGeometry(0.11, 0.004, 0.14, 2, 0.002), []);

  const brothColor = useMemo(() => {
    const warm = new THREE.Color("#d97706");
    const mud = new THREE.Color("#291c12");
    return "#" + warm.lerp(mud, clampedMud).getHexString();
  }, [clampedMud]);

  const leafSpecs = [
    { pos: [-0.036, 0.012, 0.02] as [number, number, number], rot: [0.24, 0.4, -0.18] as [number, number, number] },
    { pos: [0.032, 0.014, -0.024] as [number, number, number], rot: [-0.2, 1.1, 0.22] as [number, number, number] },
    { pos: [0.006, 0.016, 0.036] as [number, number, number], rot: [0.18, -0.7, 0.15] as [number, number, number] },
    { pos: [-0.022, 0.015, -0.032] as [number, number, number], rot: [-0.25, 0.2, -0.22] as [number, number, number] },
    { pos: [0.044, 0.013, 0.018] as [number, number, number], rot: [0.12, -1.4, 0.28] as [number, number, number] },
  ];

  return (
    <group position={position}>
      {/* Glazed Ceramic Bowl Shell */}
      <mesh position={[0, 0.052, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.142, 0.088, 0.104, 28, 1, true]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.32} side={THREE.DoubleSide} />
      </mesh>
      {/* Solid Bowl Base */}
      <mesh position={[0, 0.006, 0]} receiveShadow>
        <cylinderGeometry args={[0.088, 0.084, 0.012, 24]} />
        <meshStandardMaterial color="#d6d3d1" roughness={0.38} />
      </mesh>
      {/* Top Rim Ring */}
      <mesh position={[0, 0.104, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.142, 0.007, 10, 28]} />
        <meshStandardMaterial color="#78350f" roughness={0.36} />
      </mesh>

      {/* Broth -> Dark Wet Mud Fill Surface */}
      <mesh position={[0, 0.078, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[0.128, 24]} />
        <meshStandardMaterial
          color={brothColor}
          roughness={0.22 + clampedMud * 0.72}
          metalness={0.05}
        />
      </mesh>

      {/* Dry Leaves & Earth Lumps Rising as Broth Turns to Soil */}
      {clampedMud > 0.05 && (
        <group position={[0, 0.068 + clampedMud * 0.014, 0]}>
          {leafSpecs.map((lf, idx) => (
            <mesh key={idx} position={lf.pos} rotation={lf.rot} castShadow>
              <boxGeometry args={[0.052, 0.004, 0.024]} />
              <meshStandardMaterial color={idx % 2 === 0 ? "#78350f" : "#b45309"} roughness={0.86} />
            </mesh>
          ))}
        </group>
      )}

      {/* Angled Metallic Spoon Resting in Bowl */}
      <group position={[0.048, 0.102, 0.02]} rotation={[0.25, 0.35, -0.58]}>
        <mesh position={[0, 0.055, 0]} castShadow>
          <boxGeometry args={[0.014, 0.15, 0.004]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.28} metalness={0.86} />
        </mesh>
      </group>

      {/* Small Crumpled Warung Receipt Beside Bowl */}
      <mesh
        geometry={receiptGeo}
        position={[0.19, 0.004, 0.05]}
        rotation={[0, -0.22, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#e7d8a8"
          roughness={0.88}
          transparent={ghostOpacity < 0.99}
          opacity={Math.max(0.25, ghostOpacity)}
        />
      </mesh>
    </group>
  );
};

/** Glass showcase cabinet + steaming dandang pot that fade cleanly with the mirage tent. */
const HeroWarungTableProp: React.FC<{
  opacity: number;
  bulbGlow: number;
}> = ({ opacity, bulbGlow }) => {
  const transparent = opacity < 0.99;
  return (
    <group>
      {/* Left Glass Display Case */}
      <group position={[-0.42, 0.82, -1.16]}>
        <mesh position={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[0.44, 0.4, 0.32]} />
          <meshStandardMaterial
            color="#fef3c7"
            roughness={0.25}
            transparent
            opacity={opacity * 0.22}
          />
        </mesh>
        <mesh position={[0, 0.015, 0]}>
          <boxGeometry args={[0.45, 0.03, 0.33]} />
          <meshStandardMaterial
            color="#78350f"
            roughness={0.78}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
        <mesh position={[0, 0.385, 0]}>
          <boxGeometry args={[0.45, 0.03, 0.33]} />
          <meshStandardMaterial
            color="#78350f"
            roughness={0.78}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[0.32, 0.14, 0.20]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#f59e0b"
            emissiveIntensity={0.22 * bulbGlow * opacity}
            roughness={0.65}
            transparent={transparent}
            opacity={opacity * 0.85}
          />
        </mesh>
      </group>

      {/* Right Stainless Soto Dandang Pot */}
      <group position={[0.42, 0.82, -1.16]}>
        <mesh position={[0, 0.17, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.16, 0.34, 22]} />
          <meshStandardMaterial
            color="#94a3b8"
            roughness={0.32}
            metalness={0.82}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.024, 22]} />
          <meshStandardMaterial
            color="#cbd5e1"
            roughness={0.28}
            metalness={0.88}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>
    </group>
  );
};

export const Ep19Diorama: React.FC<Ep19DioramaProps> = ({
  frame,
  stageMode,
  mudMorphProgress = 0,
  vanishProgress = 0,
  bulbIntensity = 2.4,
}) => {
  const palette = OUTDOOR_PALETTES.P5_TWILIGHT_DUSK;
  const asphaltTex = useMemo(() => getWetAsphaltTexture(2, 6), []);
  const bannerTex = useMemo(() => getWarungBanner19Texture(), []);
  const receiptTex = useMemo(() => getWarungReceipt19Texture(), []);
  const landslideTex = useMemo(() => getLandslideSign19Texture(), []);

  const geos = useMemo(() => {
    const stoneSlabGeo = new RoundedBoxGeometry(0.68, 0.82, 0.46, 3, 0.02);
    const counterGeo = new RoundedBoxGeometry(1.52, 0.07, 0.56, 3, 0.015);
    return { stoneSlabGeo, counterGeo };
  }, []);

  const isMacro = stageMode === "macro_receipt";
  const clampedVanish = Math.max(0, Math.min(1, vanishProgress));
  const stallOpacity = Math.max(0, 1 - clampedVanish);
  const showStall = stallOpacity > 0.02;
  const swayAngle = Math.sin(frame * 0.06) * 0.07;

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#fed7aa" />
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

      {/* OUTDOOR FOREST ROADSIDE AT DUSK */}
      <group visible={!isMacro}>
        {/* Wet Forest Asphalt Highway */}
        <mesh position={[0, 0, 0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 12]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.28} metalness={0.14} />
        </mesh>

        {/* Gravel & Earth Roadside Shoulder */}
        <mesh position={[0, 0.02, -1.55]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 2.8]} />
          <meshStandardMaterial color="#271d16" roughness={0.94} />
        </mesh>

        {/* Permanent Mossy Stone Culvert Slab (keeps bowl firmly grounded even after stall vanishes) */}
        <mesh geometry={geos.stoneSlabGeo} position={[-0.04, 0.41, -1.16]} castShadow receiveShadow>
          <meshStandardMaterial color="#36322e" roughness={0.92} />
        </mesh>

        {/* Multi-Part Hero Ceramic Soto Bowl -> Morphs to Soil & Dry Leaves */}
        <HeroWarungBowlProp
          position={[-0.04, 0.82, -1.16]}
          mudMorphProgress={mudMorphProgress}
          ghostOpacity={stallOpacity}
        />

        {/* Weathered Wooden Landslide Warning Sign Revealed Behind Vanished Stall */}
        <group position={[-0.14, 0, -1.86]} rotation={[0, -0.02, 0]}>
          <mesh position={[-0.38, 0.88, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.052, 1.76, 10]} />
            <meshStandardMaterial color="#291d14" roughness={0.9} />
          </mesh>
          <mesh position={[0.38, 0.88, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.052, 1.76, 10]} />
            <meshStandardMaterial color="#291d14" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.56, 0.03]} castShadow>
            <boxGeometry args={[1.08, 0.38, 0.05]} />
            <meshStandardMaterial color="#1f1610" roughness={0.92} />
          </mesh>
          <mesh position={[0, 1.56, 0.058]}>
            <planeGeometry args={[1.02, 0.33]} />
            <meshStandardMaterial
              map={landslideTex}
              emissive="#ef4444"
              emissiveMap={landslideTex}
              emissiveIntensity={clampedVanish > 0.35 ? 0.3 : 0.04}
              roughness={0.84}
            />
          </mesh>
        </group>

        {/* Ephemeral Mirage Warung Tent, Bamboo Frame, Banner & Warm Edison Bulb */}
        {showStall && (
          <group>
            {/* Bamboo Structural Corner Posts */}
            {[
              [-0.86, 1.24, -0.88],
              [0.86, 1.24, -0.88],
              [-0.86, 1.24, -1.68],
              [0.86, 1.24, -1.68],
            ].map(([px, py, pz], idx) => (
              <mesh key={idx} position={[px, py, pz]} castShadow>
                <cylinderGeometry args={[0.036, 0.042, 2.48, 10]} />
                <meshStandardMaterial
                  color="#92400e"
                  roughness={0.78}
                  transparent={stallOpacity < 0.99}
                  opacity={stallOpacity}
                />
              </mesh>
            ))}

            {/* Wooden Serving Counter Slab */}
            <mesh geometry={geos.counterGeo} position={[0, 0.785, -1.16]} castShadow receiveShadow>
              <meshStandardMaterial
                color="#451a03"
                roughness={0.82}
                transparent={stallOpacity < 0.99}
                opacity={stallOpacity}
              />
            </mesh>

            {/* Glowing Orange Tarpaulin Pitch Roof & Side Aprons */}
            <mesh position={[0, 2.52, -1.28]} rotation={[-0.14, 0, 0]} castShadow>
              <boxGeometry args={[1.92, 0.06, 1.16]} />
              <meshStandardMaterial
                color="#ea580c"
                roughness={0.72}
                transparent={stallOpacity < 0.99}
                opacity={stallOpacity}
              />
            </mesh>
            <mesh position={[0, 1.38, -1.72]}>
              <planeGeometry args={[1.68, 2.15]} />
              <meshStandardMaterial
                color="#9a3412"
                roughness={0.86}
                transparent={stallOpacity < 0.99}
                opacity={stallOpacity}
              />
            </mesh>

            {/* Front Cloth Warung Banner (y = 2.02, drops cleanly below top: 262px hook pill) */}
            <mesh position={[0, 2.04, -0.84]}>
              <planeGeometry args={[1.38, 0.44]} />
              <meshStandardMaterial
                map={bannerTex}
                emissive="#fb923c"
                emissiveMap={bannerTex}
                emissiveIntensity={0.32 * stallOpacity}
                roughness={0.78}
                transparent={stallOpacity < 0.99}
                opacity={stallOpacity}
              />
            </mesh>

            <HeroWarungTableProp opacity={stallOpacity} bulbGlow={bulbIntensity > 0 ? 1 : 0} />

            {/* Swaying Warm Edison Bulb Under Roof */}
            {bulbIntensity > 0 && (
              <group position={[0, 2.38, -1.06]} rotation={[0, 0, swayAngle]}>
                <mesh position={[0, -0.14, 0]}>
                  <cylinderGeometry args={[0.008, 0.008, 0.28, 8]} />
                  <meshStandardMaterial color="#18181b" />
                </mesh>
                <mesh position={[0, -0.3, 0]}>
                  <sphereGeometry args={[0.048, 16, 16]} />
                  <meshStandardMaterial
                    color="#fef3c7"
                    emissive="#f59e0b"
                    emissiveIntensity={1.6 * stallOpacity}
                    roughness={0.25}
                    transparent={stallOpacity < 0.99}
                    opacity={stallOpacity}
                  />
                </mesh>
                <VolumetricLightCone
                  position={[0, -1.25, 0]}
                  color="#fb923c"
                  height={2.0}
                  topRadius={0.08}
                  bottomRadius={0.86}
                  opacity={0.095 * stallOpacity}
                />
                <pointLight
                  position={[0, -0.34, 0.04]}
                  color="#fb923c"
                  intensity={bulbIntensity * stallOpacity}
                  distance={6.2}
                  decay={1.2}
                  castShadow
                  shadow-mapSize={[512, 512]}
                />
              </group>
            )}
          </group>
        )}

        {/* Flanking Dark Forest Pine Silhouettes */}
        {[
          [-1.95, -2.1, 1.15],
          [-2.35, -3.5, 1.35],
          [1.92, -2.0, 1.18],
          [2.42, -3.4, 1.4],
          [-0.95, -4.4, 1.45],
          [0.98, -4.2, 1.48],
        ].map(([tx, tz, sc], idx) => (
          <group key={idx} position={[tx, 0, tz]} scale={sc}>
            <mesh position={[0, 1.1, 0]}>
              <cylinderGeometry args={[0.1, 0.14, 2.2, 10]} />
              <meshStandardMaterial color="#140f0c" roughness={0.95} />
            </mesh>
            <mesh position={[0, 2.2, 0]}>
              <coneGeometry args={[0.72, 1.75, 9]} />
              <meshStandardMaterial color="#0b1712" roughness={0.94} />
            </mesh>
            <mesh position={[0, 3.0, 0]}>
              <coneGeometry args={[0.52, 1.45, 9]} />
              <meshStandardMaterial color="#0b1712" roughness={0.94} />
            </mesh>
          </group>
        ))}

        <DriftingFogLayers frame={frame} color="#a5b4fc" opacity={0.12 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Layered Aged Warung Receipt ("TGL 12 OKT 2016 • BAYAR TEMAN DUDUK") */}
      <group visible={isMacro}>
        <pointLight
          position={[0.35, 1.48, 1.28]}
          color="#fed7aa"
          intensity={2.25}
          distance={4.8}
          decay={1.2}
        />
        <pointLight
          position={[-0.55, 1.15, -0.4]}
          color="#a5b4fc"
          intensity={1.15}
          distance={3.8}
          decay={1.2}
        />
        <LayeredDocumentProp
          texture={receiptTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#431407"
          waxSeal={true}
        />
      </group>
    </>
  );
};
