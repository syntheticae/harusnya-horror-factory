import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import { DriftingFogLayers, OUTDOOR_PALETTES, VolumetricLightCone } from "./OutdoorAtmosphere";
import {
  getDispenserScreen23Texture,
  getParkingSign23Texture,
  getParkingTicket23Texture,
  getWetAsphaltTexture,
} from "./outdoorTextures";

export type Ep23StageMode = "basement" | "macro_ticket";

export type Ep23DioramaProps = {
  frame: number;
  stageMode: Ep23StageMode;
  isGateTwist?: boolean;
  barrierClosedProgress?: number;
  boothVanishProgress?: number;
  isTwistSign?: boolean;
  lampIntensity?: number;
};

/** Multi-part basement parking ticket dispenser anchored on concrete curb island. */
const HeroTicketDispenser23Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  isGateTwist?: boolean;
}> = ({ position = [0, 0, 0], rotationY = 0, isGateTwist = false }) => {
  const normalScreenTex = useMemo(() => getDispenserScreen23Texture(false), []);
  const twistScreenTex = useMemo(() => getDispenserScreen23Texture(true), []);

  const geos = useMemo(() => {
    const islandGeo = new RoundedBoxGeometry(0.86, 0.14, 0.54, 3, 0.03);
    const bodyGeo = new RoundedBoxGeometry(0.46, 1.18, 0.34, 3, 0.024);
    const hoodGeo = new RoundedBoxGeometry(0.50, 0.09, 0.39, 3, 0.018);
    return { islandGeo, bodyGeo, hoodGeo };
  }, []);

  const activeScreenTex = isGateTwist ? twistScreenTex : normalScreenTex;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Permanent Concrete Curb Island (y = 0..0.14) */}
      <mesh geometry={geos.islandGeo} position={[0, 0.07, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#334155" roughness={0.86} />
      </mesh>
      {/* Yellow/Black Hazard Curb Edge Strip */}
      <mesh position={[0, 0.07, 0.272]}>
        <boxGeometry args={[0.82, 0.06, 0.012]} />
        <meshStandardMaterial color="#eab308" roughness={0.62} />
      </mesh>

      {/* Main Steel Ticket Kiosk Body (top y = 1.44, clear below y=2.18 gantry) */}
      <mesh geometry={geos.bodyGeo} position={[0, 0.73, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.44} metalness={0.68} />
      </mesh>
      {/* Weather Hood Cap */}
      <mesh geometry={geos.hoodGeo} position={[0, 1.36, 0.01]} castShadow>
        <meshStandardMaterial color="#0f766e" roughness={0.42} metalness={0.6} />
      </mesh>

      {/* Recessed Illuminated LED Screen Facing Camera (+Z) */}
      <mesh position={[0, 1.04, 0.173]}>
        <planeGeometry args={[0.36, 0.22]} />
        <meshStandardMaterial
          map={activeScreenTex}
          emissive={isGateTwist ? "#ef4444" : "#34d399"}
          emissiveMap={activeScreenTex}
          emissiveIntensity={0.64}
          roughness={0.78}
        />
      </mesh>

      {/* Glowing Green Push Button */}
      <mesh position={[-0.08, 0.78, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.042, 0.048, 0.025, 18]} />
        <meshStandardMaterial
          color={isGateTwist ? "#dc2626" : "#10b981"}
          emissive={isGateTwist ? "#dc2626" : "#10b981"}
          emissiveIntensity={1.1}
          roughness={0.32}
        />
      </mesh>

      {/* Thermal Ticket Dispenser Slot + Protruding White Ticket */}
      <mesh position={[0.09, 0.78, 0.174]}>
        <boxGeometry args={[0.14, 0.036, 0.016]} />
        <meshStandardMaterial color="#090d14" roughness={0.5} metalness={0.8} />
      </mesh>
      <mesh position={[0.09, 0.74, 0.205]} rotation={[0.45, 0, 0]}>
        <boxGeometry args={[0.09, 0.09, 0.004]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
      </mesh>
    </group>
  );
};

/** Hinged Mechanical Basement Parking Barrier Gate (rotates from upright +1.22 rad down to 0 rad). */
const HeroBarrierGate23Prop: React.FC<{
  position?: [number, number, number];
  barrierClosedProgress?: number;
}> = ({ position = [0, 0, 0], barrierClosedProgress = 0 }) => {
  const clampedClosed = Math.max(0, Math.min(1, barrierClosedProgress));
  // 0 = raised nearly vertical (+1.22 rad), 1 = horizontal locked (0 rad)
  const armAngle = (1 - clampedClosed) * 1.22;

  const boxGeo = useMemo(() => new RoundedBoxGeometry(0.28, 0.88, 0.28, 3, 0.02), []);

  return (
    <group position={position}>
      {/* Orange/Yellow Steel Motor Pedestal */}
      <mesh geometry={boxGeo} position={[0, 0.44, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#b45309" roughness={0.46} metalness={0.62} />
      </mesh>
      <mesh position={[0, 0.89, 0]} castShadow>
        <boxGeometry args={[0.30, 0.06, 0.30]} />
        <meshStandardMaterial color="#18181b" roughness={0.5} metalness={0.7} />
      </mesh>

      {/* Boom Arm Pivot on Motor Housing */}
      <group position={[0.10, 0.76, 0.15]} rotation={[0, 0, armAngle]}>
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.06, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.82} />
        </mesh>
        {/* Alternating Red/White Striped Boom Bar Extending Right Across Lane */}
        {[0, 1, 2, 3, 4].map((idx) => (
          <mesh key={idx} position={[0.16 + idx * 0.22, 0, 0]} castShadow>
            <boxGeometry args={[0.21, 0.065, 0.032]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#dc2626" : "#e2e8f0"}
              emissive={idx % 2 === 0 && clampedClosed > 0.5 ? "#7f1d1d" : "#000000"}
              emissiveIntensity={0.45}
              roughness={0.48}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const Ep23Diorama: React.FC<Ep23DioramaProps> = ({
  frame,
  stageMode,
  isGateTwist = false,
  barrierClosedProgress = 0,
  boothVanishProgress = 0,
  isTwistSign = false,
  lampIntensity = 2.2,
}) => {
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;
  const asphaltTex = useMemo(() => getWetAsphaltTexture(3, 5), []);
  const normalSignTex = useMemo(() => getParkingSign23Texture(false), []);
  const twistSignTex = useMemo(() => getParkingSign23Texture(true), []);
  const ticketTex = useMemo(() => getParkingTicket23Texture(), []);

  const boardFrameGeo = useMemo(() => new RoundedBoxGeometry(1.12, 0.38, 0.06, 3, 0.012), []);
  const isMacro = stageMode === "macro_ticket";
  const clampedVanish = Math.max(0, Math.min(1, boothVanishProgress));
  const boothOpacity = Math.max(0, 1 - clampedVanish);
  const showBooth = boothOpacity > 0.02;

  // Flicker fluorescent tube slightly during gate lock twist
  const tubeFlicker =
    isGateTwist && frame % 17 < 2 ? 0.65 : 1.0;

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

      {/* SEMI-OUTDOOR BASEMENT B3 PARKING RAMP */}
      <group visible={!isMacro}>
        {/* Wet Concrete Basement Floor */}
        <mesh position={[0, 0, -0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[12, 14]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.82} metalness={0.08} />
        </mesh>

        {/* Left & Right Structural Concrete Columns (|x| >= 1.82 leaving center clear) */}
        {[
          [-1.92, -0.6],
          [-1.92, -2.6],
          [1.92, -0.6],
          [1.92, -2.6],
        ].map(([cx, cz], idx) => (
          <group key={idx} position={[cx, 0, cz]}>
            <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.42, 3.0, 0.42]} />
              <meshStandardMaterial color="#1e293b" roughness={0.9} />
            </mesh>
            {/* Hazard Yellow/Black Striping Band */}
            <mesh position={[0, 0.72, 0]}>
              <boxGeometry args={[0.44, 0.22, 0.44]} />
              <meshStandardMaterial color="#ca8a04" roughness={0.68} />
            </mesh>
          </group>
        ))}

        {/* High Basement Ramp Ceiling Beam Open to Night Tunnel Mist */}
        <mesh position={[0, 3.08, -1.6]} receiveShadow>
          <boxGeometry args={[5.4, 0.22, 5.2]} />
          <meshStandardMaterial color="#0f172a" roughness={0.92} />
        </mesh>

        {/* Overhead Teal Fluorescent Strip Tube + Volumetric Cone */}
        {lampIntensity > 0 && (
          <group position={[0.18, 2.86, -1.18]}>
            <mesh>
              <boxGeometry args={[1.18, 0.06, 0.14]} />
              <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.7} />
            </mesh>
            <mesh position={[0, -0.04, 0]}>
              <boxGeometry args={[1.08, 0.025, 0.07]} />
              <meshStandardMaterial
                color={isGateTwist ? "#fca5a5" : "#99f6e4"}
                emissive={isGateTwist ? "#ef4444" : "#2dd4bf"}
                emissiveIntensity={1.6 * tubeFlicker}
              />
            </mesh>
            <VolumetricLightCone
              position={[0, -1.35, 0]}
              color={isGateTwist ? "#fca5a5" : "#99f6e4"}
              height={2.5}
              topRadius={0.14}
              bottomRadius={1.08}
              opacity={0.08 * tubeFlicker}
            />
            <pointLight
              position={[0, -0.25, 0.1]}
              color={isGateTwist ? "#fca5a5" : "#99f6e4"}
              intensity={lampIntensity * tubeFlicker}
              distance={6.8}
              decay={1.2}
              castShadow
              shadow-mapSize={[512, 512]}
            />
          </group>
        )}

        {/* Hero Prop 1: Ticket Dispenser Pedestal */}
        <HeroTicketDispenser23Prop
          position={[-0.18, 0, -1.22]}
          rotationY={0.06}
          isGateTwist={isGateTwist}
        />

        {/* Hero Prop 2: Mechanical Parking Barrier Gate */}
        <HeroBarrierGate23Prop
          position={[-0.86, 0, -1.42]}
          barrierClosedProgress={barrierClosedProgress}
        />

        {/* Permanent Rear Steel Gantry Signboard (y = 2.18, clearly visible above props) */}
        <group position={[-0.08, 0, -1.88]}>
          <mesh position={[-0.46, 1.18, 0]} castShadow>
            <boxGeometry args={[0.09, 2.36, 0.09]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.75} />
          </mesh>
          <mesh position={[0.46, 1.18, 0]} castShadow>
            <boxGeometry args={[0.09, 2.36, 0.09]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.75} />
          </mesh>
          <mesh position={[0, 2.18, 0]} geometry={boardFrameGeo} castShadow>
            <meshStandardMaterial color="#0f172a" roughness={0.65} metalness={0.5} />
          </mesh>
          <mesh position={[0, 2.18, 0.034]}>
            <planeGeometry args={[1.04, 0.33]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : normalSignTex}
              emissive={isTwistSign ? "#ef4444" : "#2dd4bf"}
              emissiveMap={isTwistSign ? twistSignTex : normalSignTex}
              emissiveIntensity={isTwistSign ? 0.58 : 0.34}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Mirage Guard Booth Kiosk on Far Right (dissolves cleanly in Scene 6, clear of x=0.36 villain sightline) */}
        {showBooth && (
          <group position={[1.18, 0, -1.68]}>
            <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.68, 2.1, 0.72]} />
              <meshStandardMaterial
                color="#132a27"
                roughness={0.74}
                transparent={boothOpacity < 0.99}
                opacity={boothOpacity}
              />
            </mesh>
            <mesh position={[0, 1.48, 0.365]}>
              <planeGeometry args={[0.48, 0.42]} />
              <meshStandardMaterial
                color="#99f6e4"
                emissive="#14b8a6"
                emissiveIntensity={0.28 * boothOpacity}
                transparent={boothOpacity < 0.99}
                opacity={boothOpacity}
              />
            </mesh>
          </group>
        )}

        <DriftingFogLayers frame={frame} color="#99f6e4" opacity={0.12 + clampedVanish * 0.06} />
      </group>

      {/* DEDICATED MACRO STAGE: Parking Ticket ("DENDA >00:00: 1 NYAWA • SISA KUOTA KELUAR: NOL") */}
      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#ccfbf1" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#94a3b8" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={ticketTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#0f2926"
          waxSeal={true}
        />
      </group>
    </>
  );
};
