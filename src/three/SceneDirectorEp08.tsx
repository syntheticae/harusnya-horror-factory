import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep08Diorama, Ep08StageMode } from "./Ep08Diorama";
import { CharacterExpression, SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep08_timeline.json";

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

function computeEp08Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;

  const swayX = Math.sin(frame * 0.046) * 0.008;
  const swayY = Math.cos(frame * 0.038) * 0.006;

  // SCENE 1: MACRO 23:08 WIB GOLD BAR JUMPING TO MAGNET HOOK
  if (frame < sCut.startFrame) {
    const p = clampInterp(frame, [sHook.startFrame, sHook.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.05, -0.02]) + swayX * 0.4,
        interpolate(p, [0, 1], [0.22, 0.24]) + swayY * 0.4,
        interpolate(p, [0, 1], [1.08, 0.88]),
      ],
      look: [0.02, 0.04, 0.02],
      fov: 50,
    };
  }

  // SCENE 2: CRIMSON SHADOW FORGE CUTAWAY (Cracked Gold Shells -> Iron Core + Shadow Counterfeiter)
  if (frame < sEsc.startFrame) {
    const p = clampInterp(frame, [sCut.startFrame, sEsc.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.08, 0.05]) + swayX,
        interpolate(p, [0, 1], [1.46, 1.54]) + swayY,
        interpolate(p, [0, 1], [1.74, 1.46]),
      ],
      look: [0.0, 1.44, -0.14],
      fov: 50,
    };
  }

  // SCENE 3: ESCALATION (3A: Dealer & Hendra -> 3B: Hendra checks fake QR domain on phone)
  if (frame < sRev.startFrame) {
    const cutClose = sEsc.startFrame + 140;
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
        interpolate(p, [0, 1], [0.08, -0.02]) + swayX,
        1.54 + swayY,
        interpolate(p, [0, 1], [1.88, 1.64]),
      ],
      look: [0.0, 1.42, -0.54],
      fov: 48,
    };
  }

  // SCENE 4: FORENSIC REVEAL (4A Stacked Cracked CertiCard+Magnet + Phone -> 4B Hendra shocked)
  if (frame < sFin.startFrame) {
    const cutShock = sRev.startFrame + 148;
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

  // SCENE 5: DARK FINANCE FAKE GOLD BREAKDOWN (Headroom-safe framing, table hidden)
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

  // SCENE 6: PUNCHLINE (10-frame Shadow Forge Flash -> Push-in on Cracked CertiCard & Magnet)
  if (frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14) {
    return {
      pos: [0.0, 1.48, 1.42],
      look: [0.0, 1.44, -0.14],
      fov: 50,
    };
  }
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [-0.02, -0.03]) + swayX * 0.3,
      1.26 + swayY * 0.3,
      interpolate(p, [0, 1], [0.94, 0.76]),
    ],
    look: [-0.01, 1.25, 0.02],
    fov: 48,
  };
}

const CameraRigEp08: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp08Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep08World: React.FC = () => {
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

  const isPunchForgeFlash =
    isPunch && frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14;

  let stageMode: Ep08StageMode = "living_desk";
  if (isHook) stageMode = "hook_macro";
  else if (isCut || isPunchForgeFlash) stageMode = "horror_cutaway";
  else if ((isRev && frame < sRev.startFrame + 148) || (isPunch && !isPunchForgeFlash)) {
    stageMode = "forensic_macro";
  } else if (isFin) {
    stageMode = "finance";
  }

  const showHookShadowEyes =
    isHook && frame >= sHook.startFrame + 20 && frame < sHook.startFrame + 40;

  const scanProgress =
    isRev && frame < sRev.startFrame + 148
      ? clampInterp(frame, [sRev.startFrame + 22, sRev.startFrame + 132], [0, 1])
      : isPunch
        ? 0.40
        : 0;

  const phoneMode: "fakeSite" | "loss42m" =
    (isRev && frame > sRev.startFrame + 64) || isPunch ? "loss42m" : "fakeSite";

  const blackoutFrame = timeline.totalFrames - 28;
  let lampIntensity = 1.65;
  if (isPunch && !isPunchForgeFlash) {
    lampIntensity = frame >= blackoutFrame ? 0 : 1.45;
  }

  const isEscDual = isEsc && frame < sEsc.startFrame + 140;
  const showHendra =
    stageMode === "living_desk" && (isEsc || (isRev && frame >= sRev.startFrame + 148));
  const showDealerEsc = stageMode === "living_desk" && isEscDual;
  const showDealerFin = stageMode === "finance" && isFin;

  let hendraExpr: CharacterExpression = "calm";
  let hendraYaw = 0;
  let hendraPitch = 0.08;
  let hendraPhoneVar: "fakeSite" | "loss42m" = "fakeSite";
  let sweatProgress = 0;

  if (isEsc) {
    hendraExpr = isEscDual ? "suspicious" : "tense";
    hendraYaw = isEscDual ? -0.24 : 0.04;
    hendraPitch = isEscDual ? 0.08 : 0.16;
    hendraPhoneVar = "fakeSite";
  } else if (isRev) {
    hendraExpr = "shocked";
    hendraYaw = 0.04;
    hendraPitch = -0.02;
    hendraPhoneVar = "loss42m";
    sweatProgress = clampInterp(frame, [sRev.startFrame + 154, sFin.startFrame], [0, 1]);
  }

  return (
    <>
      <color attach="background" args={["#06090c"]} />
      <fog attach="fog" args={["#06090c", 3.2, 8.8]} />
      <CameraRigEp08 frame={frame} />

      <Ep08Diorama
        frame={frame}
        stageMode={stageMode}
        cutawayBaseFrame={sCut.startFrame}
        phoneMode={phoneMode}
        showHookShadowEyes={showHookShadowEyes}
        scanProgress={scanProgress}
        isFinanceMode={isFin}
        lampIntensity={lampIntensity}
      />

      {showDealerEsc && (
        <SeamlessCharacter
          role="dealer"
          frame={frame}
          position={[-0.44, 0, -0.54]}
          rotationY={0.34}
          expression="smirk"
          headYaw={0.18}
          headPitch={0.04}
          rightArm={{ shoulderX: -0.78, shoulderZ: -0.14, elbowX: -0.68 }}
          holdingProp="goldCard"
        />
      )}

      {showHendra && (
        <SeamlessCharacter
          role="hendra"
          frame={frame}
          position={isEscDual ? [0.42, 0, -0.54] : [0.0, 0, -0.54]}
          rotationY={isEscDual ? -0.34 : 0.0}
          expression={hendraExpr}
          headYaw={hendraYaw}
          headPitch={hendraPitch}
          rightArm={
            isEscDual
              ? { shoulderX: -0.32, shoulderZ: -0.18, elbowX: -0.45 }
              : { shoulderX: -1.14, shoulderZ: -0.14, elbowX: -0.98 }
          }
          holdingProp={isEscDual ? null : "phone"}
          phoneVariant={hendraPhoneVar}
          sweatProgress={sweatProgress}
        />
      )}

      {showDealerFin && (
        <SeamlessCharacter
          role="dealer"
          frame={frame}
          position={[0.20, 0, 0.72]}
          rotationY={-0.14}
          expression="smirk"
          headPitch={0.04}
          rightArm={{ shoulderX: -0.78, shoulderZ: -0.14, elbowX: -0.72 }}
          holdingProp="goldCard"
        />
      )}
    </>
  );
};

export const SceneDirectorEp08: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.05, 0.22, 1.08], fov: 50, near: 0.08, far: 25 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep08World />
    </ThreeCanvas>
  );
};
