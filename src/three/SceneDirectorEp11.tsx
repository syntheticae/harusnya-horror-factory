import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep11Diorama, Ep11StageMode } from "./Ep11Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep11_timeline.json";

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

function computeEp11Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sMeet = SCENE_MAP.dialogue_meet;
  const sWalk = SCENE_MAP.walk_clue;
  const sLeave = SCENE_MAP.dialogue_leave;
  const sRev = SCENE_MAP.evidence_reveal;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const walkMid = sWalk.startFrame + Math.round(sWalk.durationFrames * 0.52);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.42);

  const swayX = Math.sin(frame * 0.042) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Hendra walking wet dark road in pouring rain with flashlight (clear headroom for safe-zone pill)
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.22, 0.06]) + swayX,
        interpolate(p, [0, 1], [1.46, 1.54]) + swayY,
        interpolate(p, [0, 1], [0.25, -0.25]),
      ],
      look: [0.02, 1.32, -2.25],
      fov: 52,
    };
  }

  // SCENE 1B: Reveal Tara standing alone under glowing amber Halte KM 19
  if (frame < sMeet.startFrame) {
    const p = clampInterp(frame, [hookMid, sMeet.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.08, 0.02]) + swayX,
        1.48 + swayY,
        interpolate(p, [0, 1], [-1.35, -1.78]),
      ],
      look: [-0.26, 1.44, -4.35],
      fov: 52,
    };
  }

  // SCENE 2: Dialogue Meet — Tara asking gently under amber lamp
  if (frame < sWalk.startFrame) {
    const p = clampInterp(frame, [sMeet.startFrame, sWalk.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.16, 0.06]) + swayX * 0.6,
        1.46 + swayY * 0.6,
        interpolate(p, [0, 1], [-2.05, -2.28]),
      ],
      look: [-0.22, 1.42, -4.2],
      fov: 50,
    };
  }

  // SCENE 3A: Walking together into dead-lamp rainy road (wide tracking upstream of barrier)
  if (frame < walkMid) {
    const p = clampInterp(frame, [sWalk.startFrame, walkMid], [0, 1]);
    const walkZ = interpolate(p, [0, 1], [-2.8, -1.35]);
    return {
      pos: [0.10 + swayX, 1.42 + swayY, walkZ + 2.65],
      look: [0.0, 1.24, walkZ],
      fov: 52,
    };
  }

  // SCENE 3B: Side-angle clue — Hendra notices Tara stays dry in pouring rain (upstream of z=+1.65 barrier!)
  if (frame < sLeave.startFrame) {
    const p = clampInterp(frame, [walkMid, sLeave.startFrame], [0, 1]);
    const walkZ = interpolate(p, [0, 1], [-1.35, -0.35]);
    return {
      pos: [-0.36 + swayX * 0.5, 1.38 + swayY * 0.5, walkZ + 1.88],
      look: [0.12, 1.34, walkZ],
      fov: 50,
    };
  }

  // SCENE 4: Dialogue Leave — Clear 3/4 two-shot upstream of barricade as Tara hands sealed envelope
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [sLeave.startFrame, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.14, -0.06]) + swayX * 0.5,
        1.48 + swayY * 0.5,
        interpolate(p, [0, 1], [1.48, 1.32]),
      ],
      look: [0.02, 1.34, -0.25],
      fov: 52,
    };
  }

  // SCENE 5A: Flashlight sweeps empty rainy road beside Hendra (Tara vanished)
  if (frame < revMid) {
    const p = clampInterp(frame, [sRev.startFrame, revMid], [0, 1]);
    const panicShake = Math.sin(frame * 0.72) * 0.008;
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.04]) + panicShake,
        1.46 + swayY * 0.5,
        interpolate(p, [0, 1], [1.56, 1.44]),
      ],
      look: [0.02, 1.32, -0.2],
      fov: 52,
    };
  }

  // SCENE 5B: Macro reveal of crimson-sealed KM 19 landslide report (clean gap below top overlay & above caption)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [revMid, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.02]) + swayX * 0.4,
        interpolate(p, [0, 1], [1.14, 1.1]) + swayY * 0.4,
        interpolate(p, [0, 1], [1.12, 0.96]),
      ],
      look: [0.0, 1.05, 0.08],
      fov: 50,
    };
  }

  // SCENE 6: Unbroken Punchline — Wide behind right shoulder (+2.1m clear of Hendra) looking down open road to glowing Halte KM 19
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.28, 0.34]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.62, 1.56]) + swayY * 0.3,
      interpolate(p, [0, 1], [3.48, 3.22]),
    ],
    look: [
      interpolate(p, [0, 1], [-0.08, -0.18]),
      interpolate(p, [0, 1], [1.26, 1.24]),
      interpolate(p, [0, 1], [-2.2, -4.3]),
    ],
    fov: 54,
  };
}

