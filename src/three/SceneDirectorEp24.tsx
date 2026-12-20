import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep24Diorama, Ep24StageMode } from "./Ep24Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep24_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

function clampInterp(
  frame: number,
  input: [number, number],
  output: [number, number],
  ease = Easing.bezier(0.25, 0.1, 0.25, 1)
): number {
  return interpolate(frame, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
}

type CameraTarget = {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
};

function computeEp24Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.elder_warn;
  const sBox = SCENE_MAP.cashbox_inspect;
  const sRev = SCENE_MAP.contract_reveal;
  const sBrk = SCENE_MAP.broker_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const boxMid = sBox.startFrame + Math.round(sBox.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Maghrib roadside village bend push-in framing koperasi signpost below hook pill
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.18, 0.04]) + swayX,
        1.46 + swayY,
        interpolate(p, [0, 1], [2.65, 2.02]),
      ],
      look: [-0.08, 1.72, -1.45],
      fov: 56,
    };
  }

  // SCENE 1B: Ratna walking toward dusk koperasi milestone
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [hookMid, sWarn.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.26, 0.18]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.46, 1.18]),
      ],
      look: [0.06, 1.24, -0.35],
      fov: 52,
    };
  }

  // SCENE 2: Two-shot village elder Hendra warning Ratna
  if (frame < sBox.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sBox.startFrame], [0, 1]);
    return {
      pos: [
        swayX * 0.7,
        1.44 + swayY * 0.7,
        interpolate(p, [0, 1], [1.90, 1.64]),
      ],
      look: [0.0, 1.28, -0.05],
      fov: 52,
    };
  }

  // SCENE 3A: Ratna stepping up to open brass-bound cash chest on stone plinth
  if (frame < boxMid) {
    const p = clampInterp(frame, [sBox.startFrame, boxMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.34, 0.22]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.10, 0.56]),
      ],
      look: [-0.16, 1.06, -1.22],
      fov: 50,
    };
  }

  // SCENE 3B: Macro high-angle push-in framing fresh Rp 100k cash stacks + red ink pad
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [boxMid, sRev.startFrame], [0, 1]);
    return {
      pos: [
        -0.12 + swayX * 0.3,
        interpolate(p, [0, 1], [1.36, 1.28]) + swayY * 0.3,
        interpolate(p, [0, 1], [-0.24, -0.44]),
      ],
      look: [-0.12, 0.88, -1.22],
      fov: 52,
    };
  }

  // SCENE 4A: Macro Koperasi Contract ("JAMINAN: 1 KELUARGA • JATUH TEMPO BESOK SUBUH")
  if (frame < revMid) {
    const p = clampInterp(frame, [sRev.startFrame, revMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, 0.0]) + swayX * 0.4,
        1.12 + swayY * 0.4,
        interpolate(p, [0, 1], [1.34, 1.20]),
      ],
      look: [0.0, 1.05, 0.0],
      fov: 52,
    };
  }

  // SCENE 4B: Tight shocked close-up on Ratna clutching contract
  if (frame < sBrk.startFrame) {
    const p = clampInterp(frame, [revMid, sBrk.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.72) * 0.008;
    return {
      pos: [
        interpolate(p, [0, 1], [0.04, -0.02]) + shake,
        1.42 + swayY * 0.5,
        interpolate(p, [0, 1], [0.84, 0.60]),
      ],
      look: [0.02, 1.34, -0.45],
      fov: 48,
    };
  }

  // SCENE 5: Eerie OTS (>= 2.1m behind Ratna -> Broker clear between chest and Ratna)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sBrk.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.30, 0.34]) + swayX * 0.4,
        1.48 + swayY * 0.4,
        interpolate(p, [0, 1], [2.02, 1.82]),
      ],
      look: [0.34, 1.38, -1.68],
      fov: 52,
    };
  }

  // SCENE 6: Unbroken Punchline — Awning dissolves, cash turns into dead leaves, crimson SUBUH INI: RATNA
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.06, -0.04]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.48, 1.56]) + swayY * 0.3,
      interpolate(p, [0, 1], [1.66, 1.24]),
    ],
    look: [
      -0.08,
      interpolate(p, [0, 1], [1.30, 1.66]),
      -1.66,
    ],
    fov: 56,
  };
}

