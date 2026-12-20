import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep14Diorama, Ep14StageMode } from "./Ep14Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep14_timeline.json";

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

function computeEp14Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sNeigh = SCENE_MAP.neighbor_call;
  const sBox = SCENE_MAP.box_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sVoice = SCENE_MAP.voice_inside;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const boxMid = sBox.startFrame + Math.round(sBox.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Twilight push-in showing BOTH sealed doorstep crate & locked iron gate padlock on left
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.14, -0.22]) + swayX,
        interpolate(p, [0, 1], [1.24, 1.04]) + swayY,
        interpolate(p, [0, 1], [2.75, 2.24]),
      ],
      look: [-0.14, 0.48, 0.72],
      fov: 54,
    };
  }

  // SCENE 1B: Full doorway framing (z=2.42..1.98, look.y=1.18, fov=52) revealing Nadia at dusk porch
  if (frame < sNeigh.startFrame) {
    const p = clampInterp(frame, [hookMid, sNeigh.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.12, 0.04]) + swayX,
        1.28 + swayY,
        interpolate(p, [0, 1], [2.42, 1.98]),
      ],
      look: [0.0, 1.18, 0.0],
      fov: 52,
    };
  }

  // SCENE 2: Two-shot across locked iron gate with neighbor Aldi visibly warning Nadia on porch
  if (frame < sBox.startFrame) {
    const p = clampInterp(frame, [sNeigh.startFrame, sBox.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.22, 0.14]) + swayX * 0.6,
        1.42 + swayY * 0.6,
        interpolate(p, [0, 1], [2.88, 2.62]),
      ],
      look: [-0.04, 1.24, 0.85],
      fov: 54,
    };
  }

  // SCENE 3A: Nadia stepping backward across open threshold into dim corridor holding envelope/box mood
  if (frame < boxMid) {
    const p = clampInterp(frame, [sBox.startFrame, boxMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.08, -0.02]) + swayX,
        1.44 + swayY,
        interpolate(p, [0, 1], [1.38, 0.85]),
      ],
      look: [-0.08, 1.28, -0.82],
      fov: 50,
    };
  }

  // SCENE 3B: Low push-in onto console crate as crimson-sealed wooden lid creaks open
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [boxMid, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.32, 0.24]) + swayX * 0.5,
        interpolate(p, [0, 1], [1.24, 1.16]) + swayY * 0.5,
        interpolate(p, [0, 1], [-0.35, -0.62]),
      ],
      look: [-0.46, 0.94, -1.48],
      fov: 52,
    };
  }

  // SCENE 4A: Macro open crate + brass padlock key + crimson waybill ("AKU SUDAH DI DALAM")
  if (frame < revMid) {
    const p = clampInterp(frame, [sRev.startFrame, revMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.08, 0.0]) + swayX * 0.4,
        1.14 + swayY * 0.4,
        interpolate(p, [0, 1], [1.24, 1.08]),
      ],
      look: [-0.02, 1.04, 0.06],
      fov: 50,
    };
  }

  // SCENE 4B: Tight shocked reaction shot on Nadia holding open letter
  if (frame < sVoice.startFrame) {
    const p = clampInterp(frame, [revMid, sVoice.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.76) * 0.009;
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.02]) + shake,
        1.48 + swayY * 0.5,
        interpolate(p, [0, 1], [0.45, 0.22]),
      ],
      look: [0.0, 1.38, -0.92],
      fov: 48,
    };
  }

  // SCENE 5: Eerie OTS (>2.0m behind Nadia right-foreground -> Stranger standing in dim hallway at -2.25)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sVoice.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.22, 0.28]) + swayX * 0.4,
        1.52 + swayY * 0.4,
        interpolate(p, [0, 1], [1.95, 1.68]),
      ],
      look: [-0.14, 1.32, -2.0],
      fov: 52,
    };
  }

  // SCENE 6: Unbroken Continuous Punchline — camera >= 2.0m down corridor seeing BOTH Nadia & closing front door at z=0!
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [-0.12, -0.2]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.48, 1.44]) + swayY * 0.3,
      interpolate(p, [0, 1], [-3.08, -2.72]),
    ],
    look: [
      0.06,
      1.26,
      interpolate(p, [0, 1], [-0.35, 0.0]),
    ],
    fov: 52,
  };
}

