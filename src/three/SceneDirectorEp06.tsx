import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep06Diorama, Ep06StageMode } from "./Ep06Diorama";
import { CharacterExpression, SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep06_timeline.json";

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

function computeEp06Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;

  const swayX = Math.sin(frame * 0.046) * 0.008;
  const swayY = Math.cos(frame * 0.038) * 0.006;

  // SCENE 1: MACRO DESK PHONE HOOK (UNDANGAN_NIKAH.APK + AUTONOMOUS GHOST TAPS)
  if (frame < sCut.startFrame) {
    const p = clampInterp(frame, [sHook.startFrame, sHook.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.02]) + swayX * 0.4,
        interpolate(p, [0, 1], [0.22, 0.24]) + swayY * 0.4,
        interpolate(p, [0, 1], [1.06, 0.88]),
      ],
      look: [0.02, 0.12, 0.0],
      fov: 50,
    };
  }

  // SCENE 2: CRIMSON PUPPET SCREEN CUTAWAY (Elongated Puppet Hands Pulling OTP Threads)
  if (frame < sEsc.startFrame) {
    const p = clampInterp(frame, [sCut.startFrame, sEsc.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.10, 0.06]) + swayX,
        interpolate(p, [0, 1], [1.44, 1.52]) + swayY,
        interpolate(p, [0, 1], [1.68, 1.38]),
      ],
      look: [0.0, 1.38, -0.10],
      fov: 50,
    };
  }

  // SCENE 3: ESCALATION (Sleepy Sari taps Install on study desk -> puts phone down, goes to sleep)
  if (frame < sRev.startFrame) {
    const cutClose = sEsc.startFrame + 140;
    if (frame < cutClose) {
      const p = clampInterp(frame, [sEsc.startFrame, cutClose], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [0.28, 0.12]) + swayX,
          1.54 + swayY,
          interpolate(p, [0, 1], [2.44, 2.16]),
        ],
        look: [-0.14, 1.36, -0.26],
        fov: 50,
      };
    }
    const p = clampInterp(frame, [cutClose, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.56, -0.40]) + swayX,
        1.56 + swayY,
        interpolate(p, [0, 1], [1.94, 1.70]),
      ],
      look: [-0.18, 1.34, -0.26],
      fov: 48,
    };
  }

  // SCENE 4: FORENSIC REVEAL (4A Stacked -Rp64.5M + OTP Intercept Macro -> 4B Sari shocked)
  if (frame < sFin.startFrame) {
    const cutShock = sRev.startFrame + 155;
    if (frame < cutShock) {
      const p = clampInterp(frame, [sRev.startFrame, cutShock], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [0.04, -0.02]),
          1.18 + swayY * 0.4,
          interpolate(p, [0, 1], [1.36, 1.18]),
        ],
        look: [0.0, 1.18, 0.02],
        fov: 50,
      };
    }
    const p = clampInterp(frame, [cutShock, sFin.startFrame], [0, 1]);
    const panicShakeX = Math.sin(frame * 0.85) * 0.012;
    return {
      pos: [
        interpolate(p, [0, 1], [0.14, -0.04]) + panicShakeX,
        1.54 + swayY,
        interpolate(p, [0, 1], [2.10, 1.84]),
      ],
      look: [-0.18, 1.42, -0.30],
      fov: 48,
    };
  }

  // SCENE 5: DARK FINANCE MALWARE .APK BREAKDOWN (Headroom-safe framing on Scammer holding phone)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sFin.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.18, 0.34]) + swayX,
        1.68 + swayY,
        interpolate(p, [0, 1], [2.80, 2.62]),
      ],
      look: [0.34, 1.72, 0.85],
      fov: 50,
    };
  }

  // SCENE 6: PUNCHLINE (10-frame Puppet Hands Lunge Flash -> Red HIJACKED PHONE Push-In)
  if (frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14) {
    return {
      pos: [0.0, 1.48, 1.16],
      look: [0.0, 1.42, -0.10],
      fov: 48,
    };
  }
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [-0.04, -0.07]) + swayX * 0.3,
      1.32 + swayY * 0.3,
      interpolate(p, [0, 1], [0.88, 0.72]),
    ],
    look: [-0.08, 1.28, 0.02],
    fov: 48,
  };
}

