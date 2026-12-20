import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep05Diorama, Ep05StageMode } from "./Ep05Diorama";
import { CharacterExpression, SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep05_timeline.json";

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

function computeEp05Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;

  const swayX = Math.sin(frame * 0.048) * 0.008;
  const swayY = Math.cos(frame * 0.040) * 0.006;

  // SCENE 1: MACRO HOOK ON ATM SLOT + STICKER + SHADOW FLASH
  if (frame < sCut.startFrame) {
    const p = clampInterp(frame, [sHook.startFrame, sHook.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.08, -0.02]) + swayX * 0.4,
        interpolate(p, [0, 1], [1.38, 1.34]) + swayY * 0.4,
        interpolate(p, [0, 1], [1.46, 1.24]),
      ],
      look: [0.02, 1.28, 0.14],
      fov: 50,
    };
  }

  // SCENE 2: ATM GLASS GHOST CUTAWAY + RED PINHOLE LENS GLINT
  if (frame < sEsc.startFrame) {
    const p = clampInterp(frame, [sCut.startFrame, sEsc.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.08, 0.04]) + swayX,
        interpolate(p, [0, 1], [1.44, 1.48]) + swayY,
        interpolate(p, [0, 1], [1.34, 1.06]),
      ],
      look: [0.04, 1.42, -0.35],
      fov: 50,
    };
  }

  // SCENE 3: ESCALATION (Stranger taps glass pointing to sticker -> Bagas panicked calling PIN)
  if (frame < sRev.startFrame) {
    const cutTight = sEsc.startFrame + 142;
    if (frame < cutTight) {
      const p = clampInterp(frame, [sEsc.startFrame, cutTight], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [0.10, 0.06]) + swayX,
          1.58 + swayY,
          interpolate(p, [0, 1], [2.68, 2.48]),
        ],
        look: [0.02, 1.32, -0.20],
        fov: 50,
      };
    }
    const p = clampInterp(frame, [cutTight, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.76, 0.62]) + swayX,
        1.56 + swayY,
        interpolate(p, [0, 1], [1.46, 1.24]),
      ],
      look: [0.32, 1.42, -0.02],
      fov: 48,
    };
  }

  // SCENE 4: FORENSIC REVEAL (4A ATM drained38m screen + sticker -> 4B stacked macro cleanly in mid-zone)
  if (frame < sFin.startFrame) {
    const cutMacro = sRev.startFrame + 108;
    if (frame < cutMacro) {
      const p = clampInterp(frame, [sRev.startFrame, cutMacro], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [0.14, 0.04]),
          1.46,
          interpolate(p, [0, 1], [0.84, 0.68]),
        ],
        look: [-0.36, 1.36, -0.02],
        fov: 50,
      };
    }
    const p = clampInterp(frame, [cutMacro, sFin.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.04, -0.02]),
        1.22 + swayY * 0.4,
        interpolate(p, [0, 1], [1.32, 1.16]),
      ],
      look: [0.0, 1.22, 0.03],
      fov: 50,
    };
  }

  // SCENE 5: DARK FINANCE BREAKDOWN (Headroom-safe framing on Stranger holding ATM card)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sFin.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.18, 0.34]) + swayX,
        1.68 + swayY,
        interpolate(p, [0, 1], [2.82, 2.66]),
      ],
      look: [0.34, 1.72, 0.85],
      fov: 50,
    };
  }

  // SCENE 6: PUNCHLINE (10-frame Ghost Glass Lunge Flash -> Tight ATM Fascia & Pinhole Lens)
  if (frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14) {
    return {
      pos: [-0.04, 1.46, 0.78],
      look: [0.02, 1.48, -0.58],
      fov: 48,
    };
  }
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.14, 0.02]) + swayX * 0.3,
      1.26 + swayY * 0.3,
      interpolate(p, [0, 1], [0.68, 0.48]),
    ],
    look: [-0.32, 1.24, -0.02],
    fov: 50,
  };
}

