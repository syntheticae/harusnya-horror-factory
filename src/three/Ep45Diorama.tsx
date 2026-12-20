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
  getMoonAsphalt45Texture,
  getPlateBoard45Texture,
  getPlateReceipt45Texture,
  getPlateSign45Texture,
  getPlateWheel45Texture,
} from "./outdoorTextures";

export type Ep45StageMode = "booth" | "macro_receipt";

export type Ep45DioramaProps = {
  frame: number;
  stageMode: Ep45StageMode;
  isTwistBooth?: boolean;
  wheelAngle?: number;
  yardVanishProgress?: number;
  isTwistSign?: boolean;
};

/** Moonlit plate press booth: tariff placard + iron hand-press die frame, glowing aluminum plate & flywheel. */
const HeroPlatePress45Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isTwistBooth?: boolean;
  wheelAngle?: number;
  opacity?: number;
  flickerMul?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  isTwistBooth = false,
  wheelAngle = 0,
  opacity = 1,
  flickerMul = 1,
}) => {
  const baseTex = useMemo(() => getPlateBoard45Texture(false), []);
  const twistTex = useMemo(() => getPlateBoard45Texture(true), []);
  const wheelTex = useMemo(() => getPlateWheel45Texture(), []);
  const geos = useMemo(() => {
    const deskGeo = new RoundedBoxGeometry(0.86, 0.82, 0.50, 3, 0.018);
    const boardFrameGeo = new RoundedBoxGeometry(0.42, 0.34, 0.05, 3, 0.012);
    const pressBedGeo = new RoundedBoxGeometry(0.32, 0.06, 0.22, 3, 0.010);
    return { deskGeo, boardFrameGeo, pressBedGeo };
  }, []);

  if (opacity <= 0.02) return null;

  const activeTex = isTwistBooth ? twistTex : baseTex;
  const transparent = opacity < 0.99;
  const dieBob = Math.sin(wheelAngle * 1.2) * 0.018;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Steel Moonlit Booth Counter Base (y = 0..0.82) */}
      <mesh geometry={geos.deskGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#0f172a" roughness={0.78} metalness={0.32} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Cool Blue / Crimson Front Trim Strip */}
      <mesh position={[0, 0.78, 0.254]}>
        <boxGeometry args={[0.84, 0.055, 0.014]} />
        <meshStandardMaterial color={isTwistBooth ? "#dc2626" : "#60a5fa"} roughness={0.52} metalness={0.45} transparent={transparent} opacity={opacity} />
      </mesh>

      {/* Left Tariff Placard (x = -0.20, max y = 1.23) */}
      <mesh geometry={geos.boardFrameGeo} position={[-0.20, 1.06, -0.04]} castShadow>
        <meshStandardMaterial color="#09111e" roughness={0.76} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[-0.20, 1.06, -0.012]}>
        <planeGeometry args={[0.37, 0.29]} />
        <meshStandardMaterial
          map={activeTex}
          emissive={isTwistBooth ? "#ef4444" : "#60a5fa"}
          emissiveMap={activeTex}
          emissiveIntensity={(isTwistBooth ? 0.64 : 0.42) * opacity * flickerMul}
          roughness={0.78}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Right Cast-Iron Hand-Press Die Frame + Aluminum License Plate + Flywheel (x <= +0.34, y <= 1.24) */}
      <mesh geometry={geos.pressBedGeo} position={[0.16, 0.85, 0.0]} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.58} metalness={0.62} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Left & Right Die Columns + Upper Crosshead (max y = 1.23) */}
      <mesh position={[0.05, 1.04, 0.0]} castShadow>
        <boxGeometry args={[0.045, 0.34, 0.12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.56} metalness={0.65} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[0.27, 1.04, 0.0]} castShadow>
        <boxGeometry args={[0.045, 0.34, 0.12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.56} metalness={0.65} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[0.16, 1.19, 0.0]} castShadow>
        <boxGeometry args={[0.27, 0.065, 0.13]} />
        <meshStandardMaterial color="#1e293b" roughness={0.52} metalness={0.68} transparent={transparent} opacity={opacity} />
      </mesh>
      {/* Die Ram & Glowing Aluminum Plate Blank */}
      <mesh position={[0.14, 1.05 + dieBob, 0.0]}>
        <boxGeometry args={[0.12, 0.09, 0.09]} />
        <meshStandardMaterial color="#475569" roughness={0.44} metalness={0.75} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[0.14, 0.90, 0.03]}>
        <boxGeometry args={[0.16, 0.018, 0.075]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#e2e8f0"}
          emissive={isTwistBooth ? "#ef4444" : "#38bdf8"}
          emissiveIntensity={(isTwistBooth ? 0.85 : 0.25) * opacity}
          roughness={0.45}
          metalness={0.5}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {/* Rotating Iron Press Flywheel */}
      <group position={[0.21, 1.03, 0.078]} rotation={[0, 0, wheelAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.115, 0.115, 0.024, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.68} metalness={0.45} transparent={transparent} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <circleGeometry args={[0.106, 24]} />
          <meshStandardMaterial
            map={wheelTex}
            color={isTwistBooth ? "#f87171" : "#93c5fd"}
            emissive={isTwistBooth ? "#ef4444" : "#3b82f6"}
            emissiveMap={wheelTex}
            emissiveIntensity={(isTwistBooth ? 0.72 : 0.38) * opacity}
            roughness={0.66}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Left Hanging Cool Blue Bulb strictly clear of left placard edge (-0.41) */}
      <mesh position={[-0.46, 1.38, 0.08]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color={isTwistBooth ? "#fca5a5" : "#dbeafe"}
          emissive={isTwistBooth ? "#ef4444" : "#60a5fa"}
          emissiveIntensity={1.6 * opacity * flickerMul}
          roughness={0.3}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[-0.32, 1.34, 0.16]}
        color={isTwistBooth ? "#f87171" : "#60a5fa"}
        intensity={1.75 * opacity * flickerMul}
        distance={5.4}
        decay={1.2}
      />
    </group>
  );
};