const CameraRigEp06: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp06Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep06World: React.FC = () => {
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

  const isPunchPuppetFlash =
    isPunch && frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14;

  let stageMode: Ep06StageMode = "livingDeskMain";
  if (isHook) stageMode = "apkHookMacro";
  else if (isCut || isPunchPuppetFlash) stageMode = "puppetScreen";
  else if ((isRev && frame < sRev.startFrame + 155) || (isPunch && !isPunchPuppetFlash)) {
    stageMode = "otpForensicMacro";
  }

  const showHookShadowEyes =
    isHook && frame >= sHook.startFrame + 22 && frame < sHook.startFrame + 42;

  const scanProgress =
    isRev && frame < sRev.startFrame + 155
      ? clampInterp(frame, [sRev.startFrame + 24, sRev.startFrame + 135], [0, 1])
      : isPunch
        ? 0.65
        : 0;

  const phoneMode: "inviteApk" | "hijackedOtp" | "drained64m" =
    isRev || isPunch ? "drained64m" : isCut ? "hijackedOtp" : "inviteApk";

  const blackoutFrame = timeline.totalFrames - 28;
  let lampIntensity = 1.65;
  if (isPunch && !isPunchPuppetFlash) {
    lampIntensity = frame >= blackoutFrame ? 0 : 1.45;
  }

  const showSari =
    stageMode === "livingDeskMain" && (isEsc || (isRev && frame >= sRev.startFrame + 155));
  const showOperator = stageMode === "livingDeskMain" && isFin;

  let sariExpr: CharacterExpression = "calm";
  let sariYaw = 0;
  let sariPitch = 0.14;
  let sariPhoneVar: "inviteApk" | "hijackedOtp" | "drained64m" = "inviteApk";
  let sweatProgress = 0;

  if (isEsc) {
    const sleepy = frame > sEsc.startFrame + 150;
    sariExpr = sleepy ? "calm" : "tense";
    sariYaw = sleepy ? 0.12 : -0.05;
    sariPitch = sleepy ? 0.24 : 0.14;
    sariPhoneVar = frame > sEsc.startFrame + 132 ? "hijackedOtp" : "inviteApk";
  } else if (isRev) {
    sariExpr = "shocked";
    sariYaw = 0.04;
    sariPitch = -0.02;
    sariPhoneVar = "drained64m";
    sweatProgress = clampInterp(frame, [sRev.startFrame + 160, sFin.startFrame], [0, 1]);
  }

  return (
    <>
      <color attach="background" args={["#06090c"]} />
      <fog attach="fog" args={["#06090c", 3.2, 8.8]} />
      <CameraRigEp06 frame={frame} />

      <Ep06Diorama
        frame={frame}
        stageMode={stageMode}
        tapBaseFrame={sCut.startFrame}
        phoneMode={phoneMode}
        showHookShadowEyes={showHookShadowEyes}
        scanProgress={scanProgress}
        isFinanceMode={isFin}
        lampIntensity={lampIntensity}
      />

      {showSari && (
        <SeamlessCharacter
          role="sari"
          frame={frame}
          position={[-0.08, 0, -0.34]}
          expression={sariExpr}
          headYaw={sariYaw}
          headPitch={sariPitch}
          rightArm={{ shoulderX: -0.88, shoulderZ: -0.14, elbowX: -0.78 }}
          holdingProp="phone"
          phoneVariant={sariPhoneVar}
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
          rightArm={{ shoulderX: -0.80, shoulderZ: -0.14, elbowX: -0.76 }}
          holdingProp="phone"
          phoneVariant="hijackedOtp"
        />
      )}
    </>
  );
};

export const SceneDirectorEp06: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.06, 0.22, 1.06], fov: 50, near: 0.08, far: 25 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep06World />
    </ThreeCanvas>
  );
};
