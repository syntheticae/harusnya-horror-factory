import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep04Diorama, Ep04StageMode } from "./Ep04Diorama";
import { CharacterExpression, SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep04_timeline.json";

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

function computeEp04Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;

  const swayX = Math.sin(frame * 0.048) * 0.008;
  const swayY = Math.cos(frame * 0.040) * 0.006;

  // SCENE 1: MACRO PHONE HOOK (+Rp 50.000.000 + Crimson Eyes Flash)
  if (frame < sCut.startFrame) {
    const p = clampInterp(frame, [sHook.startFrame, sHook.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.02]) + swayX * 0.4,
        interpolate(p, [0, 1], [0.22, 0.24]) + swayY * 0.4,
        interpolate(p, [0, 1], [1.06, 0.88]),
      ],
      look: [0.02, 0.15, -0.05],
      fov: 50,
    };
  }

  // SCENE 2: CREEPY DOORWAY SHADOW COLLECTOR CUTAWAY (3 Knocks)
  if (frame < sEsc.startFrame) {
    const p = clampInterp(frame, [sCut.startFrame, sEsc.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.22, -0.06]) + swayX,
        interpolate(p, [0, 1], [1.18, 1.38]) + swayY,
        interpolate(p, [0, 1], [1.58, 1.18]),
      ],
      look: [0.08, interpolate(p, [0, 1], [1.16, 1.34]), -0.45],
      fov: 50,
    };
  }

  // SCENE 3: ESCALATION (Nadia panicked with glowing phone at 01:19 kost desk)
  if (frame < sRev.startFrame) {
    const cutClose = sEsc.startFrame + 130;
    if (frame < cutClose) {
      const p = clampInterp(frame, [sEsc.startFrame, cutClose], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [0.28, 0.12]) + swayX,
          1.54 + swayY,
          interpolate(p, [0, 1], [2.42, 2.12]),
        ],
        look: [-0.18, 1.36, -0.26],
        fov: 50,
      };
    }
    const p = clampInterp(frame, [cutClose, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.62, -0.44]) + swayX,
        1.56 + swayY,
        interpolate(p, [0, 1], [1.92, 1.68]),
      ],
      look: [-0.20, 1.34, -0.26],
      fov: 48,
    };
  }

  // SCENE 4: BANK BLOCKED / PINJOL REVEAL (4A phone + ATM alert scan -> 4B Nadia shocked)
  if (frame < sFin.startFrame) {
    const cutShock = sRev.startFrame + 160;
    if (frame < cutShock) {
      const p = clampInterp(frame, [sRev.startFrame, cutShock], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [0.04, -0.02]),
          interpolate(p, [0, 1], [0.16, 0.12]),
          interpolate(p, [0, 1], [1.26, 1.06]),
        ],
        look: [0.01, 0.08, 0.04],
        fov: 48,
      };
    }
    const p = clampInterp(frame, [cutShock, sFin.startFrame], [0, 1]);
    const panicShakeX = Math.sin(frame * 0.9) * 0.012;
    return {
      pos: [
        interpolate(p, [0, 1], [0.14, -0.04]) + panicShakeX,
        1.54 + swayY,
        interpolate(p, [0, 1], [2.10, 1.84]),
      ],
      look: [-0.20, 1.42, -0.30],
      fov: 48,
    };
  }

  // SCENE 5: DARK FINANCE PINJOL SCAM BREAKDOWN (Operator in crimson room, clean headroom)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sFin.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.16, 0.34]) + swayX,
        1.68 + swayY,
        interpolate(p, [0, 1], [2.76, 2.56]),
      ],
      look: [0.34, 1.72, 0.85],
      fov: 50,
    };
  }

  // SCENE 6: PUNCHLINE (10-frame Shadow Lunge Flash -> Red DUE NOW Phone Push-in)
  if (frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14) {
    return {
      pos: [-0.04, 1.42, 0.90],
      look: [0.12, 1.46, -0.55],
      fov: 48,
    };
  }
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      swayX * 0.4,
      0.08 + swayY * 0.4,
      interpolate(p, [0, 1], [1.02, 0.78]),
    ],
    look: [-0.02, 0.06, 0.02],
    fov: 48,
  };
}

