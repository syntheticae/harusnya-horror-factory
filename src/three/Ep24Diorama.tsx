import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import { DriftingFogLayers, OUTDOOR_PALETTES, VolumetricLightCone } from "./OutdoorAtmosphere";
import {
  getCashBundle24Texture,
  getKoperasiSign24Texture,
  getLoanContract24Texture,
  getMudPlotTexture,
  getWetAsphaltTexture,
} from "./outdoorTextures";

export type Ep24StageMode = "roadside" | "macro_contract";

export type Ep24DioramaProps = {
  frame: number;
  stageMode: Ep24StageMode;
  chestOpenProgress?: number;
  isTwistCash?: boolean;
  stallVanishProgress?: number;
  isTwistSign?: boolean;
  lanternIntensity?: number;
};

/** Multi-part leather & brass loan cash chest anchored permanently on a roadside stone milestone plinth. */
const HeroCashChest24Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  chestOpenProgress?: number;
  isTwistCash?: boolean;
}> = ({ position = [0, 0, 0], rotationY = 0, chestOpenProgress = 0, isTwistCash = false }) => {
  const cashTex = useMemo(() => getCashBundle24Texture(false), []);
  const leafTex = useMemo(() => getCashBundle24Texture(true), []);

  const geos = useMemo(() => {
    const stonePlinthGeo = new RoundedBoxGeometry(0.66, 0.72, 0.44, 3, 0.03);
    const baseChestGeo = new RoundedBoxGeometry(0.48, 0.16, 0.30, 3, 0.015);
    const lidGeo = new RoundedBoxGeometry(0.48, 0.08, 0.30, 3, 0.015);
    const contentGeo = new RoundedBoxGeometry(0.40, 0.09, 0.22, 2, 0.008);
    return { stonePlinthGeo, baseChestGeo, lidGeo, contentGeo };
  }, []);

  const clampedOpen = Math.max(0, Math.min(1, chestOpenProgress));
  // Hinge on rear edge (-0.15z) opens lid up & back toward -1.48 rad
  const lidRotX = -clampedOpen * 1.48;
  const activeTex = isTwistCash ? leafTex : cashTex;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Permanent Weathered Stone Roadside Milestone Plinth (y = 0..0.72) */}
      <mesh geometry={geos.stonePlinthGeo} position={[0, 0.36, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#332e2c" roughness={0.90} />
      </mesh>
      <mesh position={[0, 0.73, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.70, 0.05, 0.48]} />
        <meshStandardMaterial color="#443d3a" roughness={0.86} />
      </mesh>

      {/* Openable Brass-Bound Leather Cash Chest (y = 0.75..1.05) */}
      <group position={[0, 0.83, 0]}>
        <mesh geometry={geos.baseChestGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#3b1d12" roughness={0.68} />
        </mesh>

        {/* Brass Strap Trim */}
        {[-0.16, 0.16].map((sx, idx) => (
          <mesh key={idx} position={[sx, 0, 0.152]}>
            <boxGeometry args={[0.04, 0.16, 0.01]} />
            <meshStandardMaterial color="#d97706" roughness={0.34} metalness={0.82} />
          </mesh>
        ))}

        {/* Interior Contents: Fresh Rp 100k Stacks vs Dry Grave Leaves */}
        <mesh geometry={geos.contentGeo} position={[0, 0.06, 0]}>
          <meshStandardMaterial
            map={activeTex}
            roughness={isTwistCash ? 0.92 : 0.74}
          />
        </mesh>

        {/* Capped Soft Chest Interior PointLight (<= 0.55 intensity to prevent blowout) */}
        {clampedOpen > 0.2 && (
          <pointLight
            position={[0, 0.24, 0.12]}
            color={isTwistCash ? "#fca5a5" : "#fde68a"}
            intensity={0.52 * clampedOpen}
            distance={1.6}
            decay={1.2}
          />
        )}

        {/* Brass Red-Ink Thumbprint Pad Beside Chest */}
        <mesh position={[0.28, -0.05, 0.06]} castShadow>
          <cylinderGeometry args={[0.042, 0.046, 0.024, 16]} />
          <meshStandardMaterial color="#991b1b" roughness={0.44} />
        </mesh>

        {/* Hinged Top Lid Pivoting from Back Edge */}
        <group position={[0, 0.08, -0.15]} rotation={[lidRotX, 0, 0]}>
          <mesh geometry={geos.lidGeo} position={[0, 0.04, 0.15]} castShadow>
            <meshStandardMaterial color="#4a2518" roughness={0.66} />
          </mesh>
          <mesh position={[0, 0.02, 0.302]}>
            <boxGeometry args={[0.08, 0.05, 0.012]} />
            <meshStandardMaterial color="#eab308" roughness={0.32} metalness={0.86} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const Ep24Diorama: React.FC<Ep24DioramaProps> = ({
  frame,
  stageMode,
  chestOpenProgress = 0,
  isTwistCash = false,
  stallVanishProgress = 0,
  isTwistSign = false,
  lanternIntensity = 2.1,
}) => {
  const palette = OUTDOOR_PALETTES.P5_TWILIGHT_DUSK;
  const asphaltTex = useMemo(() => getWetAsphaltTexture(2, 6), []);
  const mudTex = useMemo(() => getMudPlotTexture(4, 4), []);
  const normalSignTex = useMemo(() => getKoperasiSign24Texture(false), []);
  const twistSignTex = useMemo(() => getKoperasiSign24Texture(true), []);
  const contractTex = useMemo(() => getLoanContract24Texture(), []);

  const boardFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);
  const isMacro = stageMode === "macro_contract";
  const clampedVanish = Math.max(0, Math.min(1, stallVanishProgress));
  const stallOpacity = Math.max(0, 1 - clampedVanish);
  const showStall = stallOpacity > 0.02;
  const lanternSway = Math.sin(frame * 0.055) * 0.05;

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

      {/* FULL OUTDOOR MAGHRIB ROADSIDE VILLAGE BEND */}
      <group visible={!isMacro}>
        {/* Mud/Rice-Field Roadside Verge Ground */}
        <mesh position={[0, -0.01, -1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[14, 14]} />
          <meshStandardMaterial map={mudTex} roughness={0.94} />
        </mesh>

        {/* Wet Village Asphalt Road Strip Down Center */}
        <mesh position={[0, 0.0, -0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[2.5, 12]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.85} />
        </mesh>

        {/* Distant Dark Silhouette Roadside Trees (|x| >= 1.92 leaving center horizon clean) */}
        {[
          [-2.05, -1.5, 1.1],
          [-2.25, -3.8, 1.3],
          [2.05, -1.8, 1.15],
          [2.28, -4.1, 1.25],
        ].map(([tx, tz, sc], idx) => (
          <group key={idx} position={[tx, 0, tz]} scale={sc}>
            <mesh position={[0, 1.4, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.22, 2.8, 10]} />
              <meshStandardMaterial color="#1c1412" roughness={0.94} />
            </mesh>
            <mesh position={[0, 2.85, 0]} castShadow>
              <dodecahedronGeometry args={[0.92, 0]} />
              <meshStandardMaterial color="#141816" roughness={0.92} />
            </mesh>
          </group>
        ))}

        {/* Permanent Hero Prop: Weathered Stone Milestone + Cash Chest */}
        <HeroCashChest24Prop
          position={[-0.16, 0, -1.22]}
          rotationY={0.05}
          chestOpenProgress={chestOpenProgress}
          isTwistCash={isTwistCash}
        />

        {/* Permanent Rear Timber Signpost Arch (y = 2.18, visible above cash chest) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.46, 1.18, 0]} castShadow>
            <boxGeometry args={[0.09, 2.36, 0.09]} />
            <meshStandardMaterial color="#2c1d13" roughness={0.88} />
          </mesh>
          <mesh position={[0.46, 1.18, 0]} castShadow>
            <boxGeometry args={[0.09, 2.36, 0.09]} />
            <meshStandardMaterial color="#2c1d13" roughness={0.88} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={boardFrameGeo} castShadow>
            <meshStandardMaterial color="#1f140d" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : normalSignTex}
              emissive={isTwistSign ? "#ef4444" : "#f97316"}
              emissiveMap={isTwistSign ? twistSignTex : normalSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.32}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Mirage Dusk Umbrella Awning, Folding Stool & Hanging Lantern (dissolves cleanly in Scene 6) */}
        {showStall && (
          <group>
            <mesh position={[-0.92, 1.24, -1.32]} castShadow>
              <cylinderGeometry args={[0.025, 0.028, 2.48, 10]} />
              <meshStandardMaterial
                color="#334155"
                roughness={0.6}
                transparent={stallOpacity < 0.99}
                opacity={stallOpacity}
              />
            </mesh>
            <mesh position={[-0.18, 2.48, -1.26]} rotation={[0.06, 0, -0.05]} castShadow>
              <coneGeometry args={[1.28, 0.42, 6]} />
              <meshStandardMaterial
                color="#9a3412"
                roughness={0.84}
                transparent={stallOpacity < 0.99}
                opacity={stallOpacity}
              />
            </mesh>
            <mesh position={[-0.86, 0.22, -1.26]} castShadow>
              <boxGeometry args={[0.38, 0.44, 0.36]} />
              <meshStandardMaterial
                color="#452715"
                roughness={0.88}
                transparent={stallOpacity < 0.99}
                opacity={stallOpacity}
              />
            </mesh>

            {/* Swaying Dusk Kerosene Lantern */}
            {lanternIntensity > 0 && (
              <group position={[0.46, 2.34, -1.08]} rotation={[0, 0, lanternSway]}>
                <mesh position={[0, -0.14, 0]}>
                  <cylinderGeometry args={[0.008, 0.008, 0.28, 8]} />
                  <meshStandardMaterial color="#18181b" />
                </mesh>
                <mesh position={[0, -0.32, 0]} castShadow>
                  <cylinderGeometry args={[0.065, 0.055, 0.14, 12]} />
                  <meshStandardMaterial
                    color="#fed7aa"
                    emissive="#f97316"
                    emissiveIntensity={1.5 * stallOpacity}
                    roughness={0.3}
                    transparent={stallOpacity < 0.99}
                    opacity={stallOpacity}
                  />
                </mesh>
                <VolumetricLightCone
                  position={[0, -1.25, 0]}
                  color="#fed7aa"
                  height={2.1}
                  topRadius={0.09}
                  bottomRadius={0.88}
                  opacity={0.085 * stallOpacity}
                />
                <pointLight
                  position={[0, -0.36, 0.08]}
                  color="#fb923c"
                  intensity={lanternIntensity * stallOpacity}
                  distance={6.4}
                  decay={1.2}
                  castShadow
                  shadow-mapSize={[512, 512]}
                />
              </group>
            )}
          </group>
        )}

        <DriftingFogLayers frame={frame} color="#c4b5fd" opacity={0.14 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Koperasi Contract ("JAMINAN: 1 KELUARGA • JATUH TEMPO BESOK SUBUH") */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#fed7aa" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#a5b4fc" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={contractTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#3b1d14"
          waxSeal={true}
        />
      </group>
    </>
  );
};
