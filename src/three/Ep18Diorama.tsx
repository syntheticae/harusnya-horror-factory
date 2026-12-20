import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import { DriftingFogLayers, OUTDOOR_PALETTES, VolumetricLightCone } from "./OutdoorAtmosphere";
import {
  getContainerSteel18Texture,
  getManifestDeed18Texture,
  getShiftBoard18Texture,
  getWarehouseFloorTexture,
} from "./outdoorTextures";

export type Ep18StageMode = "dock" | "macro_deed";

export type Ep18DioramaProps = {
  frame: number;
  stageMode: Ep18StageMode;
  boxOpenProgress?: number;
  gateCloseProgress?: number;
  isTwistBoard?: boolean;
  neonFlickerIntensity?: number;
};

/** Multi-Part Rolling Cart + Hinged Steel Manifest Box revealing Wax-Sealed Insurance Policy. */
const HeroManifestCartProp: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  boxOpenProgress?: number;
  manifestTex: ReturnType<typeof getManifestDeed18Texture>;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  boxOpenProgress = 0,
  manifestTex,
}) => {
  const clampedOpen = Math.max(0, Math.min(1, boxOpenProgress));
  const lidAngle = -clampedOpen * 1.48;

  const geos = useMemo(() => {
    const deckGeo = new RoundedBoxGeometry(0.56, 0.045, 0.44, 3, 0.01);
    const boxBaseGeo = new RoundedBoxGeometry(0.4, 0.14, 0.32, 3, 0.012);
    const lidGeo = new RoundedBoxGeometry(0.42, 0.036, 0.34, 3, 0.01);
    return { deckGeo, boxBaseGeo, lidGeo };
  }, []);

  return (
    <group position={position} rotation={rotation}>
      {/* Four Industrial Swivel Caster Wheels */}
      {[
        [-0.22, 0.045, -0.16],
        [0.22, 0.045, -0.16],
        [-0.22, 0.045, 0.16],
        [0.22, 0.045, 0.16],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.032, 14]} />
          <meshStandardMaterial color="#18181b" roughness={0.65} metalness={0.5} />
        </mesh>
      ))}

      {/* Four Corner Cart Legs */}
      {[
        [-0.22, 0.28, -0.16],
        [0.22, 0.28, -0.16],
        [-0.22, 0.28, 0.16],
        [0.22, 0.28, 0.16],
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.4, 10]} />
          <meshStandardMaterial color="#334155" roughness={0.44} metalness={0.82} />
        </mesh>
      ))}

      {/* Steel Platform Deck */}
      <mesh geometry={geos.deckGeo} position={[0, 0.49, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.48} metalness={0.78} />
      </mesh>

      {/* Openable Hinged Manifest Case Sitting on Cart Deck */}
      <group position={[0, 0.51, 0]}>
        <mesh geometry={geos.boxBaseGeo} position={[0, 0.07, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#27323f" roughness={0.46} metalness={0.76} />
        </mesh>
        {/* Dark Interior Lining */}
        <mesh position={[0, 0.135, 0]}>
          <boxGeometry args={[0.34, 0.015, 0.26]} />
          <meshStandardMaterial color="#0f172a" roughness={0.88} />
        </mesh>

        {/* Manifest Deed Sheet & 3D Red Wax Seal Inside Case */}
        <group position={[0, 0.146, 0.01]} rotation={[0, 0.06, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.24, 0.22]} />
            <meshStandardMaterial map={manifestTex} roughness={0.82} />
          </mesh>
          <mesh position={[0.07, 0.006, 0.065]}>
            <cylinderGeometry args={[0.022, 0.024, 0.008, 16]} />
            <meshStandardMaterial color="#dc2626" roughness={0.38} />
          </mesh>
        </group>

        {/* Hinged Rear Steel Lid */}
        <group position={[0, 0.145, -0.15]} rotation={[lidAngle, 0, 0]}>
          <mesh geometry={geos.lidGeo} position={[0, 0.014, 0.15]} castShadow>
            <meshStandardMaterial color="#334155" roughness={0.44} metalness={0.82} />
          </mesh>
          <mesh position={[0, 0.035, 0.29]}>
            <boxGeometry args={[0.1, 0.014, 0.024]} />
            <meshStandardMaterial color="#b45309" roughness={0.32} metalness={0.86} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const Ep18Diorama: React.FC<Ep18DioramaProps> = ({
  frame,
  stageMode,
  boxOpenProgress = 0,
  gateCloseProgress = 0,
  isTwistBoard = false,
  neonFlickerIntensity = 2.4,
}) => {
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;
  const floorTex = useMemo(() => getWarehouseFloorTexture(3, 3), []);
  const containerTex = useMemo(() => getContainerSteel18Texture(), []);
  const normalBoardTex = useMemo(() => getShiftBoard18Texture(false), []);
  const twistBoardTex = useMemo(() => getShiftBoard18Texture(true), []);
  const manifestTex = useMemo(() => getManifestDeed18Texture(), []);

  const geos = useMemo(() => {
    const boardFrameGeo = new RoundedBoxGeometry(1.30, 0.44, 0.06, 3, 0.012);
    return { boardFrameGeo };
  }, []);

  const isMacro = stageMode === "macro_deed";
  // Yellow-black barrier arm lowers from +1.48 rad (raised UP) to +0.04 rad (closed ACROSS dock)
  const clampedGate = Math.max(0, Math.min(1, gateCloseProgress));
  const armAngleZ = 1.48 - clampedGate * 1.44;

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#99f6e4" />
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

      {/* SEMI-OUTDOOR INDUSTRIAL LOADING DOCK CORRIDOR */}
      <group visible={!isMacro}>
        {/* Industrial Concrete Dock Floor */}
        <mesh position={[0, 0, -0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial map={floorTex} roughness={0.78} />
        </mesh>

        {/* Left & Right Ribbed Shipping Containers (strictly |x| >= 0.88 leaving central corridor clear) */}
        <mesh position={[-1.56, 1.3, -1.2]} castShadow receiveShadow>
          <boxGeometry args={[1.32, 2.6, 5.2]} />
          <meshStandardMaterial map={containerTex} roughness={0.56} metalness={0.52} />
        </mesh>
        <mesh position={[1.56, 1.3, -1.2]} castShadow receiveShadow>
          <boxGeometry args={[1.32, 2.6, 5.2]} />
          <meshStandardMaterial map={containerTex} roughness={0.56} metalness={0.52} />
        </mesh>

        {/* Overhead Teal Fluorescent Dock Fixture */}
        <group position={[0, 2.74, -0.45]}>
          <mesh>
            <boxGeometry args={[0.96, 0.06, 0.18]} />
            <meshStandardMaterial color="#18181b" roughness={0.5} metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.88, 10]} />
            <meshStandardMaterial
              color="#ccfbf1"
              emissive="#5eead4"
              emissiveIntensity={neonFlickerIntensity > 0 ? 1.8 : 0.1}
              roughness={0.28}
            />
          </mesh>
          {neonFlickerIntensity > 0 && (
            <>
              <VolumetricLightCone
                position={[0, -1.25, 0]}
                color="#5eead4"
                height={2.4}
                topRadius={0.14}
                bottomRadius={0.92}
                opacity={0.075}
              />
              <pointLight
                position={[0, -0.14, 0.08]}
                color="#99f6e4"
                intensity={neonFlickerIntensity}
                distance={6.8}
                decay={1.2}
                castShadow
                shadow-mapSize={[512, 512]}
              />
            </>
          )}
        </group>

        {/* Rear Loading Dock Gantry & Animated Barrier Arm (z = -2.02) */}
        <group position={[0, 0, -2.02]}>
          <mesh position={[-0.74, 1.45, 0]} castShadow>
            <boxGeometry args={[0.16, 2.9, 0.16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.72} />
          </mesh>
          <mesh position={[0.74, 1.45, 0]} castShadow>
            <boxGeometry args={[0.16, 2.9, 0.16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.72} />
          </mesh>
          <mesh position={[0, 2.78, 0]} castShadow>
            <boxGeometry args={[1.64, 0.24, 0.18]} />
            <meshStandardMaterial color="#0f172a" roughness={0.62} metalness={0.68} />
          </mesh>

          {/* Motorized Barrier Gate Box on Left Post */}
          <mesh position={[-0.72, 0.52, 0.1]} castShadow>
            <boxGeometry args={[0.22, 1.04, 0.22]} />
            <meshStandardMaterial color="#d97706" roughness={0.44} metalness={0.42} />
          </mesh>

          {/* Animated Striped Barrier Arm swinging down horizontally */}
          <group position={[-0.64, 0.96, 0.12]} rotation={[0, 0, armAngleZ]}>
            {[0, 1, 2, 3, 4, 5].map((segIdx) => (
              <mesh key={segIdx} position={[0.12 + segIdx * 0.22, 0, 0]} castShadow>
                <boxGeometry args={[0.21, 0.07, 0.04]} />
                <meshStandardMaterial
                  color={segIdx % 2 === 0 ? "#fbbf24" : "#111827"}
                  roughness={0.45}
                />
              </mesh>
            ))}
          </group>
        </group>

        {/* Illuminated Overhead Digital LED Shift Board (y = 2.48, always above barrier arm) */}
        <group position={[0, 2.48, -1.9]}>
          <mesh geometry={geos.boardFrameGeo} castShadow>
            <meshStandardMaterial color="#0f172a" roughness={0.62} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[1.22, 0.38]} />
            <meshStandardMaterial
              map={isTwistBoard ? twistBoardTex : normalBoardTex}
              emissive="#ffffff"
              emissiveMap={isTwistBoard ? twistBoardTex : normalBoardTex}
              emissiveIntensity={isTwistBoard ? 0.58 : 0.36}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Multi-Part Cart + Openable Steel Manifest Case */}
        <HeroManifestCartProp
          position={[-0.34, 0, -0.58]}
          rotation={[0, 0.24, 0]}
          boxOpenProgress={boxOpenProgress}
          manifestTex={manifestTex}
        />
        {boxOpenProgress > 0.2 && (
          <pointLight
            position={[-0.22, 0.92, -0.34]}
            color="#fef3c7"
            intensity={0.65}
            distance={2.1}
            decay={1.2}
          />
        )}

        <DriftingFogLayers frame={frame} color="#5eead4" opacity={0.13} />
      </group>

      {/* DEDICATED MACRO STAGE: Layered Cargo Manifest Policy ("POLIS JIWA RP 3,5 M") */}
      <group visible={isMacro}>
        <pointLight
          position={[-0.36, 1.48, 1.28]}
          color="#99f6e4"
          intensity={2.25}
          distance={4.8}
          decay={1.2}
        />
        <pointLight
          position={[0.55, 1.15, -0.4]}
          color="#fbbf24"
          intensity={1.15}
          distance={3.8}
          decay={1.2}
        />
        <LayeredDocumentProp
          texture={manifestTex}
          position={[0, 0.96, 0]}
          rotation={[-0.08, -0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#134e4a"
          waxSeal={true}
        />
      </group>
    </>
  );
};