const CameraRigEp04: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp04Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep04World: React.FC = () => {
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

  const isPunchShadowFlash =
    isPunch && frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14;

  let stageMode: Ep04StageMode = "bedroomMain";
  if (isHook) stageMode = "phoneHookMacro";
  else if (isCut || isPunchShadowFlash) stageMode = "shadowDoorway";
  else if (isRev && frame < sRev.startFrame + 160) stageMode = "bankAlertMacro";
  else if (isPunch && !isPunchShadowFlash) stageMode = "bankAlertMacro";

  const showHookShadowEyes =
    isHook && frame >= sHook.startFrame + 22 && frame < sHook.startFrame + 44;

  const scanProgress =
    isRev && frame < sRev.startFrame + 160
      ? clampInterp(frame, [sRev.startFrame + 28, sRev.startFrame + 140], [0, 1])
      : isPunch
        ? 0.55
        : 0;

  const operatorMode = isFin;
  const dueMode = isPunch;

  const blackoutFrame = timeline.totalFrames - 28;
  let lampIntensity = 1.6;
  if (isPunch && !isPunchShadowFlash) {
    const blackout = frame >= blackoutFrame;
    lampIntensity = blackout ? 0 : 1.4;
  }

  const showNadia =
    stageMode === "bedroomMain" && (isEsc || (isRev && frame >= sRev.startFrame + 160));
  const showOperator = stageMode === "bedroomMain" && isFin;

  let nadiaExpr: CharacterExpression = "tense";
  let nadiaYaw = 0;
  let nadiaPitch = 0.08;
  let nadiaPhoneVar: "transfer50m" | "blocked72m" = "transfer50m";
  let sweatProgress = 0;

  if (isEsc) {
    nadiaExpr = frame > sEsc.startFrame + 130 ? "tense" : "suspicious";
    nadiaYaw = frame > sEsc.startFrame + 130 ? -0.14 : 0.06;
    nadiaPitch = 0.14;
    nadiaPhoneVar = "transfer50m";
  } else if (isRev) {
    nadiaExpr = "shocked";
    nadiaYaw = 0.04;
    nadiaPitch = -0.02;
    nadiaPhoneVar = "blocked72m";
    sweatProgress = clampInterp(frame, [sRev.startFrame + 165, sFin.startFrame], [0, 1]);
  }

  return (
    <>
      <color attach="background" args={["#06090c"]} />
      <fog attach="fog" args={["#06090c", 3.2, 8.8]} />
      <CameraRigEp04 frame={frame} />

      <Ep04Diorama
        frame={frame}
        stageMode={stageMode}
        knockBaseFrame={sCut.startFrame}
        showHookShadowEyes={showHookShadowEyes}
        scanProgress={scanProgress}
        operatorMode={operatorMode}
        dueMode={dueMode}
        lampIntensity={lampIntensity}
      />

      {showNadia && (
        <SeamlessCharacter
          role="nadia"
          frame={frame}
          position={[-0.22, 0, -0.34]}
          expression={nadiaExpr}
          headYaw={nadiaYaw}
          headPitch={nadiaPitch}
          rightArm={{ shoulderX: -0.88, shoulderZ: -0.14, elbowX: -0.78 }}
          holdingProp="phone"
          phoneVariant={nadiaPhoneVar}
          sweatProgress={sweatProgress}
        />
      )}

      {showOperator && (
        <SeamlessCharacter
          role="scammer"
          frame={frame}
          position={[0.34, 0, 0.85]}
          rotationY={-0.18}
          expression="smirk"
          headPitch={0.04}
          rightArm={{ shoulderX: -0.70, shoulderZ: -0.14, elbowX: -0.76 }}
          holdingProp="atmCard"
        />
      )}
    </>
  );
};

export const SceneDirectorEp04: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.06, 0.24, 0.96], fov: 50, near: 0.08, far: 25 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep04World />
    </ThreeCanvas>
  );
};
