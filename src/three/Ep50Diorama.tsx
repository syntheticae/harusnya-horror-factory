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
  getCodWaybill50Texture,
  getCourierScreen50Texture,
  getMoonRailGround50Texture,
  getParcelLabel50Texture,
  getRailSign50Texture,
} from "./outdoorTextures";

export type Ep50StageMode = "crossing" | "macro_waybill";

export type Ep50DioramaProps = {
  frame: number;
  stageMode: Ep50StageMode;
  isTwistCrossing?: boolean;
  boxOpenProgress?: number;
  parcelVanishProgress?: number;
  isTwistSign?: boolean;
};

/** St. Andrew's X-cross railroad warning signal post with dual hooded alternating lamps. */
const RailCrossingSignal50Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  frame: number;
  isTwistCrossing?: boolean;
}> = ({ position = [0, 0, 0], rotationY = 0, frame, isTwistCrossing = false }) => {
  const pulseA = Math.sin(frame * 0.55) > 0;
  const lampColor = isTwistCrossing ? "#dc2626" : "#f59e0b";
  const intensityA = isTwistCrossing ? (pulseA ? 1.18 : 0.16) : 0.85;
  const intensityB = isTwistCrossing ? (!pulseA ? 1.18 : 0.16) : 0.42;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Concrete pedestal base */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.16, 0.26]} />
        <meshStandardMaterial color="#334155" roughness={0.88} />
      </mesh>
      {/* Striped steel signal pole */}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[0, 0.28 + i * 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.044, 0.24, 14]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? "#cbd5e1" : "#111827"}
            roughness={0.55}
            metalness={0.45}
          />
        </mesh>
      ))}
      {/* Crossed X-blades (St. Andrew's cross) */}
      <group position={[0, 1.72, 0.055]}>
        {[-0.78, 0.78].map((ang, i) => (
          <group key={i} rotation={[0, 0, ang]}>
            <mesh castShadow>
              <boxGeometry args={[0.54, 0.095, 0.018]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
            </mesh>
            {[-0.22, 0.22].map((tx, ti) => (
              <mesh key={ti} position={[tx, 0, 0.01]}>
                <boxGeometry args={[0.095, 0.095, 0.008]} />
                <meshStandardMaterial color="#dc2626" roughness={0.55} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      {/* Twin Hooded Warning Lamps */}
      <mesh position={[0, 1.38, 0.01]}>
        <boxGeometry args={[0.42, 0.045, 0.045]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.65} />
      </mesh>
      {[
        [-0.16, intensityA],
        [0.16, intensityB],
      ].map(([lx, glow], idx) => (
        <group key={idx} position={[lx, 1.38, 0.055]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.082, 0.088, 0.06, 18]} />
            <meshStandardMaterial color="#0f172a" roughness={0.48} metalness={0.72} />
          </mesh>
          <mesh position={[0, 0, 0.032]}>
            <circleGeometry args={[0.066, 18]} />
            <meshStandardMaterial
              color={lampColor}
              emissive={lampColor}
              emissiveIntensity={glow}
              roughness={0.35}
            />
          </mesh>
          {/* Upper rain hood visor */}
          <mesh position={[0, 0.068, 0.045]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.13, 0.02, 0.075]} />
            <meshStandardMaterial color="#0f172a" roughness={0.55} metalness={0.7} />
          </mesh>
        </group>
      ))}
      <pointLight
        position={[0, 1.38, 0.24]}
        color={lampColor}
        intensity={isTwistCrossing ? 1.55 : 0.72}
        distance={3.8}
        decay={1.2}
      />
    </group>
  );
};

/** Multi-part PBR night courier scooter oriented along local X (front -X, rear hollow cargo box +X). */
const HeroCourierScooter50Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistCrossing?: boolean;
  boxOpenProgress?: number;
  parcelOpacity?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistCrossing = false,
  boxOpenProgress = 0,
  parcelOpacity = 1,
}) => {
  const baseScreenTex = useMemo(() => getCourierScreen50Texture(false), []);
  const twistScreenTex = useMemo(() => getCourierScreen50Texture(true), []);
  const baseLabelTex = useMemo(() => getParcelLabel50Texture(false), []);
  const twistLabelTex = useMemo(() => getParcelLabel50Texture(true), []);

  const geos = useMemo(() => {
    const floorGeo = new RoundedBoxGeometry(0.50, 0.08, 0.26, 3, 0.02);
    const apronGeo = new RoundedBoxGeometry(0.20, 0.58, 0.29, 3, 0.03);
    const rearBodyGeo = new RoundedBoxGeometry(0.46, 0.28, 0.28, 3, 0.04);
    const seatGeo = new RoundedBoxGeometry(0.44, 0.11, 0.24, 3, 0.04);
    const parcelGeo = new RoundedBoxGeometry(0.22, 0.18, 0.22, 2, 0.012);
    return { floorGeo, apronGeo, rearBodyGeo, seatGeo, parcelGeo };
  }, []);

  const clampedOpen = Math.max(0, Math.min(1, boxOpenProgress));
  const screenTex = isTwistCrossing ? twistScreenTex : baseScreenTex;
  const labelTex = isTwistCrossing ? twistLabelTex : baseLabelTex;
  const headlampColor = isTwistCrossing ? "#fca5a5" : "#e0f2fe";
  const headlampEmissive = isTwistCrossing ? "#ef4444" : "#bae6fd";

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Twin rubber tires + metallic alloy rims (grounded cleanly at y = 0) */}
      {[-0.40, 0.26].map((wx, wi) => (
        <group key={wi} position={[wx, 0.19, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.19, 0.19, 0.095, 22]} />
            <meshStandardMaterial color="#111317" roughness={0.86} metalness={0.08} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.112, 0.112, 0.105, 16]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.32} metalness={0.82} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.125, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Front suspension fork struts */}
      {[-0.07, 0.07].map((fz, fi) => (
        <mesh key={fi} position={[-0.36, 0.36, fz]} rotation={[0, 0, -0.22]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.38, 12]} />
          <meshStandardMaterial color="#64748b" roughness={0.34} metalness={0.82} />
        </mesh>
      ))}

      {/* Kickstand leaning to camera side (+Z) */}
      <mesh position={[-0.06, 0.13, 0.14]} rotation={[0.38, 0, 0.18]}>
        <cylinderGeometry args={[0.01, 0.01, 0.28, 8]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.78} />
      </mesh>

      {/* Beveled scooter bodywork */}
      <mesh geometry={geos.floorGeo} position={[-0.08, 0.26, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.68} metalness={0.28} />
      </mesh>
      <mesh geometry={geos.apronGeo} position={[-0.31, 0.56, 0]} rotation={[0, 0, -0.18]} castShadow receiveShadow>
        <meshStandardMaterial color="#18473c" roughness={0.48} metalness={0.35} />
      </mesh>
      <mesh geometry={geos.rearBodyGeo} position={[0.18, 0.44, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#18473c" roughness={0.48} metalness={0.35} />
      </mesh>
      {/* Reflective silver side trim */}
      <mesh position={[0.18, 0.47, 0.145]}>
        <boxGeometry args={[0.34, 0.025, 0.012]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.7} />
      </mesh>
      {/* Red rear tail lamp */}
      <mesh position={[0.415, 0.48, 0]}>
        <boxGeometry args={[0.022, 0.065, 0.14]} />
        <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={1.1} roughness={0.35} />
      </mesh>
      {/* Stepped vinyl seat */}
      <mesh geometry={geos.seatGeo} position={[0.13, 0.62, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#14171c" roughness={0.82} />
      </mesh>

      {/* Steering stem + Handlebars + Grips + Mirrors */}
      <mesh position={[-0.26, 0.84, 0]} rotation={[0, 0, -0.16]} castShadow>
        <cylinderGeometry args={[0.032, 0.038, 0.24, 14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.65} />
      </mesh>
      <mesh position={[-0.24, 0.94, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.48, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.48} metalness={0.75} />
      </mesh>
      {[-0.25, 0.25].map((mz, mi) => (
        <group key={mi} position={[-0.28, 0.94, mz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.08, 10]} />
            <meshStandardMaterial color="#111317" roughness={0.9} />
          </mesh>
          <mesh position={[-0.08, 0.045, mz > 0 ? 0.04 : -0.04]} rotation={[mz > 0 ? 0.35 : -0.35, 0, 0.45]}>
            <cylinderGeometry args={[0.008, 0.008, 0.14, 8]} />
            <meshStandardMaterial color="#64748b" roughness={0.4} metalness={0.85} />
          </mesh>
          <mesh position={[-0.12, 0.095, mz > 0 ? 0.065 : -0.065]}>
            <boxGeometry args={[0.02, 0.052, 0.082]} />
            <meshStandardMaterial color="#0f172a" roughness={0.38} metalness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Glowing LED Headlamp + Volumetric forward light beam */}
      <mesh position={[-0.415, 0.80, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.068, 0.058, 0.04, 18]} />
        <meshStandardMaterial color="#0f172a" roughness={0.42} metalness={0.75} />
      </mesh>
      <mesh position={[-0.438, 0.80, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <circleGeometry args={[0.056, 18]} />
        <meshStandardMaterial
          color={headlampColor}
          emissive={headlampEmissive}
          emissiveIntensity={1.65}
          roughness={0.28}
        />
      </mesh>
      <VolumetricLightCone
        position={[-1.08, 0.64, 0]}
        rotation={[0, 0, Math.PI / 2 + 0.22]}
        color={isTwistCrossing ? "#ef4444" : "#bae6fd"}
        height={1.4}
        topRadius={0.07}
        bottomRadius={0.48}
        opacity={0.11}
      />
      <pointLight
        position={[-0.68, 0.78, 0.12]}
        color={headlampEmissive}
        intensity={1.75}
        distance={4.2}
        decay={1.2}
      />

      {/* Central Riser Bracket + Unobstructed Handlebar Courier App Screen (facing camera +Z, roughness 0.78) */}
      <mesh position={[-0.22, 1.04, 0.04]}>
        <cylinderGeometry args={[0.012, 0.014, 0.18, 10]} />
        <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.8} />
      </mesh>
      <group position={[-0.20, 1.13, 0.08]} rotation={[-0.18, 0.14, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.23, 0.18, 0.018]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.65} />
        </mesh>
        <mesh position={[0, 0, 0.011]}>
          <planeGeometry args={[0.21, 0.16]} />
          <meshStandardMaterial
            map={screenTex}
            emissive={isTwistCrossing ? "#dc2626" : "#38bdf8"}
            emissiveMap={screenTex}
            emissiveIntensity={isTwistCrossing ? 0.62 : 0.56}
            roughness={0.78}
          />
        </mesh>
      </group>

      {/* Rear Rack + Hollow 5-Panel Courier Cargo Box (hinged lid opens backward to expose parcel) */}
      <mesh position={[0.34, 0.66, 0]} castShadow>
        <boxGeometry args={[0.38, 0.025, 0.34]} />
        <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.75} />
      </mesh>
      <group position={[0.34, 0.68, 0]}>
        {/* Bottom */}
        <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 0.03, 0.34]} />
          <meshStandardMaterial color="#0f3a34" roughness={0.58} metalness={0.28} />
        </mesh>
        {/* Back wall (-Z) */}
        <mesh position={[0, 0.18, -0.155]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 0.34, 0.03]} />
          <meshStandardMaterial color="#0f3a34" roughness={0.58} metalness={0.28} />
        </mesh>
        {/* Front wall (+Z, slightly lower rim for better visibility into box when open) */}
        <mesh position={[0, 0.15, 0.155]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 0.28, 0.03]} />
          <meshStandardMaterial color="#0f3a34" roughness={0.58} metalness={0.28} />
        </mesh>
        {/* Reflective strip on cargo box front (+Z) */}
        <mesh position={[0, 0.16, 0.173]}>
          <boxGeometry args={[0.32, 0.032, 0.008]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.65} />
        </mesh>
        {/* Left & Right walls */}
        <mesh position={[-0.165, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.03, 0.34, 0.34]} />
          <meshStandardMaterial color="#0f3a34" roughness={0.58} metalness={0.28} />
        </mesh>
        <mesh position={[0.165, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.03, 0.34, 0.34]} />
          <meshStandardMaterial color="#0f3a34" roughness={0.58} metalness={0.28} />
        </mesh>

        {/* Twine-tied COD Parcel inside hollow box */}
        {parcelOpacity > 0.02 && (
          <group position={[0, 0.16, 0.0]} rotation={[0, -0.12, 0]}>
            <mesh geometry={geos.parcelGeo} castShadow receiveShadow>
              <meshStandardMaterial
                color="#a67c52"
                roughness={0.88}
                transparent={parcelOpacity < 0.99}
                opacity={parcelOpacity}
              />
            </mesh>
            {/* Crossed twine ribbons */}
            <mesh position={[0, 0.002, 0]}>
              <boxGeometry args={[0.228, 0.186, 0.016]} />
              <meshStandardMaterial
                color="#e5dac3"
                roughness={0.82}
                transparent={parcelOpacity < 0.99}
                opacity={parcelOpacity}
              />
            </mesh>
            <mesh position={[0, 0.002, 0]}>
              <boxGeometry args={[0.016, 0.186, 0.228]} />
              <meshStandardMaterial
                color="#e5dac3"
                roughness={0.82}
                transparent={parcelOpacity < 0.99}
                opacity={parcelOpacity}
              />
            </mesh>
            {/* Top label (+Y) */}
            <mesh position={[0, 0.094, 0.01]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.145, 0.145]} />
              <meshStandardMaterial
                map={labelTex}
                emissive={isTwistCrossing ? "#dc2626" : "#38bdf8"}
                emissiveMap={labelTex}
                emissiveIntensity={isTwistCrossing ? 0.38 * parcelOpacity : 0.14 * parcelOpacity}
                roughness={0.82}
                transparent={parcelOpacity < 0.99}
                opacity={parcelOpacity}
              />
            </mesh>
            {/* Front label (+Z) */}
            <mesh position={[0, 0.01, 0.114]}>
              <planeGeometry args={[0.13, 0.13]} />
              <meshStandardMaterial
                map={labelTex}
                roughness={0.82}
                transparent={parcelOpacity < 0.99}
                opacity={parcelOpacity}
              />
            </mesh>
          </group>
        )}

        {/* Hinged Cargo Box Lid (pivots along back edge -Z so camera at +Z sees inside) */}
        <group position={[0, 0.35, -0.17]} rotation={[-clampedOpen * 1.65, 0, 0]}>
          <mesh position={[0, 0.02, 0.17]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.042, 0.36]} />
            <meshStandardMaterial color="#134e4a" roughness={0.52} metalness={0.32} />
          </mesh>
          {/* Metallic Latch Clasp */}
          <mesh position={[0, 0.005, 0.355]}>
            <boxGeometry args={[0.08, 0.036, 0.018]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.32} metalness={0.85} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const Ep50Diorama: React.FC<Ep50DioramaProps> = ({
  frame,
  stageMode,
  isTwistCrossing = false,
  boxOpenProgress = 0,
  parcelVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;
  const groundTex = useMemo(() => getMoonRailGround50Texture(3, 6), []);
  const baseSignTex = useMemo(() => getRailSign50Texture(false), []);
  const twistSignTex = useMemo(() => getRailSign50Texture(true), []);
  const waybillTex = useMemo(() => getCodWaybill50Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.18, 0.40, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_waybill";
  const clampedVanish = Math.max(0, Math.min(1, parcelVanishProgress));
  const parcelOpacity = Math.max(0, 1 - clampedVanish);
  const relicOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity + 0.04} color="#b8d4ff" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        <MoonBackdrop position={[0.62, 4.95, -10.5]} color="#dbeafe" moonRadius={0.56} />

        {/* Wet moonlit crossing asphalt + ballast road */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.78} />
        </mesh>

        {/* Dual Steel Railroad Tracks + Timber Sleepers crossing X-axis at z = -1.55 and -2.25 */}
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i} position={[-5.1 + i * 0.68, 0.016, -1.9]} receiveShadow>
            <boxGeometry args={[0.14, 0.032, 0.96]} />
            <meshStandardMaterial color="#2a221d" roughness={0.92} />
          </mesh>
        ))}
        {[-1.55, -2.25].map((rz, ri) => (
          <mesh key={ri} position={[0, 0.052, rz]} castShadow receiveShadow>
            <boxGeometry args={[14, 0.055, 0.068]} />
            <meshStandardMaterial color="#64748b" roughness={0.34} metalness={0.86} />
          </mesh>
        ))}

        {/* Distant Dark Pine Tree Silhouettes flanking center moonlight corridor */}
        {[
          [-3.2, -9.2, 2.6],
          [-2.0, -9.8, 2.2],
          [2.2, -9.6, 2.5],
          [3.5, -9.0, 2.8],
        ].map(([tx, tz, th], ti) => (
          <group key={ti} position={[tx, 0, tz]}>
            <mesh position={[0, th * 0.45, 0]}>
              <coneGeometry args={[0.85, th, 8]} />
              <meshStandardMaterial color="#060d18" roughness={0.95} />
            </mesh>
            <mesh position={[0, th * 0.78, 0]}>
              <coneGeometry args={[0.62, th * 0.72, 8]} />
              <meshStandardMaterial color="#050b14" roughness={0.95} />
            </mesh>
          </group>
        ))}

        <StreetLampProp position={[-1.42, 0, -2.55]} rotationY={0.18} lightColor="#7dd3fc" beamOpacity={0.10} lightIntensity={2.0} />
        <StreetLampProp position={[1.42, 0, -3.95]} rotationY={Math.PI - 0.18} lightColor="#b8d4ff" beamOpacity={0.08} lightIntensity={1.6} />

        {/* Overhead Crossing Arch Signboard (y = 2.22) */}
        <group position={[-0.06, 0, -2.35]}>
          <mesh position={[-0.56, 1.20, 0]} castShadow>
            <boxGeometry args={[0.08, 2.40, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.78} metalness={0.42} />
          </mesh>
          <mesh position={[0.56, 1.20, 0]} castShadow>
            <boxGeometry args={[0.08, 2.40, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.78} metalness={0.42} />
          </mesh>
          <mesh position={[0, 2.22, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#09111e" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.22, 0.034]}>
            <planeGeometry args={[1.10, 0.34]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#38bdf8"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.58 : 0.38}
              roughness={0.78}
            />
          </mesh>
        </group>

        <RailCrossingSignal50Prop
          position={[-0.82, 0, -1.46]}
          rotationY={0.14}
          frame={frame}
          isTwistCrossing={isTwistCrossing}
        />

        <HeroCourierScooter50Prop
          position={[-0.30, 0, -1.04]}
          rotationY={0.16}
          isTwistCrossing={isTwistCrossing}
          boxOpenProgress={boxOpenProgress}
          parcelOpacity={parcelOpacity}
        />

        {/* Scene 6 Relic: Muddy Torn Crimson Waybill & Stained Banknote beside the tracks */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.014, -0.78]}>
            <mesh position={[-0.02, 0.002, -0.05]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.10, 0.14]} />
              <meshStandardMaterial color="#991b1b" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[0.06, 0.006, 0.04]} rotation={[-Math.PI / 2, 0, 0.42]}>
              <boxGeometry args={[0.11, 0.055, 0.006]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.86} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#7dd3fc" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#7dd3fc" opacity={0.12 + clampedVanish * 0.07} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#dbeafe" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={waybillTex}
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
