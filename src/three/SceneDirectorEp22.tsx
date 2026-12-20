import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep22Diorama, Ep22StageMode } from "./Ep22Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep22_timeline.json";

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

function computeEp22Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.shopper_warn;
  const sGaze = SCENE_MAP.mirror_gaze;
  const sRev = SCENE_MAP.tag_reveal;
  const sDeal = SCENE_MAP.dealer_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const gazeMid = sGaze.startFrame + Math.round(sGaze.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Night antique alley push-in framing stall banner below hook pill & mirror cleanly
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.18, 0.04]) + swayX,
        1.46 + swayY,
        interpolate(p, [0, 1], [2.65, 2.02]),
      ],
      look: [-0.06, 1.72, -1.45],
      fov: 56,
    };
  }

  // SCENE 1B: Sari (feminine rig) strolling into lantern-lit market alley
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

  // SCENE 2: Two-shot shopper Aldi warning Sari in market alley
  if (frame < sGaze.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sGaze.startFrame], [0, 1]);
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

  // SCENE 3A: Sari walking closer to carved mahogany standing mirror
  if (frame < gazeMid) {
    const p = clampInterp(frame, [sGaze.startFrame, gazeMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.34, 0.22]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.10, 0.56]),
      ],
      look: [-0.14, 1.18, -1.22],
      fov: 50,
    };
  }

  // SCENE 3B: Macro push-in framing carved mahogany frame + grinning reflection
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [gazeMid, sRev.startFrame], [0, 1]);
    return {
      pos: [
        -0.14 + swayX * 0.3,
        1.08 + swayY * 0.3,
        interpolate(p, [0, 1], [-0.14, -0.34]),
      ],
      look: [-0.14, 1.02, -1.22],
      fov: 50,
    };
  }

  // SCENE 4A: Macro Auction Tag ("PEMILIK LAMA 4 ORANG • MENUNGGU BERTUKAR TEMPAT")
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

  // SCENE 4B: Tight shocked close-up on Sari clutching auction tag
  if (frame < sDeal.startFrame) {
    const p = clampInterp(frame, [revMid, sDeal.startFrame], [0, 1]);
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

  // SCENE 5: Eerie OTS (>= 1.90m behind Sari -> Dealer framed right of mirror & left of Sari)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sDeal.startFrame, sPunch.startFrame], [0, 1]);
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

  // SCENE 6: Unbroken Punchline — Stall vanishes, crimson PEMILIK BARU: SARI sign lights up, grinning mirror alone
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.06, -0.04]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.46, 1.54]) + swayY * 0.3,
      interpolate(p, [0, 1], [1.66, 1.24]),
    ],
    look: [
      -0.08,
      interpolate(p, [0, 1], [1.38, 1.66]),
      -1.66,
    ],
    fov: 55,
  };
}

const CameraRigEp22: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp22Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep22World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P4_SEPIA_NOIR;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.shopper_warn;
  const sGaze = SCENE_MAP.mirror_gaze;
  const sRev = SCENE_MAP.tag_reveal;
  const sDeal = SCENE_MAP.dealer_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const gazeMid = sGaze.startFrame + Math.round(sGaze.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookAlley = frame < hookMid;
  const isHookSari = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sGaze.startFrame;
  const isWalk = frame >= sGaze.startFrame && frame < gazeMid;
  const isGazeMacro = frame >= gazeMid && frame < sRev.startFrame;
  const isMacroTag = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sDeal.startFrame;
  const isDealer = frame >= sDeal.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep22StageMode = isMacroTag ? "macro_tag" : "alley";
  const isGrinTwist = frame >= gazeMid + 24;
  const stallVanishProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 34, timeline.totalFrames - 40], [0, 1])
    : 0;
  const isTwistSign = frame >= sPunch.startFrame + 66;
  const blackoutFrame = timeline.totalFrames - 28;
  const lanternIntensity = frame >= blackoutFrame ? 0 : 2.3 * (1 - stallVanishProgress * 0.9);

  const sariHookZ = clampInterp(frame, [hookMid, sWarn.startFrame], [0.22, -0.22]);
  const sariWalkZ = clampInterp(frame, [sGaze.startFrame, gazeMid], [-0.04, -0.66]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroTag ? 0.04 : palette.fogDensity]} />
      <CameraRigEp22 frame={frame} />

      <Ep22Diorama
        frame={frame}
        stageMode={stageMode}
        isGrinTwist={isGrinTwist}
        stallVanishProgress={stallVanishProgress}
        isTwistSign={isTwistSign}
        lanternIntensity={lanternIntensity}
      />

      {/* Scene 1B: Sari strolling into lantern-lit market alley */}
      {isHookSari && (
        <SeamlessCharacter
          role="sari"
          frame={frame}
          position={[0.16, 0, sariHookZ]}
          rotationY={Math.PI - 0.18}
          expression="tense"
          walkPhase={frame * 0.16}
        />
      )}

      {/* Scene 2: Two-shot shopper Aldi warning Sari in market alley */}
      {isWarn && (
        <>
          <SeamlessCharacter
            role="aldi"
            frame={frame}
            position={[-0.36, 0, 0.06]}
            rotationY={0.62}
            expression="tense"
            rightArm={{ shoulderX: -0.68, elbowX: -0.52 }}
          />
          <SeamlessCharacter
            role="sari"
            frame={frame}
            position={[0.34, 0, 0.10]}
            rotationY={-0.68}
            expression="suspicious"
          />
        </>
      )}

      {/* Scene 3A: Sari walking up toward antique standing mirror */}
      {isWalk && (
        <SeamlessCharacter
          role="sari"
          frame={frame}
          position={[0.20, 0, sariWalkZ]}
          rotationY={Math.PI + 0.14}
          expression="tense"
          walkPhase={frame * 0.17}
        />
      )}

      {/* Scene 4B: Shocked close-up on Sari holding antique auction tag */}
      {isShock && (
        <SeamlessCharacter
          role="sari"
          frame={frame}
          position={[0.02, 0, -0.45]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          holdingProp="sealedEnvelope"
          sweatProgress={clampInterp(frame, [revMid, sDeal.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: OTS (>= 1.90m behind Sari -> Dealer clear between mirror and Sari) */}
      {isDealer && (
        <>
          <SeamlessCharacter
            role="sari"
            frame={frame}
            position={[0.72, 0, -0.28]}
            rotationY={2.54}
            expression="shocked"
            headYaw={-0.12}
          />
          <SeamlessCharacter
            role="dealer"
            frame={frame}
            position={[0.36, 0, -1.68]}
            rotationY={0.04}
            expression="smirk"
            headPitch={0.04}
          />
          <pointLight position={[0.36, 1.88, -1.46]} color="#fed7aa" intensity={1.45} distance={3.0} decay={1.2} />
        </>
      )}

      {/* Scene 6: Unbroken Punchline — Stall vanished, crimson PEMILIK BARU: SARI board, grinning mirror alone */}
      {isPunch && (
        <SeamlessCharacter
          role="sari"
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

      {isGazeMacro && <pointLight position={[-0.14, 1.38, -0.62]} color="#cbd5e1" intensity={0.95} distance={2.2} decay={1.2} />}

      {isTwistSign && !isMacroTag && !isHookAlley && (
        <pointLight position={[-0.08, 2.18, -1.36]} color="#ef4444" intensity={1.2} distance={3.4} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp22: React.FC = () => {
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
      <Ep22World />
    </ThreeCanvas>
  );
};