export const Ep45Diorama: React.FC<Ep45DioramaProps> = ({
  frame,
  stageMode,
  isTwistBooth = false,
  wheelAngle = 0,
  yardVanishProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;
  const groundTex = useMemo(() => getMoonAsphalt45Texture(3, 6), []);
  const baseSignTex = useMemo(() => getPlateSign45Texture(false), []);
  const twistSignTex = useMemo(() => getPlateSign45Texture(true), []);
  const receiptTex = useMemo(() => getPlateReceipt45Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_receipt";
  const clampedVanish = Math.max(0, Math.min(1, yardVanishProgress));
  const yardOpacity = Math.max(0, 1 - clampedVanish);
  const flickerMul = isTwistBooth ? 0.74 + 0.26 * Math.sin(frame * 0.65) : 1;
  const relicOpacity = Math.max(0, Math.min(1, (clampedVanish - 0.18) * 1.4));

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} color="#b8d4ff" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        <MoonBackdrop position={[0.58, 4.95, -10.5]} color="#dbeafe" moonRadius={0.56} />

        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 20]} />
          <meshStandardMaterial map={groundTex} roughness={0.82} />
        </mesh>

        {/* Roadside Curb Guardrail Posts & Distant Night Skyline */}
        {[
          [-1.22, -0.5],
          [-1.22, -2.2],
          [1.22, -0.5],
          [1.22, -2.2],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 0.46, pz]} castShadow>
            <boxGeometry args={[0.10, 0.92, 0.10]} />
            <meshStandardMaterial color="#1e293b" roughness={0.78} metalness={0.45} />
          </mesh>
        ))}
        <mesh position={[-2.6, 1.9, -9.2]}>
          <boxGeometry args={[1.9, 3.8, 1.4]} />
          <meshStandardMaterial color="#050912" roughness={0.94} />
        </mesh>
        <mesh position={[2.6, 2.0, -9.5]}>
          <boxGeometry args={[1.8, 4.0, 1.4]} />
          <meshStandardMaterial color="#050912" roughness={0.94} />
        </mesh>

        <StreetLampProp position={[-1.36, 0, -2.15]} rotationY={0.18} lightColor="#7dd3fc" beamOpacity={0.10} lightIntensity={2.0} />
        <StreetLampProp position={[1.36, 0, -3.65]} rotationY={Math.PI - 0.18} lightColor="#b8d4ff" beamOpacity={0.09} lightIntensity={1.6} />

        {/* Overhead Roadside License Plate Booth Sign (y = 2.18) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.82} />
          </mesh>
          <mesh position={[0.48, 1.18, 0]} castShadow>
            <boxGeometry args={[0.08, 2.36, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.82} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#09111e" roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#ef4444" : "#60a5fa"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.56 : 0.36}
              roughness={0.78}
            />
          </mesh>
        </group>

        <HeroPlatePress45Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.05}
          isTwistBooth={isTwistBooth}
          wheelAngle={wheelAngle}
          opacity={yardOpacity}
          flickerMul={flickerMul}
        />

        {/* Embossed Crimson License Plate & Invoice Left on Moonlit Asphalt in Scene 6 */}
        {relicOpacity > 0.02 && (
          <group position={[0.24, 0.014, -0.78]}>
            <mesh position={[0, 0.008, 0.02]} rotation={[-Math.PI / 2, 0, 0.25]}>
              <boxGeometry args={[0.16, 0.068, 0.012]} />
              <meshStandardMaterial color="#b91c1c" roughness={0.45} metalness={0.65} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[-0.02, 0.002, -0.05]} rotation={[-Math.PI / 2, 0, -0.35]}>
              <planeGeometry args={[0.09, 0.13]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.92} transparent opacity={relicOpacity} />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[0, 1.5, -1.1]} color="#7dd3fc" height={2.9} topRadius={0.24} bottomRadius={1.32} opacity={0.07} />
        <DriftingFogLayers frame={frame} color="#7dd3fc" opacity={0.12 + clampedVanish * 0.06} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#dbeafe" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={receiptTex}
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
