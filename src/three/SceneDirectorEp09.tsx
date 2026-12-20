import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep09Diorama, Ep09StageMode } from "./Ep09Diorama";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep09_timeline.json";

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

function computeEp09Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sCut = SCENE_MAP.metaphor_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.twist_reveal;
  const sFin = SCENE_MAP.ledger_twist;
  const sPunch = SCENE_MAP.punchline;

  const swayX = Math.sin(frame * 0.044) * 0.008;
  const swayY = Math.cos(frame * 0.036) * 0.006;

  // SCENE 1: MACRO NOTARY WILL Rp 4M VS OLD PASSBOOK Rp 50K
  if (frame < sCut.startFrame) {
    const p = clampInterp(frame, [sHook.startFrame, sHook.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.04, -0.02]) + swayX * 0.4,
        interpolate(p, [0, 1], [0.24, 0.25]) + swayY * 0.4,
        interpolate(p, [0, 1], [1.14, 0.92]),
      ],
      look: [0.01, 0.06, 0.04],
      fov: 50,
    };
  }

  // SCENE 2: DARK-THRILLER METAPHOR CUTAWAY (Cracked Villa + Debt Chains + Vault Key)
  if (frame < sEsc.startFrame) {
    const p = clampInterp(frame, [sCut.startFrame, sEsc.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.08, 0.06]) + swayX,
        interpolate(p, [0, 1], [1.46, 1.54]) + swayY,
        interpolate(p, [0, 1], [1.74, 1.46]),
      ],
      look: [0.0, 1.36, -0.10],
      fov: 50,
    };
  }

  // SCENE 3: ESCALATION (3A: Aldi smirking vs Dimas calm -> 3B: Dimas opening passbook)
  if (frame < sRev.startFrame) {
    const cutClose = sEsc.startFrame + 148;
    if (frame < cutClose) {
      const p = clampInterp(frame, [sEsc.startFrame, cutClose], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [0.04, -0.02]) + swayX,
          1.56 + swayY,
          interpolate(p, [0, 1], [2.62, 2.38]),
        ],
        look: [0.0, 1.28, -0.32],
        fov: 50,
      };
    }
    const p = clampInterp(frame, [cutClose, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.02]) + swayX,
        1.54 + swayY,
        interpolate(p, [0, 1], [1.88, 1.66]),
      ],
      look: [0.0, 1.42, -0.54],
      fov: 48,
    };
  }

  // SCENE 4: TWIST REVEAL (4A Stacked Foreclosure Notice + Vault Cert -> 4B Aldi shocked)
  if (frame < sFin.startFrame) {
    const cutShock = sRev.startFrame + 154;
    if (frame < cutShock) {
      const p = clampInterp(frame, [sRev.startFrame, cutShock], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [0.03, -0.02]),
          1.14 + swayY * 0.4,
          interpolate(p, [0, 1], [1.34, 1.16]),
        ],
        look: [0.0, 1.13, 0.02],
        fov: 50,
      };
    }
    const p = clampInterp(frame, [cutShock, sFin.startFrame], [0, 1]);
    const panicShakeX = Math.sin(frame * 0.85) * 0.012;
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.02]) + panicShakeX,
        1.54 + swayY,
        interpolate(p, [0, 1], [2.04, 1.80]),
      ],
      look: [0.0, 1.44, -0.54],
      fov: 48,
    };
  }

  // SCENE 5: DARK FINANCE PLOT-TWIST LEDGER BREAKDOWN (Headroom-safe framing, furniture hidden)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sFin.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.08, 0.20]) + swayX,
        1.68 + swayY,
        interpolate(p, [0, 1], [2.78, 2.58]),
      ],
      look: [0.20, 1.72, 0.72],
      fov: 50,
    };
  }

  // SCENE 6: PUNCHLINE (10-frame Cracked House Flash -> Push-in on 14 Missed Calls Phone + Quote)
  if (frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14) {
    return {
      pos: [0.0, 1.48, 1.44],
      look: [0.0, 1.36, -0.10],
      fov: 50,
    };
  }
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [-0.02, -0.01]) + swayX * 0.3,
      1.31 + swayY * 0.3,
      interpolate(p, [0, 1], [0.96, 0.78]),
    ],
    look: [0.0, 1.30, 0.04],
    fov: 48,
  };
}