const CameraRigEp05: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp05Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep05World: React.FC = () => {
  const frame = useCurrentFrame();

  const sHook = SCENE_MAP.hook;
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;

  const isHook = frame < sCut.startFrame;
  const isCut = frame >= sCut.startFrame && frame < sEsc.startFrame;
  const isEsc = frame >= sEsc.startFrame && frame < sRev.startFrame;
  const isRev = frame >= sRev.startFrame && frame < sFin.startFrame;
  const isFin = frame >= sFin.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const isPunchGhostFlash =
    isPunch && frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14;

  let stageMode: Ep05StageMode = "boothMain";
  if (isHook) stageMode = "atmHookMacro";
  else if (isCut || isPunchGhostFlash) stageMode = "atmGhostMirror";
  else if (isRev && frame >= sRev.startFrame + 108) stageMode = "forensicMacro";

  const showHookShadowFlash =
    isHook && frame >= sHook.startFrame + 22 && frame < sHook.startFrame + 36;

  const scanProgress =
    isRev && frame >= sRev.startFrame + 108
      ? clampInterp(frame, [sRev.startFrame + 114, sFin.startFrame - 8], [0, 1])
      : 0;

  const atmScreenMode: "swallowed" | "drained38m" =
    isRev || isFin || isPunch ? "drained38m" : "swallowed";

  const blackoutFrame = timeline.totalFrames - 28;
  let lampIntensity = 1.75;
  if (isHook && showHookShadowFlash) lampIntensity = 0.65;
  else if (isPunch && !isPunchGhostFlash) lampIntensity = frame >= blackoutFrame ? 0 : 1.5;

  const showBoothBagas = stageMode === "boothMain" && isEsc;
  const showBoothStranger = stageMode === "boothMain" && (isEsc || isFin);

  const bagasExpr: CharacterExpression = frame > sEsc.startFrame + 142 ? "tense" : "suspicious";
  const bagasYaw = frame > sEsc.startFrame + 142 ? -0.18 : 0.22;
  const bagasSweat = isEsc
    ? clampInterp(frame, [sEsc.startFrame + 135, sRev.startFrame], [0, 1])
    : 0;

  return (
    <>
      <color attach="background" args={["#06090e"]} />
      <fog attach="fog" args={["#06090e", 3.4, 9.2]} />
      <CameraRigEp05 frame={frame} />

      <Ep05Diorama
        frame={frame}
        stageMode={stageMode}
        tapBaseFrame={sCut.startFrame}
        atmScreenMode={atmScreenMode}
        showHookShadowFlash={showHookShadowFlash}
        scanProgress={scanProgress}
        isFinanceMode={isFin}
        isPunchCameraClose={isPunch && !isPunchGhostFlash}
        lampIntensity={lampIntensity}
      />

      {showBoothBagas && (
        <SeamlessCharacter
          role="bagas"
          frame={frame}
          position={[0.42, 0, 0.02]}
          rotationY={-0.78}
          expression={bagasExpr}
          headYaw={bagasYaw}
          headPitch={0.08}
          leftArm={{ shoulderX: -0.58, shoulderZ: 0.14, elbowX: -0.68 }}
          rightArm={
            frame > sEsc.startFrame + 130
              ? { shoulderX: -1.42, shoulderZ: -0.18, elbowX: -1.32 }
              : { shoulderX: -0.45, shoulderZ: -0.14, elbowX: -0.55 }
          }
          holdingProp={frame > sEsc.startFrame + 130 ? "phone" : null}
          phoneVariant="dueNow"
          sweatProgress={bagasSweat}
        />
      )}

      {showBoothStranger && (
        <SeamlessCharacter
          role="stranger"
          frame={frame}
          position={isFin ? [0.34, 0, 0.85] : [-0.10, 0, -0.92]}
          rotationY={isFin ? -0.18 : 0.16}
          expression="smirk"
          headPitch={isFin ? 0.04 : -0.02}
          leftArm={
            isFin
              ? { shoulderX: 0.14, shoulderZ: 0.14, elbowX: -0.25 }
              : { shoulderX: -0.78, shoulderZ: 0.22, elbowX: -0.52 }
          }
          rightArm={
            isFin
              ? { shoulderX: -0.70, shoulderZ: -0.14, elbowX: -0.76 }
              : { shoulderX: -0.92, shoulderZ: -0.12, elbowX: -0.62 }
          }
          holdingProp={isFin ? "atmCard" : null}
        />
      )}
    </>
  );
};

export const SceneDirectorEp05: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.08, 1.34, 1.48], fov: 50, near: 0.08, far: 25 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep05World />
    </ThreeCanvas>
  );
};
