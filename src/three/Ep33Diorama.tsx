import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp, StreetLampProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getForestSoil33Texture,
  getTimberBoard33Texture,
  getTimberPermit33Texture,
  getTimberSign33Texture,
} from "./outdoorTextures";

export type Ep33StageMode = "forest" | "macro_permit";

export type Ep33DioramaProps = {
  frame: number;
  stageMode: Ep33StageMode;
  isTwistTimber?: boolean;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Forest-edge teak timber trestle counter: illuminated price slate + stacked aged logs leaking red sap on twist. */
const HeroTimberYard33Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistTimber?: boolean;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistTimber = false,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getTimberBoard33Texture(false), []);
  const twistTex = useMemo(() => getTimberBoard33Texture(true), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.94, 0.78, 0.54, 3, 0.018);
    const frameGeo = new RoundedBoxGeometry(0.46, 0.34, 0.05, 3, 0.012);
    const rackGeo = new RoundedBoxGeometry(0.40, 0.05, 0.34, 2, 0.008);
    return { deskGeo, frameGeo, rackGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistTimber ? twistTex : baseTex;
  const transparent = opacity < 0.99;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Heavy Timber Auction Counter Table (y = 0..0.78) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.39, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#3b2616" roughness={0.88} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Illuminated Timber Auction Board (y = 1.08, top <= 1.27) */}
      <mesh geometry={geos.frameGeo} position={[-0.22, 1.08, -0.04]} castShadow>
        <meshStandardMaterial color="#1c140c" roughness={0.74} metalness={0.22} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.22, 1.08, -0.012]}>
        <planeGeometry args={[0.41, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistTimber ? "#ef4444" : "#f59e0b"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistTimber ? 0.62 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Stacked Aged Teak Logs on Timber Rack */}
      <mesh geometry={geos.rackGeo} position={[0.20, 0.805, 0.06]} castShadow receiveShadow>
        <meshStandardMaterial color="#23160c" roughness={0.90} transparent={transparent} opacity={opacity} />
      </mesh>
      {[
        [0.12, 0.89, 0.06],
        [0.28, 0.89, 0.06],
        [0.20, 1.00, 0.06],
      ].map(([lx, ly, lz], idx) => (
        <group key={idx} position={[lx, ly, lz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.072, 0.075, 0.34, 14]} />
            <meshStandardMaterial color="#4a2e18" roughness={0.92} transparent={transparent} opacity={opacity} />
          </mesh>
          {/* End-grain wood ring cap */}
          <mesh position={[0, 0, 0.172]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.062, 0.062, 0.008, 12]} />
            <meshStandardMaterial color="#9a6b3e" roughness={0.86} transparent={transparent} opacity={opacity} />
          </mesh>
          {/* Organic Dark Crimson Sap Ooze Streak Along Lower Log Seam on Twist */}
          {isTwistTimber && (
            <group position={[idx === 1 ? 0.018 : -0.016, -0.018, 0.175]} rotation={[0, 0, idx === 0 ? 0.28 : idx === 1 ? -0.24 : 0.16]}>
              <mesh position={[0, -0.01, 0]}>
                <cylinderGeometry args={[0.008, 0.005, 0.052, 8]} />
                <meshStandardMaterial
                  color="#7f1d1d"
                  emissive="#991b1b"
                  emissiveIntensity={0.28 * opacity}
                  roughness={0.24}
                  transparent={transparent}
                  opacity={opacity}
                />
              </mesh>
              <mesh position={[0, -0.032, 0.002]}>
                <sphereGeometry args={[0.012, 10, 10]} />
                <meshStandardMaterial
                  color="#991b1b"
                  emissive="#b91c1c"
                  emissiveIntensity={0.32 * opacity}
                  roughness={0.22}
                  transparent={transparent}
                  opacity={opacity}
                />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Left-Edge Sepia Oil Bulb (clear of Scene 5 villain face) */}
      <mesh position={[-0.42, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistTimber ? "#fca5a5" : "#fde68a"}
          emissive={isTwistTimber ? "#ef4444" : "#f59e0b"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.36, 1.34, 0.14]}
        color={isTwistTimber ? "#f87171" : "#ffd8a8"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep33Diorama: React.FC<Ep33DioramaProps> = ({
  frame,
  stageMode,
  isTwistTimber = false,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P4_SEPIA_NOIR;
  const soilTex = useMemo(() => getForestSoil33Texture(3, 6), []);
  const baseSignTex = useMemo(() => getTimberSign33Texture(false), []);
  const twistSignTex = useMemo(() => getTimberSign33Texture(true), []);
  const permitTex = useMemo(() => getTimberPermit33Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_permit";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistTimber ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const dustOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#ffd8a8" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Misty Forest Dirt Auction Ground */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={soilTex} roughness={0.92} />
        </mesh>

        {/* Flanking Gnarled Forest Tree Trunks (sides clear of center) */}
        {[
          [-1.32, -0.7, 0.14],
          [-1.44, -2.5, 0.17],
          [1.32, -0.7, 0.15],
          [1.44, -2.5, 0.16],
        ].map(([tx, tz, rad], i) => (
          <group key={i} position={[tx, 0, tz]}>
            <mesh position={[0, 1.8, 0]} castShadow>
              <cylinderGeometry args={[rad * 0.8, rad, 3.6, 10]} />
              <meshStandardMaterial color="#1f150d" roughness={0.95} />
            </mesh>
            <mesh position={[0, 3.4, 0]}>
              <sphereGeometry args={[0.72, 10, 10]} />
              <meshStandardMaterial color="#12140c" roughness={0.96} />
            </mesh>
          </group>
        ))}

        {/* Distant Forest Ridge Silhouettes in Sepia Mist */}
        <mesh position={[-2.4, 2.0, -9.2]}>
          <coneGeometry args={[1.5, 4.2, 7]} />
          <meshStandardMaterial color="#120d08" roughness={0.96} />
        </mesh>
        <mesh position={[2.2, 2.3, -9.8]}>
          <coneGeometry args={[1.7, 4.6, 7]} />
          <meshStandardMaterial color="#120d08" roughness={0.96} />
        </mesh>

        <StreetLampProp position={[-1.34, 0, -2.15]} rotationY={0.18} lightColor="#f59e0b" beamOpacity={0.10} lightIntensity={2.1} />
        <StreetLampProp position={[1.34, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#fbbf24" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Timber Arch Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#2e1e11" roughness={0.86} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#2e1e11" roughness={0.86} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#181109" roughness={0.80} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#f59e0b"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Hero Prop: Timber Auction Rack & Stacked Teak Logs */}
        <HeroTimberYard33Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistTimber={isTwistTimber}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Wet Sawdust Patch & Red Chalk Stick Remaining in Scene 6 */}
        {dustOpacity > 0.02 && (
          <group position={[0.24, 0.012, -0.78]}>
            <mesh rotation={[-Math.PI / 2, 0, 0.3]}>
              <circleGeometry args={[0.16, 12]} />
              <meshStandardMaterial color="#926337" roughness={0.94} transparent opacity={dustOpacity} />
            </mesh>
            <mesh position={[0.04, 0.015, 0.02]} rotation={[0, 0.8, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.012, 0.012, 0.09, 8]} />
              <meshStandardMaterial color="#dc2626" roughness={0.75} transparent opacity={dustOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#fbbf24" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#ffd8a8" opacity={0.14 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Teak Transport Permit */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#ffd8a8" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={permitTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#291a0d"
          waxSeal={true}
        />
      </group>
    </>
  );
};
