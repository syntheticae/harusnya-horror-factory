import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import { DriftingFogLayers, OUTDOOR_PALETTES, VolumetricLightCone } from "./OutdoorAtmosphere";
import { getCrateWaybill14Texture, getPorchTileTexture } from "./outdoorTextures";

export type Ep14StageMode = "doorway" | "macro_crate";

export type Ep14DioramaProps = {
  frame: number;
  stageMode: Ep14StageMode;
  lidOpenProgress?: number;
  doorCloseProgress?: number;
  porchLightIntensity?: number;
  crateOnTable?: boolean;
};

/** Multi-Part PBR Hero Wooden Crate with Brass Brackets, Rope, Wax Seal & Hinged Lid. */
const HeroCrateProp: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  lidOpenProgress?: number;
  showKeyInside?: boolean;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  lidOpenProgress = 0,
  showKeyInside = true,
}) => {
  const clampedLid = Math.max(0, Math.min(1, lidOpenProgress));
  const lidAngle = -clampedLid * 1.42;

  const geos = useMemo(() => {
    const baseGeo = new RoundedBoxGeometry(0.42, 0.22, 0.34, 3, 0.015);
    const lidGeo = new RoundedBoxGeometry(0.44, 0.045, 0.36, 3, 0.014);
    const bracketGeo = new RoundedBoxGeometry(0.05, 0.23, 0.05, 2, 0.006);
    const paperTagGeo = new RoundedBoxGeometry(0.17, 0.008, 0.21, 2, 0.002);
    return { baseGeo, lidGeo, bracketGeo, paperTagGeo };
  }, []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Beveled Timber Base Box */}
      <mesh geometry={geos.baseGeo} position={[0, 0.11, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#4a2e1d" roughness={0.86} />
      </mesh>
      {/* Recessed Dark Velvet Interior Cavity */}
      <mesh position={[0, 0.218, 0]}>
        <boxGeometry args={[0.36, 0.014, 0.28]} />
        <meshStandardMaterial color="#1e1316" roughness={0.9} />
      </mesh>

      {/* Brass Corner Reinforcement Brackets */}
      {[
        [-0.195, 0.11, -0.155],
        [0.195, 0.11, -0.155],
        [-0.195, 0.11, 0.155],
        [0.195, 0.11, 0.155],
      ].map(([bx, by, bz], idx) => (
        <mesh key={idx} geometry={geos.bracketGeo} position={[bx, by, bz]} castShadow>
          <meshStandardMaterial color="#b45309" roughness={0.34} metalness={0.84} />
        </mesh>
      ))}

      {/* Hemp Rope Straps */}
      {[-0.12, 0.12].map((rx, idx) => (
        <mesh key={idx} position={[rx, 0.11, 0]}>
          <boxGeometry args={[0.022, 0.228, 0.348]} />
          <meshStandardMaterial color="#a18058" roughness={0.92} />
        </mesh>
      ))}

      {/* Crimson 3D Wax Seal on Front Latch */}
      <mesh position={[0, 0.18, 0.176]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.032, 0.012, 20]} />
        <meshStandardMaterial color="#991b1b" roughness={0.38} />
      </mesh>

      {/* Gleaming 3D Brass Padlock Key Nestled Inside Crate */}
      {showKeyInside && clampedLid > 0.15 && (
        <group position={[-0.08, 0.235, 0.02]} rotation={[0.02, 0.45, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.024, 0.007, 10, 18]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.28} metalness={0.9} />
          </mesh>
          <mesh position={[0.055, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.006, 0.006, 0.085, 10]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.28} metalness={0.9} />
          </mesh>
          <mesh position={[0.082, 0, 0.014]} castShadow>
            <boxGeometry args={[0.026, 0.008, 0.022]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.28} metalness={0.9} />
          </mesh>
        </group>
      )}

      {/* Hinged Wooden Crate Lid Pivoting Along Back Edge (-Z) */}
      <group position={[0, 0.22, -0.17]} rotation={[lidAngle, 0, 0]}>
        <mesh geometry={geos.lidGeo} position={[0, 0.022, 0.17]} castShadow receiveShadow>
          <meshStandardMaterial color="#593823" roughness={0.84} />
        </mesh>
        {/* Top Aged Waybill Tag + Red Seal Dot */}
        <mesh geometry={geos.paperTagGeo} position={[0.03, 0.048, 0.18]} rotation={[0, -0.08, 0]}>
          <meshStandardMaterial color="#e2d6bc" roughness={0.86} />
        </mesh>
        <mesh position={[0.08, 0.054, 0.23]}>
          <cylinderGeometry args={[0.016, 0.018, 0.006, 14]} />
          <meshStandardMaterial color="#991b1b" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
};

export const Ep14Diorama: React.FC<Ep14DioramaProps> = ({
  frame,
  stageMode,
  lidOpenProgress = 0,
  doorCloseProgress = 0,
  porchLightIntensity = 2.4,
  crateOnTable = false,
}) => {
  const palette = OUTDOOR_PALETTES.P5_TWILIGHT_DUSK;
  const porchTex = useMemo(() => getPorchTileTexture(2, 2), []);
  const waybillTex = useMemo(() => getCrateWaybill14Texture(), []);

  const geos = useMemo(() => {
    const doorGeo = new RoundedBoxGeometry(1.0, 2.12, 0.06, 3, 0.012);
    const consoleGeo = new RoundedBoxGeometry(0.42, 0.72, 0.88, 3, 0.015);
    return { doorGeo, consoleGeo };
  }, []);

  const isMacro = stageMode === "macro_crate";
  // Positive +Y rotation swings wooden door INWARD (-Z into hallway) when open, shutting to +0.117 at threshold
  const doorAngle = 1.95 - Math.max(0, Math.min(1, doorCloseProgress)) * 1.95;

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#d8b4fe" />
      <directionalLight
        position={[1.8, 3.6, 3.8]}
        intensity={palette.fillIntensity}
        color={palette.fillColor}
      />
      <directionalLight
        position={[-2.2, 4.0, -3.5]}
        intensity={palette.rimIntensity}
        color={palette.rimColor}
      />

      {/* OUTDOOR -> INDOOR MAGHRIB DOORWAY TRANSITION */}
      <group visible={!isMacro}>
        {/* Distant Sunset Dusk Sky Backdrop & Street Silhouettes */}
        <mesh position={[0, 2.2, 7.8]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[18, 8]} />
          <meshBasicMaterial color="#4a2238" />
        </mesh>
        <mesh position={[0, 0.9, 7.6]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[18, 2.2]} />
          <meshBasicMaterial color="#9a3412" />
        </mesh>

        {/* Exterior Twilight Road & Raised Tiled Porch */}
        <mesh position={[0, 0, 3.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 6.4]} />
          <meshStandardMaterial color="#18141e" roughness={0.94} />
        </mesh>
        <mesh position={[0, 0.06, 0.72]} receiveShadow>
          <boxGeometry args={[2.5, 0.12, 1.5]} />
          <meshStandardMaterial map={porchTex} roughness={0.68} />
        </mesh>
        {/* Front Porch Roof Canopy Overhang */}
        <mesh position={[0, 2.65, 0.72]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[2.9, 0.1, 1.75]} />
          <meshStandardMaterial color="#271c2b" roughness={0.8} />
        </mesh>

        {/* Wrought-Iron Left Gate & Locked Brass Padlock (clearly visible beside crate in Hook 1A & Scene 2) */}
        <group position={[-0.22, 0, 1.08]} rotation={[0, 0.28, 0]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[0.14, 1.3, 0.14]} />
            <meshStandardMaterial color="#2f2636" roughness={0.86} />
          </mesh>
          <mesh position={[-0.86, 0.65, 0]} castShadow>
            <boxGeometry args={[0.14, 1.3, 0.14]} />
            <meshStandardMaterial color="#2f2636" roughness={0.86} />
          </mesh>
          {/* Horizontal Bars */}
          {[0.25, 0.98].map((ry, idx) => (
            <mesh key={idx} position={[-0.43, ry, 0]} castShadow>
              <boxGeometry args={[0.84, 0.04, 0.04]} />
              <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.82} />
            </mesh>
          ))}
          {/* Vertical Pickets */}
          {[-0.72, -0.58, -0.44, -0.3, -0.16].map((px, idx) => (
            <mesh key={idx} position={[px, 0.64, 0]} castShadow>
              <cylinderGeometry args={[0.015, 0.015, 1.05, 8]} />
              <meshStandardMaterial color="#1e293b" roughness={0.42} metalness={0.84} />
            </mesh>
          ))}
          {/* Gleaming Brass Padlock on Gate Latch */}
          <group position={[-0.1, 0.68, 0.04]}>
            <mesh position={[0, 0.04, 0]}>
              <torusGeometry args={[0.03, 0.008, 8, 16, Math.PI]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.9} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.075, 0.08, 0.032]} />
              <meshStandardMaterial color="#d97706" roughness={0.32} metalness={0.86} />
            </mesh>
          </group>
        </group>

        {/* Warm Amber Porch Lantern Hanging Above Doorway */}
        <group position={[0.58, 2.15, 0.45]}>
          <mesh>
            <cylinderGeometry args={[0.06, 0.075, 0.16, 10]} />
            <meshStandardMaterial
              color="#fb923c"
              emissive="#fb923c"
              emissiveIntensity={porchLightIntensity > 0 ? 1.85 : 0.1}
              roughness={0.35}
            />
          </mesh>
          {porchLightIntensity > 0 && (
            <>
              <VolumetricLightCone
                position={[0, -0.95, 0]}
                color="#fb923c"
                height={1.8}
                topRadius={0.05}
                bottomRadius={0.62}
                opacity={0.08}
              />
              <pointLight
                position={[0, -0.12, 0.12]}
                color="#fb923c"
                intensity={porchLightIntensity}
                distance={6.0}
                decay={1.2}
                castShadow
              />
            </>
          )}
        </group>

        {/* HOUSE FACADE & DOORWAY THRESHOLD (z = 0, Open Aperture x: -0.50..+0.50) */}
        <mesh position={[-1.18, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.36, 2.7, 0.14]} />
          <meshStandardMaterial color="#271e2d" roughness={0.86} />
        </mesh>
        <mesh position={[1.18, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.36, 2.7, 0.14]} />
          <meshStandardMaterial color="#271e2d" roughness={0.86} />
        </mesh>
        <mesh position={[0, 2.44, 0]} castShadow>
          <boxGeometry args={[1.08, 0.52, 0.14]} />
          <meshStandardMaterial color="#271e2d" roughness={0.86} />
        </mesh>
        {/* Dark Wood Doorway Architrave Frame */}
        <mesh position={[-0.52, 1.09, 0.02]}>
          <boxGeometry args={[0.07, 2.18, 0.18]} />
          <meshStandardMaterial color="#3b2316" roughness={0.78} />
        </mesh>
        <mesh position={[0.52, 1.09, 0.02]}>
          <boxGeometry args={[0.07, 2.18, 0.18]} />
          <meshStandardMaterial color="#3b2316" roughness={0.78} />
        </mesh>
        <mesh position={[0, 2.18, 0.02]}>
          <boxGeometry args={[1.12, 0.08, 0.18]} />
          <meshStandardMaterial color="#3b2316" roughness={0.78} />
        </mesh>

        {/* Hinged Wooden Front Door (hinged left at x = -0.50, closes smoothly in Punchline!) */}
        <group position={[-0.50, 0.08, 0.0]} rotation={[0, doorAngle, 0]}>
          <mesh geometry={geos.doorGeo} position={[0.5, 1.04, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#422618" roughness={0.76} />
          </mesh>
          {/* Brass Door Handle & Deadbolt Plate */}
          <mesh position={[0.9, 1.0, 0.042]}>
            <sphereGeometry args={[0.026, 12, 10]} />
            <meshStandardMaterial color="#d97706" roughness={0.28} metalness={0.88} />
          </mesh>
          <mesh position={[0.9, 1.0, -0.042]}>
            <sphereGeometry args={[0.026, 12, 10]} />
            <meshStandardMaterial color="#d97706" roughness={0.28} metalness={0.88} />
          </mesh>
        </group>

        {/* INTERIOR CORRIDOR SHELL (z = -0.1 .. -4.6) */}
        <mesh position={[0, 0.04, -2.35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[2.1, 4.6]} />
          <meshStandardMaterial color="#16111c" roughness={0.84} />
        </mesh>
        <mesh position={[-1.02, 1.35, -2.35]} receiveShadow>
          <boxGeometry args={[0.1, 2.7, 4.6]} />
          <meshStandardMaterial color="#1b1524" roughness={0.88} />
        </mesh>
        <mesh position={[1.02, 1.35, -2.35]} receiveShadow>
          <boxGeometry args={[0.1, 2.7, 4.6]} />
          <meshStandardMaterial color="#1b1524" roughness={0.88} />
        </mesh>
        <mesh position={[0, 2.66, -2.35]}>
          <boxGeometry args={[2.1, 0.08, 4.6]} />
          <meshStandardMaterial color="#120e18" roughness={0.9} />
        </mesh>

        {/* Interior Left Console Table (depth <= 0.42m strictly at x = -0.72, behind open door leaf) */}
        <mesh geometry={geos.consoleGeo} position={[-0.72, 0.38, -1.48]} castShadow receiveShadow>
          <meshStandardMaterial color="#2c1b12" roughness={0.82} />
        </mesh>

        {/* Hero Sealed Crate: either sitting on exterior porch threshold OR moved inside onto hallway console table */}
        <HeroCrateProp
          position={crateOnTable ? [-0.66, 0.74, -1.48] : [0.06, 0.12, 0.56]}
          rotation={[0, crateOnTable ? 0.35 : -0.18, 0]}
          scale={0.86}
          lidOpenProgress={lidOpenProgress}
        />

        {/* Twilight Dusk Mist */}
        <DriftingFogLayers frame={frame} color="#a5b4fc" opacity={0.14} />
      </group>

      {/* DEDICATED MACRO STAGE: Open Crate Interior + Gleaming Brass Key + Crimson-Sealed Waybill */}
      <group visible={isMacro}>
        <pointLight
          position={[0.38, 1.56, 1.35]}
          color="#fde68a"
          intensity={2.35}
          distance={4.8}
          decay={1.2}
        />
        <VolumetricLightCone
          position={[0.26, 1.36, 0.7]}
          rotation={[-Math.PI / 2 - 0.18, 0, 0.22]}
          color="#fb923c"
          height={1.45}
          topRadius={0.04}
          bottomRadius={0.42}
          opacity={0.1}
        />

        {/* Hallway Wood Console Backdrop Slab */}
        <mesh position={[0, 0.68, -0.22]} receiveShadow>
          <boxGeometry args={[1.65, 0.14, 0.95]} />
          <meshStandardMaterial color="#231610" roughness={0.88} />
        </mesh>

        {/* Open Multi-Part Crate + Brass Padlock Key Visible Behind Left */}
        <HeroCrateProp
          position={[-0.22, 0.74, -0.32]}
          rotation={[0.08, 0.42, 0]}
          scale={0.92}
          lidOpenProgress={0.92}
          showKeyInside={true}
        />

        {/* Crimson-Sealed Waybill ("PENGIRIM: AKU SUDAH DI DALAM") */}
        <LayeredDocumentProp
          texture={waybillTex}
          position={[0.04, 1.04, 0.12]}
          rotation={[-0.1, -0.06, 0.02]}
          width={0.34}
          height={0.43}
          folderColor="#3b1d17"
          waxSeal={true}
        />
      </group>
    </>
  );
};