const CameraRigEp09: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp09Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep09World: React.FC = () => {
  const frame = useCurrentFrame();

  const sCut = SCENE_MAP.metaphor_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.twist_reveal;
  const sFin = SCENE_MAP.ledger_twist;
  const sPunch = SCENE_MAP.punchline;

  const isHook = frame < sCut.startFrame;
  const isCut = frame >= sCut.startFrame && frame < sEsc.startFrame;
  const isEsc = frame >= sEsc.startFrame && frame < sRev.startFrame;
  const isRev = frame >= sRev.startFrame && frame < sFin.startFrame;
  const isFin = frame >= sFin.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const isPunchMetaphorFlash =
    isPunch && frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14;

  let stageMode: Ep09StageMode = "notary_room";
  if (isHook) stageMode = "hook_macro";
  else if (isCut || isPunchMetaphorFlash) stageMode = "metaphor_cutaway";
  else if (isRev && frame < sRev.startFrame + 154) stageMode = "twist_macro";
  else if (isFin) stageMode = "finance";
  else if (isPunch && !isPunchMetaphorFlash) stageMode = "punchline";

  const scanProgress =
    isRev && frame < sRev.startFrame + 154
      ? clampInterp(frame, [sRev.startFrame + 22, sRev.startFrame + 138], [0, 1])
      : 0;

  const blackoutFrame = timeline.totalFrames - 28;
  let lampIntensity = 1.65;
  if (isPunch && !isPunchMetaphorFlash) {
    lampIntensity = frame >= blackoutFrame ? 0 : 1.45;
  }

  const isEscDual = isEsc && frame < sEsc.startFrame + 148;
  const showAldiEsc = stageMode === "notary_room" && isEscDual;
  const showDimasEsc = stageMode === "notary_room" && isEsc;
  const showAldiShock = stageMode === "notary_room" && isRev && frame >= sRev.startFrame + 154;
  const showDimasFin = stageMode === "finance" && isFin;

  const sweatProgress = showAldiShock
    ? clampInterp(frame, [sRev.startFrame + 160, sFin.startFrame], [0, 1])
    : 0;

  return (
    <>
      <color attach="background" args={["#06090c"]} />
      <fog attach="fog" args={["#06090c", 3.2, 8.8]} />
      <CameraRigEp09 frame={frame} />

      <Ep09Diorama
        frame={frame}
        stageMode={stageMode}
        cutawayBaseFrame={sCut.startFrame}
        scanProgress={scanProgress}
        isFinanceMode={isFin}
        lampIntensity={lampIntensity}
      />

      {showAldiEsc && (
        <SeamlessCharacter
          role="aldi"
          frame={frame}
          position={[-0.42, 0, -0.54]}
          rotationY={0.30}
          expression="smirk"
          headYaw={0.18}
          headPitch={0.04}
          rightArm={{ shoulderX: -0.78, shoulderZ: -0.14, elbowX: -0.68 }}
          holdingProp="folder"
        />
      )}

      {showDimasEsc && (
        <SeamlessCharacter
          role="dimas"
          frame={frame}
          position={isEscDual ? [0.42, 0, -0.54] : [0.0, 0, -0.54]}
          rotationY={isEscDual ? -0.28 : 0.0}
          expression="calm"
          headYaw={isEscDual ? -0.18 : 0.04}
          headPitch={isEscDual ? 0.06 : 0.14}
          rightArm={
            isEscDual
              ? { shoulderX: -0.62, shoulderZ: -0.14, elbowX: -0.58 }
              : { shoulderX: -1.12, shoulderZ: -0.14, elbowX: -0.96 }
          }
          holdingProp="passbook"
        />
      )}

      {showAldiShock && (
        <SeamlessCharacter
          role="aldi"
          frame={frame}
          position={[0.0, 0, -0.54]}
          rotationY={0.0}
          expression="shocked"
          headYaw={0.04}
          headPitch={-0.02}
          rightArm={{ shoulderX: -0.68, shoulderZ: -0.14, elbowX: -0.56 }}
          holdingProp="folder"
          sweatProgress={sweatProgress}
        />
      )}

      {showDimasFin && (
        <SeamlessCharacter
          role="dimas"
          frame={frame}
          position={[0.20, 0, 0.72]}
          rotationY={-0.14}
          expression="smirk"
          headPitch={0.04}
          rightArm={{ shoulderX: -1.04, shoulderZ: -0.14, elbowX: -0.92 }}
          holdingProp="passbook"
        />
      )}
    </>
  );
};

export const SceneDirectorEp09: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.04, 0.24, 1.14], fov: 50, near: 0.08, far: 25 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep09World />
    </ThreeCanvas>
  );
};
