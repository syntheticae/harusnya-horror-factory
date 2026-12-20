import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LayeredDocumentProp } from "./HeroProps";
import {
  DriftingFogLayers,
  OUTDOOR_PALETTES,
  VolumetricLightCone,
} from "./OutdoorAtmosphere";
import {
  getAngkotBoard54Texture,
  getAngkotMirror54Texture,
  getDuskRoad54Texture,
  getRouteNotice54Texture,
  getRouteSign54Texture,
} from "./outdoorTextures";

export type Ep54StageMode = "road" | "macro_notice";

export type Ep54DioramaProps = {
  frame: number;
  stageMode: Ep54StageMode;
  isTwistBus?: boolean;
  doorOpenProgress?: number;
  ticketRelicProgress?: number;
  isTwistSign?: boolean;
};

/** Multi-part classic Indonesian blue angkot (trayek 06) with sliding passenger door, recessed dark cabin, headlights, wheels, route board, and rearview mirror screen. */
const HeroAngkot54Prop: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  frame: number;
  doorOpenProgress?: number;
  isTwistBus?: boolean;
  isTwistSign?: boolean;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  frame,
  doorOpenProgress = 0,
  isTwistBus = false,
  isTwistSign = false,
}) => {
  const baseBoardTex = useMemo(() => getAngkotBoard54Texture(false), []);
  const twistBoardTex = useMemo(() => getAngkotBoard54Texture(true), []);
  const punchBoardTex = useMemo(() => getAngkotBoard54Texture("punch"), []);
  const baseMirrorTex = useMemo(() => getAngkotMirror54Texture(false), []);
  const twistMirrorTex = useMemo(() => getAngkotMirror54Texture(true), []);

  const geos = useMemo(() => {
    const bodyLower = new RoundedBoxGeometry(1.04, 0.64, 0.84, 3, 0.04);
    const roof = new RoundedBoxGeometry(1.06, 0.14, 0.86, 3, 0.04);
    const hood = new RoundedBoxGeometry(0.26, 0.42, 0.80, 3, 0.035);
    return { bodyLower, roof, hood };
  }, []);

  const clampedOpen = Math.max(0, Math.min(1, doorOpenProgress));
  const slideX = clampedOpen * 0.42;
  const isRed = isTwistBus || isTwistSign;
  const accentColor = isRed ? "#dc2626" : "#fb923c";
  const boardTex = isTwistSign ? punchBoardTex : isTwistBus ? twistBoardTex : baseBoardTex;
  const idleY = Math.sin(frame * 0.88) * (isRed ? 0.005 : 0.0025);

  return (
    <group position={[position[0], position[1] + idleY, position[2]]} rotation={[0, rotationY, 0]}>
      {/* 4 Rubber Tires with silver hubcaps */}
      {[
        [-0.38, 0.38],
        [0.36, 0.38],
        [-0.38, -0.38],
        [0.36, -0.38],
      ].map(([wx, wz], wi) => (
        <group key={wi} position={[wx, 0.21, wz]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.21, 0.21, 0.12, 18]} />
            <meshStandardMaterial color="#111827" roughness={0.92} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.10, 0.10, 0.132, 14]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.34} metalness={0.78} />
          </mesh>
        </group>
      ))}

      {/* Lower Angkot Blue Chassis + Yellow Route Stripe */}
      <mesh geometry={geos.bodyLower} position={[0, 0.56, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1e3a5f" roughness={0.44} metalness={0.32} />
      </mesh>
      <mesh position={[0, 0.54, 0.424]}>
        <boxGeometry args={[1.00, 0.12, 0.012]} />
        <meshStandardMaterial color="#eab308" roughness={0.48} metalness={0.18} />
      </mesh>
      {/* Front stubby hood & dual round headlights (-X left-side nose so right side clears Karto) */}
      <mesh geometry={geos.hood} position={[-0.60, 0.48, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1d4ed8" roughness={0.44} metalness={0.3} />
      </mesh>
      {[-0.25, 0.25].map((hz, hi) => (
        <mesh key={hi} position={[-0.74, 0.48, hz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.066, 0.066, 0.03, 14]} />
          <meshStandardMaterial
            color={isRed ? "#fecaca" : "#fef08a"}
            emissive={isRed ? "#dc2626" : "#fb923c"}
            emissiveIntensity={1.08}
            roughness={0.32}
          />
        </mesh>
      ))}
      <mesh position={[-0.73, 0.30, 0]}>
        <boxGeometry args={[0.06, 0.09, 0.84]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.68} />
      </mesh>

      {/* Cabin Pillars + Roof + Recessed Dark Interior */}
      {[
        [-0.47, -0.37],
        [-0.47, 0.37],
        [0.47, -0.37],
        [0.47, 0.37],
      ].map(([px, pz], pi) => (
        <mesh key={pi} position={[px, 1.18, pz]} castShadow>
          <boxGeometry args={[0.09, 0.62, 0.09]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.44} metalness={0.32} />
        </mesh>
      ))}
      <mesh geometry={geos.roof} position={[0, 1.54, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1e40af" roughness={0.44} metalness={0.28} />
      </mesh>
      {/* Back cabin wall & bench seats */}
      <mesh position={[0, 1.16, -0.37]}>
        <boxGeometry args={[0.92, 0.60, 0.06]} />
        <meshStandardMaterial color="#0f172a" roughness={0.86} />
      </mesh>
      <mesh position={[-0.04, 0.90, -0.22]}>
        <boxGeometry args={[0.78, 0.08, 0.24]} />
        <meshStandardMaterial color="#3b1d2a" roughness={0.82} />
      </mesh>
      {/* Interior Cabin Ceiling Light Strip */}
      <mesh position={[0, 1.44, -0.02]}>
        <boxGeometry args={[0.58, 0.035, 0.09]} />
        <meshStandardMaterial
          color={isRed ? "#fecaca" : "#ffedd5"}
          emissive={accentColor}
          emissiveIntensity={isRed ? 1.05 : 0.78}
          roughness={0.38}
        />
      </mesh>
      <pointLight
        position={[0, 1.24, 0.14]}
        color={accentColor}
        intensity={clampedOpen > 0.05 ? (isRed ? 1.65 : 1.05) : 0.45}
        distance={3.4}
        decay={1.2}
      />

      {/* Illuminated Roof Route Board ("06 • PASAR LAMA") */}
      <group position={[0.06, 1.72, 0.26]}>
        <mesh castShadow>
          <boxGeometry args={[0.76, 0.26, 0.12]} />
          <meshStandardMaterial color="#111827" roughness={0.62} metalness={0.42} />
        </mesh>
        <mesh position={[0, 0, 0.064]}>
          <planeGeometry args={[0.70, 0.21]} />
          <meshStandardMaterial
            map={boardTex}
            emissive={accentColor}
            emissiveMap={boardTex}
            emissiveIntensity={isRed ? 0.62 : 0.46}
            roughness={0.78}
          />
        </mesh>
      </group>

      {/* Animated Sliding Side Passenger Door (+Z facing camera) */}
      <group position={[-0.04 - slideX, 1.16, 0.415]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.56, 0.04]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.44} metalness={0.32} />
        </mesh>
        <mesh position={[0, 0.10, 0.024]}>
          <planeGeometry args={[0.36, 0.24]} />
          <meshStandardMaterial
            color="#312e4f"
            roughness={0.28}
            metalness={0.3}
            transparent
            opacity={0.72}
          />
        </mesh>
      </group>

      {/* Mounted Side-Mirror Reflection Monitor facing +Z camera (compact left of Karto) */}
      <group position={[0.22, 1.18, 0.50]} rotation={[-0.05, 0.06, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.30, 0.08]} />
          <meshStandardMaterial color="#0f172a" roughness={0.55} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.043]}>
          <planeGeometry args={[0.37, 0.25]} />
          <meshStandardMaterial
            map={isTwistBus ? twistMirrorTex : baseMirrorTex}
            emissive={accentColor}
            emissiveMap={isTwistBus ? twistMirrorTex : baseMirrorTex}
            emissiveIntensity={isTwistBus ? 0.62 : 0.44}
            roughness={0.78}
          />
        </mesh>
      </group>
    </group>
  );
};

export const Ep54Diorama: React.FC<Ep54DioramaProps> = ({
  frame,
  stageMode,
  isTwistBus = false,
  doorOpenProgress = 0,
  ticketRelicProgress = 0,
  isTwistSign = false,
}) => {
  const palette = OUTDOOR_PALETTES.P5_TWILIGHT_DUSK;
  const roadTex = useMemo(() => getDuskRoad54Texture(3, 6), []);
  const baseSignTex = useMemo(() => getRouteSign54Texture(false), []);
  const twistSignTex = useMemo(() => getRouteSign54Texture(true), []);
  const noticeTex = useMemo(() => getRouteNotice54Texture(), []);
  const signFrameGeo = useMemo(() => new RoundedBoxGeometry(1.24, 0.36, 0.06, 3, 0.012), []);

  const isMacro = stageMode === "macro_notice";
  const clampedRelic = Math.max(0, Math.min(1, ticketRelicProgress));
  // Vanish angkot into dusk fog smoothly during punchline while keeping sign & red ticket relic
  const busVisible = clampedRelic < 0.38;
  const relicOpacity = Math.max(0, Math.min(1, (clampedRelic - 0.12) * 3.0));
  const lampPulse = isTwistBus ? 0.78 + 0.22 * Math.sin(frame * 0.65) : 0.94 + 0.06 * Math.sin(frame * 0.28);

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity + 0.04} color="#c4b5fd" />
      <directionalLight position={[1.8, 4.2, 3.4]} intensity={palette.fillIntensity} color={palette.fillColor} />
      <directionalLight position={[-2.2, 4.4, -3.5]} intensity={palette.rimIntensity} color={palette.rimColor} />

      <group visible={!isMacro}>
        {/* Damp dusk asphalt road */}
        <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[18, 22]} />
          <meshStandardMaterial map={roadTex} roughness={0.62} metalness={0.14} />
        </mesh>

        {/* Roadside dusk curb & low guard posts far outside center */}
        {[-1.56, -0.78, 0.0, 0.78, 1.56].map((gx, gi) => (
          <mesh key={gi} position={[gx, 0.24, -2.28]} castShadow>
            <boxGeometry args={[0.10, 0.48, 0.10]} />
            <meshStandardMaterial color="#334155" roughness={0.82} />
          </mesh>
        ))}

        {/* Dusk Street Lamp Pole cleanly outside left edge */}
        <group position={[-1.24, 0, -1.68]}>
          <mesh position={[0, 1.38, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.055, 2.76, 10]} />
            <meshStandardMaterial color="#1e1b2e" roughness={0.72} metalness={0.45} />
          </mesh>
          <mesh position={[0.24, 2.66, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.03, 0.50, 8]} />
            <meshStandardMaterial color="#1e1b2e" roughness={0.72} metalness={0.45} />
          </mesh>
          <mesh position={[0.46, 2.58, 0]}>
            <sphereGeometry args={[0.068, 12, 10]} />
            <meshStandardMaterial
              color={isTwistBus ? "#fecaca" : "#fed7aa"}
              emissive={isTwistBus ? "#dc2626" : "#fb923c"}
              emissiveIntensity={1.0 * lampPulse}
              roughness={0.35}
            />
          </mesh>
          <pointLight
            position={[0.46, 2.38, 0.2]}
            color={isTwistBus ? "#ef4444" : "#fb923c"}
            intensity={1.6 * lampPulse}
            distance={6.2}
            decay={1.2}
          />
        </group>

        {/* Overhead Roadside Route Sign Post (y = 2.34, clear of angkot roof board y = 1.72) */}
        <group position={[-0.02, 2.34, -1.78]}>
          <mesh geometry={signFrameGeo} castShadow>
            <meshStandardMaterial color="#120d1d" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[1.16, 0.30]} />
            <meshStandardMaterial
              map={isTwistSign ? twistSignTex : baseSignTex}
              emissive={isTwistSign ? "#dc2626" : "#fb923c"}
              emissiveMap={isTwistSign ? twistSignTex : baseSignTex}
              emissiveIntensity={isTwistSign ? 0.60 : 0.44}
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Sign steel pole at left corner behind bus so text stays clear */}
        <mesh position={[-0.58, 1.15, -1.84]}>
          <cylinderGeometry args={[0.032, 0.038, 2.30, 10]} />
          <meshStandardMaterial color="#1e1b2e" roughness={0.75} metalness={0.5} />
        </mesh>

        {busVisible && (
          <HeroAngkot54Prop
            position={[-0.64, 0, -1.24]}
            rotationY={0.14}
            frame={frame}
            doorOpenProgress={doorOpenProgress}
            isTwistBus={isTwistBus}
            isTwistSign={isTwistSign}
          />
        )}

        {/* Scene 6 Relic: Hanging Crimson Ticket Card attached cleanly to overhead sign bottom */}
        {relicOpacity > 0.02 && (
          <group position={[-0.22, 1.06, -1.78]}>
            <mesh position={[0, 0.58, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 1.16, 6]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.6} transparent opacity={relicOpacity} />
            </mesh>
            <mesh position={[0, 0, 0.01]} rotation={[0, 0.08, Math.sin(frame * 0.09) * 0.08]}>
              <boxGeometry args={[0.42, 0.24, 0.02]} />
              <meshStandardMaterial
                color="#7f1d1d"
                emissive="#dc2626"
                emissiveIntensity={0.48}
                roughness={0.78}
                transparent
                opacity={relicOpacity}
              />
            </mesh>
            <mesh position={[0, 0, 0.024]} rotation={[0, 0.08, Math.sin(frame * 0.09) * 0.08]}>
              <planeGeometry args={[0.38, 0.20]} />
              <meshStandardMaterial
                map={twistSignTex}
                emissive="#dc2626"
                emissiveMap={twistSignTex}
                emissiveIntensity={0.58}
                roughness={0.78}
                transparent
                opacity={relicOpacity}
              />
            </mesh>
          </group>
        )}

        <VolumetricLightCone position={[-0.1, 1.5, -1.1]} color="#fb923c" height={2.9} topRadius={0.22} bottomRadius={1.34} opacity={0.055} />
        <DriftingFogLayers frame={frame} color="#a5b4fc" opacity={0.09 + clampedRelic * 0.06} />
      </group>

      <group visible={isMacro}>
        <pointLight position={[0.35, 1.48, 1.28]} color="#ffedd5" intensity={2.2} distance={4.8} decay={1.2} />
        <pointLight position={[-0.55, 1.15, -0.4]} color="#ef4444" intensity={1.15} distance={3.8} decay={1.2} />
        <LayeredDocumentProp
          texture={noticeTex}
          position={[0, 1.04, 0]}
          rotation={[-0.08, 0.04, 0]}
          width={0.40}
          height={0.48}
          folderColor="#241b35"
          waxSeal={false}
        />
      </group>
    </>
  );
};