const CameraRigEp14: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp14Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep14World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P5_TWILIGHT_DUSK;

  const sHook = SCENE_MAP.hook;
  const sNeigh = SCENE_MAP.neighbor_call;
  const sBox = SCENE_MAP.box_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sVoice = SCENE_MAP.voice_inside;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const boxMid = sBox.startFrame + Math.round(sBox.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookCrate = frame < hookMid;
  const isHookDoorway = frame >= hookMid && frame < sNeigh.startFrame;
  const isNeighbor = frame >= sNeigh.startFrame && frame < sBox.startFrame;
  const isBoxCarry = frame >= sBox.startFrame && frame < boxMid;
  const isBoxLid = frame >= boxMid && frame < sRev.startFrame;
  const isCrateMacro = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sVoice.startFrame;
  const isVoice = frame >= sVoice.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep14StageMode = isCrateMacro ? "macro_crate" : "doorway";
  const crateOnTable = frame >= sBox.startFrame;

  let lidOpenProgress = 0;
  if (isBoxLid) {
    lidOpenProgress = clampInterp(frame, [boxMid + 10, sRev.startFrame - 10], [0, 0.88]);
  } else if (frame >= sRev.startFrame) {
    lidOpenProgress = 0.88;
  }

  // Front doorway smoothly swings shut & locks inside Scene 6 punchline (1 continuous shot!)
  const doorCloseProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 65, timeline.totalFrames - 36], [0, 0.94])
    : 0;

  const blackoutFrame = timeline.totalFrames - 28;
  const porchLightIntensity = frame >= blackoutFrame ? 0 : 2.4;
  const nadiaHallZ = clampInterp(frame, [sBox.startFrame, boxMid], [0.22, -0.78]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isCrateMacro ? 0.04 : palette.fogDensity]} />
      <CameraRigEp14 frame={frame} />

      <Ep14Diorama
        frame={frame}
        stageMode={stageMode}
        lidOpenProgress={lidOpenProgress}
        doorCloseProgress={doorCloseProgress}
        porchLightIntensity={porchLightIntensity}
        crateOnTable={crateOnTable}
      />

      {/* Scene 1B: Nadia female protagonist stepping onto warm doorway threshold */}
      {isHookDoorway && (
        <SeamlessCharacter
          role="nadia"
          frame={frame}
          position={[0.16, 0.12, 0.18]}
          rotationY={0.14}
          expression="tense"
          headPitch={0.16}
          headYaw={-0.1}
        />
      )}

      {/* Scene 2: Neighbor Aldi clearly visible outside iron gate talking to Nadia on terrace */}
      {isNeighbor && (
        <>
          <SeamlessCharacter
            role="aldi"
            frame={frame}
            position={[-0.36, 0, 1.32]}
            rotationY={0.78}
            expression="tense"
            rightArm={{ shoulderX: -0.78, elbowX: -0.45 }}
          />
          <SeamlessCharacter
            role="nadia"
            frame={frame}
            position={[0.32, 0.12, 0.35]}
            rotationY={-0.68}
            expression="suspicious"
          />
        </>
      )}

      {/* Scene 3A: Nadia stepping inside corridor */}
      {isBoxCarry && (
        <SeamlessCharacter
          role="nadia"
          frame={frame}
          position={[-0.08, 0.04, nadiaHallZ]}
          rotationY={Math.PI + 0.15}
          expression="tense"
          walkPhase={frame * 0.2}
          leftArm={{ shoulderX: -0.68, elbowX: -0.68 }}
          rightArm={{ shoulderX: -0.68, elbowX: -0.68 }}
        />
      )}

      {/* Scene 3B: Nadia standing beside console table watching lid creak open */}
      {isBoxLid && (
        <SeamlessCharacter
          role="nadia"
          frame={frame}
          position={[-0.08, 0.04, -1.60]}
          rotationY={-1.25}
          expression="suspicious"
          headPitch={0.18}
        />
      )}

      {/* Scene 4B: Shocked close-up on Nadia clutching crimson-sealed letter */}
      {isShock && (
        <SeamlessCharacter
          role="nadia"
          frame={frame}
          position={[0.02, 0.04, -0.92]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          holdingProp="sealedEnvelope"
          sweatProgress={clampInterp(frame, [revMid, sVoice.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: Voice Inside OTS (>= 2.0m behind Nadia at x=+0.48 -> misty hallway stranger at -2.25) */}
      {isVoice && (
        <>
          <SeamlessCharacter
            role="nadia"
            frame={frame}
            position={[0.48, 0.04, -0.22]}
            rotationY={2.48}
            expression="shocked"
            headYaw={-0.14}
          />
          <SeamlessCharacter
            role="stranger"
            frame={frame}
            position={[-0.22, 0.04, -2.25]}
            rotationY={0.14}
            expression="smirk"
            headPitch={0.05}
          />
          <pointLight
            position={[-0.22, 1.62, -1.52]}
            color="#a5b4fc"
            intensity={1.65}
            distance={3.6}
            decay={1.2}
          />
        </>
      )}

      {/* Scene 6: Unbroken Punchline — Nadia positioned right-midground (>2.0m clear of lens) turning toward shutting front door! */}
      {isPunch && (
        <SeamlessCharacter
          role="nadia"
          frame={frame}
          position={[0.36, 0.04, -0.68]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 95, sPunch.startFrame + 175], [2.72, 0.58])}
          expression="shocked"
          headYaw={clampInterp(frame, [sPunch.startFrame + 85, sPunch.startFrame + 165], [0.16, -0.22])}
          rightArm={{ shoulderX: -0.68, elbowX: -0.56 }}
          holdingProp="sealedEnvelope"
          sweatProgress={1}
        />
      )}

      {/* Subtle warm-amber indoor sconce fill during hallway beats */}
      {!isCrateMacro && !isHookCrate && (
        <pointLight position={[0.42, 2.25, -1.65]} color="#f59e0b" intensity={0.95} distance={4.5} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp14: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.22, 1.18, 2.42], fov: 52, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep14World />
    </ThreeCanvas>
  );
};
