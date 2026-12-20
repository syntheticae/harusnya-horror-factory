import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep13Diorama, Ep13StageMode } from "./Ep13Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep13_timeline.json";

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

function computeEp13Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sAnn = SCENE_MAP.announcement;
  const sBoard = SCENE_MAP.boarding_clue;
  const sRev = SCENE_MAP.ticket_reveal;
  const sWarn = SCENE_MAP.officer_warn;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const boardMid = sBoard.startFrame + Math.round(sBoard.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Wide cold teal station push-in onto Bagas (far left) & full 3-train schedule board (center-right)
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.36, 0.24]) + swayX,
        1.52 + swayY,
        interpolate(p, [0, 1], [2.52, 2.04]),
      ],
      look: [0.02, 1.5, -1.75],
      fov: 52,
    };
  }

  // SCENE 1B: Reveal Carriage 04 & sliding door steaming open along left track
  if (frame < sAnn.startFrame) {
    const p = clampInterp(frame, [hookMid, sAnn.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.42, 0.28]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.45, 1.05]),
      ],
      look: [-0.46, 1.32, -0.75],
      fov: 50,
    };
  }

  // SCENE 2: Sari female PA figure in teal doorway calmly gesturing inside
  if (frame < sBoard.startFrame) {
    const p = clampInterp(frame, [sAnn.startFrame, sBoard.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.44, 0.34]) + swayX * 0.6,
        1.44 + swayY * 0.6,
        interpolate(p, [0, 1], [1.02, 0.84]),
      ],
      look: [-0.46, 1.38, -0.72],
      fov: 48,
    };
  }

  // SCENE 3A: Bagas walking cautiously down platform toward Door 04
  if (frame < boardMid) {
    const p = clampInterp(frame, [sBoard.startFrame, boardMid], [0, 1]);
    const walkZ = interpolate(p, [0, 1], [1.35, -0.1]);
    return {
      pos: [0.44 + swayX, 1.42 + swayY, walkZ + 2.05],
      look: [-0.14, 1.3, walkZ],
      fov: 50,
    };
  }

  // SCENE 3B: Bagas peering sideways into dark glass of Carriage 04 (wide enough for window + backward silhouettes)
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [boardMid, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.84, 0.66]) + swayX * 0.5,
        1.44 + swayY * 0.5,
        interpolate(p, [0, 1], [1.85, 1.52]),
      ],
      look: [-0.42, 1.32, -0.32],
      fov: 50,
    };
  }

  // SCENE 4A: Macro Close-up on fallen Crimson-Sealed Gerbong 04 Ticket + Brass Clipper
  if (frame < revMid) {
    const p = clampInterp(frame, [sRev.startFrame, revMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.02]) + swayX * 0.4,
        1.14 + swayY * 0.4,
        interpolate(p, [0, 1], [1.2, 1.02]),
      ],
      look: [0.02, 1.05, 0.08],
      fov: 50,
    };
  }

  // SCENE 4B: Shocked reaction on Bagas pulled back from train door
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [revMid, sWarn.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.78) * 0.009;
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.02]) + shake,
        1.5 + swayY * 0.5,
        interpolate(p, [0, 1], [1.75, 1.5]),
      ],
      look: [0.02, 1.42, -0.22],
      fov: 48,
    };
  }

  // SCENE 5: Officer Warning OTS (>= 2.1m behind Bagas right-foreground -> clean view of Hendra)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.22, 0.26]) + swayX * 0.4,
        1.54 + swayY * 0.4,
        interpolate(p, [0, 1], [2.25, 1.98]),
      ],
      look: [-0.08, 1.36, -2.55],
      fov: 52,
    };
  }

  // SCENE 6: Unbroken Continuous Punchline — Bagas clear right-lower, empty platform & unobstructed red switched board!
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.16, -0.06]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.48, 1.56]) + swayY * 0.3,
      interpolate(p, [0, 1], [1.96, 1.15]),
    ],
    look: [
      interpolate(p, [0, 1], [-0.08, -0.04]),
      interpolate(p, [0, 1], [1.34, 2.04]),
      -2.55,
    ],
    fov: interpolate(p, [0, 1], [52, 48]),
  };
}