const CameraRigEp24: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp24Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep24World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P5_TWILIGHT_DUSK;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.elder_warn;
  const sBox = SCENE_MAP.cashbox_inspect;
  const sRev = SCENE_MAP.contract_reveal;
  const sBrk = SCENE_MAP.broker_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const boxMid = sBox.startFrame + Math.round(sBox.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookWide = frame < hookMid;
  const isHookWalk = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sBox.startFrame;
  const isWalk = frame >= sBox.startFrame && frame < boxMid;
  const isBoxMacro = frame >= boxMid && frame < sRev.startFrame;
  const isMacroContract = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sBrk.startFrame;
  const isBroker = frame >= sBrk.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep24StageMode = isMacroContract ? "macro_contract" : "roadside";
  const chestOpenProgress =
    frame >= sBox.startFrame + 10
      ? clampInterp(frame, [sBox.startFrame + 10, sBox.startFrame + 56], [0, 1])
      : 0;
  const isTwistCash = frame >= sPunch.startFrame + 38;
  const stallVanishProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 34, timeline.totalFrames - 40], [0, 1])
    : 0;
  const isTwistSign = frame >= sPunch.startFrame + 66;
  const blackoutFrame = timeline.totalFrames - 28;
  const lanternIntensity = frame >= blackoutFrame ? 0 : 2.1 * (1 - stallVanishProgress * 0.9);

  const ratnaHookZ = clampInterp(frame, [hookMid, sWarn.startFrame], [0.22, -0.22]);
  const ratnaWalkZ = clampInterp(frame, [sBox.startFrame, boxMid], [-0.04, -0.66]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroContract ? 0.04 : palette.fogDensity]} />
      <CameraRigEp24 frame={frame} />

      <Ep24Diorama
        frame={frame}
        stageMode={stageMode}
        chestOpenProgress={chestOpenProgress}
        isTwistCash={isTwistCash}
        stallVanishProgress={stallVanishProgress}
        isTwistSign={isTwistSign}
        lanternIntensity={lanternIntensity}
      />

      {/* Scene 1B: Ratna walking toward misty roadside bend */}
      {isHookWalk && (
        <SeamlessCharacter
          role="ratna"
          frame={frame}
          position={[0.16, 0, ratnaHookZ]}
          rotationY={Math.PI - 0.18}
          expression="tense"
          walkPhase={frame * 0.16}
        />
      )}

      {/* Scene 2: Two-shot village elder Hendra warning Ratna */}
      {isWarn && (
        <>
          <SeamlessCharacter
            role="hendra"
            frame={frame}
            position={[-0.36, 0, 0.06]}
            rotationY={0.62}
            expression="tense"
            rightArm={{ shoulderX: -0.68, elbowX: -0.52 }}
          />
          <SeamlessCharacter
            role="ratna"
            frame={frame}
            position={[0.34, 0, 0.10]}
            rotationY={-0.68}
            expression="suspicious"
          />
        </>
      )}

      {/* Scene 3A: Ratna stepping close to stone milestone & cash chest */}
      {isWalk && (
        <SeamlessCharacter
          role="ratna"
          frame={frame}
          position={[0.20, 0, ratnaWalkZ]}
          rotationY={Math.PI + 0.14}
          expression="tense"
          walkPhase={frame * 0.17}
        />
      )}

      {/* Scene 4B: Shocked close-up on Ratna clutching red-inked contract */}
      {isShock && (
        <SeamlessCharacter
          role="ratna"
          frame={frame}
          position={[0.02, 0, -0.45]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          holdingProp="sealedEnvelope"
          sweatProgress={clampInterp(frame, [revMid, sBrk.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: OTS (>= 2.1m behind Ratna -> Broker clear between chest and Ratna) */}
      {isBroker && (
        <>
          <SeamlessCharacter
            role="ratna"
            frame={frame}
            position={[0.74, 0, -0.28]}
            rotationY={2.54}
            expression="shocked"
            headYaw={-0.12}
          />
          <SeamlessCharacter
            role="broker"
            frame={frame}
            position={[0.34, 0, -1.68]}
            rotationY={0.04}
            expression="smirk"
            headPitch={0.04}
          />
          <pointLight position={[0.34, 1.88, -1.46]} color="#fed7aa" intensity={1.45} distance={3.0} decay={1.2} />
        </>
      )}

      {/* Scene 6: Unbroken Punchline — Umbrella vanishes, dead leaves in chest, crimson SUBUH INI: RATNA */}
      {isPunch && (
        <SeamlessCharacter
          role="ratna"
          frame={frame}
          position={[0.56, 0, -0.46]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 10, sPunch.startFrame + 66], [0.44, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 68, sPunch.startFrame + 132], [0.0, -0.18])}
          rightArm={{ shoulderX: -0.66, elbowX: -0.56 }}
          holdingProp="sealedEnvelope"
          sweatProgress={1}
        />
      )}

      {isBoxMacro && <pointLight position={[-0.14, 1.38, -0.62]} color="#fed7aa" intensity={0.85} distance={2.2} decay={1.2} />}

      {isTwistSign && !isMacroContract && !isHookWide && (
        <pointLight position={[-0.08, 2.18, -1.36]} color="#ef4444" intensity={1.2} distance={3.4} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp24: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.18, 1.46, 2.65], fov: 56, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep24World />
    </ThreeCanvas>
  );
};