const CameraRigEp11: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp11Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep11World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;

  const sHook = SCENE_MAP.hook;
  const sMeet = SCENE_MAP.dialogue_meet;
  const sWalk = SCENE_MAP.walk_clue;
  const sLeave = SCENE_MAP.dialogue_leave;
  const sRev = SCENE_MAP.evidence_reveal;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const walkMid = sWalk.startFrame + Math.round(sWalk.durationFrames * 0.52);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.42);

  const isHookRoad = frame < hookMid;
  const isHookHalte = frame >= hookMid && frame < sMeet.startFrame;
  const isMeet = frame >= sMeet.startFrame && frame < sWalk.startFrame;
  const isWalk = frame >= sWalk.startFrame && frame < sLeave.startFrame;
  const isLeave = frame >= sLeave.startFrame && frame < sRev.startFrame;
  const isRevEmpty = frame >= sRev.startFrame && frame < revMid;
  const isRevMacro = frame >= revMid && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep11StageMode = isRevMacro ? "macro_evidence" : "road";

  const blackoutFrame = timeline.totalFrames - 28;
  const lampIntensity = frame >= blackoutFrame ? 0 : 2.8;
  const hazardPulse = 0.5 + 0.5 * Math.sin(frame * 0.22);

  // Dynamic Blocking Calculations (all road action upstream of z=+1.65 barrier)
  const walkRoadZ = clampInterp(frame, [sWalk.startFrame, sLeave.startFrame], [-2.8, -0.35]);
  const hendraHookZ = clampInterp(frame, [sHook.startFrame, hookMid], [-2.55, -2.05]);
  const recoilZ = clampInterp(frame, [sPunch.startFrame, sPunch.startFrame + 36], [1.18, 1.38]);
  const headSweepYaw = isRevEmpty ? Math.sin((frame - sRev.startFrame) * 0.09) * 0.48 : 0;

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isRevMacro ? 0.04 : palette.fogDensity]} />
      <CameraRigEp11 frame={frame} />

      <Ep11Diorama
        frame={frame}
        stageMode={stageMode}
        hazardPulse={hazardPulse}
        lampIntensity={lampIntensity}
      />

      {/* Beat 1A: Hendra walking rainy dark road with flashlight */}
      {isHookRoad && (
        <SeamlessCharacter
          role="hendra"
          frame={frame}
          position={[0.14, 0, hendraHookZ]}
          rotationY={0.14}
          expression="tense"
          headYaw={-0.16}
          walkPhase={frame * 0.22}
          rightArm={{ shoulderX: -0.78, elbowX: -0.62 }}
          holdingProp="flashlight"
        />
      )}

      {/* Beat 1B & Scene 2: Tara standing alone at Halte KM 19 holding sealed envelope */}
      {(isHookHalte || isMeet) && (
        <SeamlessCharacter
          role="ratna"
          frame={frame}
          position={[-0.18, 0, -4.18]}
          rotationY={0.22}
          expression="calm"
          headYaw={isMeet ? clampInterp(frame, [sMeet.startFrame, sMeet.startFrame + 28], [0.22, -0.06]) : 0.08}
          rightArm={{ shoulderX: -0.64, elbowX: -0.58 }}
          holdingProp="sealedEnvelope"
        />
      )}

      {/* Scene 3A & 3B: Hendra walks alongside eerily still-gliding Tara (0.68m clear gap) */}
      {isWalk && (
        <>
          <SeamlessCharacter
            role="hendra"
            frame={frame}
            position={[-0.34, 0, walkRoadZ]}
            rotationY={0.08}
            expression={frame >= walkMid ? "suspicious" : "tense"}
            headYaw={
              frame >= walkMid
                ? clampInterp(frame, [walkMid, walkMid + 24], [0.1, 0.56])
                : 0.18
            }
            walkPhase={frame * 0.22}
            rightArm={{ shoulderX: -0.78, elbowX: -0.62 }}
            holdingProp="flashlight"
          />
          <SeamlessCharacter
            role="ratna"
            frame={frame}
            position={[0.34, 0, walkRoadZ - 0.06]}
            rotationY={-0.06}
            expression="calm"
            walkPhase={0}
            rightArm={{ shoulderX: -0.58, elbowX: -0.52 }}
            holdingProp="sealedEnvelope"
          />
        </>
      )}

      {/* Scene 4: 3/4 Clear Two-Shot — Tara offers crimson-sealed envelope on dark road */}
      {isLeave && (
        <>
          <SeamlessCharacter
            role="hendra"
            frame={frame}
            position={[-0.38, 0, -0.25]}
            rotationY={0.48}
            expression="tense"
            headYaw={0.18}
            rightArm={{ shoulderX: -0.74, elbowX: -0.58 }}
            holdingProp="flashlight"
          />
          <SeamlessCharacter
            role="ratna"
            frame={frame}
            position={[0.32, 0, -0.18]}
            rotationY={-0.46}
            expression="calm"
            headYaw={-0.16}
            rightArm={{ shoulderX: -0.84, elbowX: -0.72 }}
            holdingProp="sealedEnvelope"
          />
        </>
      )}

      {/* Scene 5A: Hendra left alone on wet road sweeping flashlight, holding envelope */}
      {isRevEmpty && (
        <SeamlessCharacter
          role="hendra"
          frame={frame}
          position={[0.02, 0, -0.18]}
          rotationY={headSweepYaw * 0.55}
          expression="shocked"
          headYaw={headSweepYaw}
          leftArm={{ shoulderX: -0.88, elbowX: -0.72 }}
          rightArm={{ shoulderX: -0.86, elbowX: -0.64 }}
          holdingProp="flashlight"
          sweatProgress={clampInterp(frame, [sRev.startFrame, revMid], [0, 1])}
        />
      )}

      {/* Scene 6: Unbroken Punchline — Hendra positioned cleanly right-foreground (+0.58), road center wide open to Tara at glowing Halte KM 19 */}
      {isPunch && (
        <>
          <SeamlessCharacter
            role="hendra"
            frame={frame}
            position={[0.58, 0, recoilZ]}
            rotationY={2.30}
            expression="shocked"
            headYaw={clampInterp(frame, [sPunch.startFrame, sPunch.startFrame + 32], [-0.45, 0.08])}
            rightArm={{ shoulderX: -0.65, elbowX: -0.52 }}
            holdingProp="flashlight"
          />
          <SeamlessCharacter
            role="ratna"
            frame={frame}
            position={[-0.16, 0, -4.18]}
            rotationY={0.1}
            expression="calm"
            rightArm={{ shoulderX: -0.56, elbowX: -0.5 }}
            holdingProp="sealedEnvelope"
          />
        </>
      )}
    </>
  );
};

export const SceneDirectorEp11: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.24, 1.22, -0.45], fov: 50, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.22,
      }}
    >
      <Ep11World />
    </ThreeCanvas>
  );
};