const CameraRigEp13: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp13Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep13World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;

  const sHook = SCENE_MAP.hook;
  const sAnn = SCENE_MAP.announcement;
  const sBoard = SCENE_MAP.boarding_clue;
  const sRev = SCENE_MAP.ticket_reveal;
  const sWarn = SCENE_MAP.officer_warn;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const boardMid = sBoard.startFrame + Math.round(sBoard.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookPlatform = frame < hookMid;
  const isHookDoor = frame >= hookMid && frame < sAnn.startFrame;
  const isAnn = frame >= sAnn.startFrame && frame < sBoard.startFrame;
  const isBoardWalk = frame >= sBoard.startFrame && frame < boardMid;
  const isBoardGlass = frame >= boardMid && frame < sRev.startFrame;
  const isTicketMacro = frame >= sRev.startFrame && frame < revMid;
  const isTicketShock = frame >= revMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep13StageMode = isTicketMacro ? "macro_ticket" : "station";
  const doorOpenProgress = isHookPlatform ? 0.15 : isWarn || isPunch ? 0.0 : 0.88;
  const boardTwist = frame >= sPunch.startFrame + Math.round(sPunch.durationFrames * 0.36);

  const blackoutFrame = timeline.totalFrames - 28;
  const neonIntensity = frame >= blackoutFrame ? 0 : 1.9;
  const walkZ = clampInterp(frame, [sBoard.startFrame, boardMid], [1.35, -0.1]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isTicketMacro ? 0.04 : palette.fogDensity]} />
      <CameraRigEp13 frame={frame} />

      <Ep13Diorama
        frame={frame}
        stageMode={stageMode}
        doorOpenProgress={doorOpenProgress}
        boardTwist={boardTwist}
        neonIntensity={neonIntensity}
      />

      {/* Scene 1A: Bagas waiting on empty station left-foreground, schedule board cleanly readable center-right */}
      {isHookPlatform && (
        <SeamlessCharacter
          role="bagas"
          frame={frame}
          position={[-0.36, 0, 0.22]}
          rotationY={2.48}
          expression="tense"
          headPitch={-0.18}
          rightArm={{ shoulderX: -0.18, elbowX: -0.25 }}
          holdingProp="briefcase"
        />
      )}

      {/* Scene 1B & Scene 2: Female attendant Sari standing inside Doorway 04 beckoning */}
      {(isHookDoor || isAnn) && (
        <SeamlessCharacter
          role="sari"
          frame={frame}
          position={[-0.58, 0, -0.72]}
          rotationY={1.15}
          expression={isAnn ? "smirk" : "calm"}
          leftArm={{ shoulderX: isAnn ? -0.82 : -0.35, elbowX: -0.58 }}
          rightArm={{ shoulderX: -0.3, elbowX: -0.35 }}
        />
      )}

      {/* Scene 3A: Bagas walking down platform toward Gerbong 04 */}
      {isBoardWalk && (
        <SeamlessCharacter
          role="bagas"
          frame={frame}
          position={[0.04, 0, walkZ]}
          rotationY={2.85}
          expression="tense"
          walkPhase={frame * 0.22}
          rightArm={{ shoulderX: 0.14, elbowX: -0.25 }}
          holdingProp="briefcase"
        />
      )}

      {/* Scene 3B: Bagas peering sideways into dark glass of Carriage 04 */}
      {isBoardGlass && (
        <SeamlessCharacter
          role="bagas"
          frame={frame}
          position={[-0.38, 0, 0.25]}
          rotationY={-1.22}
          expression="suspicious"
          headYaw={0.14}
          leftArm={{ shoulderX: -0.68, elbowX: -0.72 }}
          rightArm={{ shoulderX: 0.12, elbowX: -0.25 }}
          holdingProp="briefcase"
        />
      )}

      {/* Scene 4B: Bagas shocked holding crimson-sealed archival ticket */}
      {isTicketShock && (
        <SeamlessCharacter
          role="bagas"
          frame={frame}
          position={[0.02, 0, -0.22]}
          rotationY={0.05}
          expression="shocked"
          headPitch={0.08}
          rightArm={{ shoulderX: -0.78, elbowX: -0.68 }}
          holdingProp="sealedEnvelope"
          sweatProgress={clampInterp(frame, [revMid, sWarn.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: Officer Hendra warning Bagas at ticket gate (OTS > 2.0m clear) */}
      {isWarn && (
        <>
          <SeamlessCharacter
            role="bagas"
            frame={frame}
            position={[0.48, 0, 0.08]}
            rotationY={2.48}
            expression="shocked"
            headYaw={-0.12}
          />
          <SeamlessCharacter
            role="hendra"
            frame={frame}
            position={[-0.14, 0, -2.55]}
            rotationY={0.15}
            expression="tense"
            leftArm={{ shoulderX: -0.75, elbowX: -0.58 }}
            rightArm={{ shoulderX: -0.62, elbowX: -0.5 }}
            holdingProp="flashlight"
          />
        </>
      )}

      {/* Scene 6: Unbroken Continuous Punchline — Bagas clear right-foreground, switched red board fully readable */}
      {isPunch && (
        <SeamlessCharacter
          role="bagas"
          frame={frame}
          position={[0.52, 0, -0.05]}
          rotationY={clampInterp(frame, [sPunch.startFrame, sPunch.startFrame + 55], [2.42, 0.22])}
          expression="shocked"
          headPitch={clampInterp(
            frame,
            [sPunch.startFrame + 95, sPunch.startFrame + 165],
            [0.0, -0.28]
          )}
          rightArm={{ shoulderX: -0.45, elbowX: -0.4 }}
          holdingProp="sealedEnvelope"
          sweatProgress={1}
        />
      )}
    </>
  );
};

export const SceneDirectorEp13: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.22, 1.52, 2.45], fov: 52, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep13World />
    </ThreeCanvas>
  );
};
