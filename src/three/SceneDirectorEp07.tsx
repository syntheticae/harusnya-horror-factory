import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep07Diorama, Ep07StageMode } from "./Ep07Diorama";
import { CharacterExpression, SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep07_timeline.json";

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

function computeEp07Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;

  const swayX = Math.sin(frame * 0.046) * 0.008;
  const swayY = Math.cos(frame * 0.038) * 0.006;

  // SCENE 1: MACRO 23:14 WIB QRIS STANDEE HOOK
  if (frame < sCut.startFrame) {
    const p = clampInterp(frame, [sHook.startFrame, sHook.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.02]) + swayX * 0.4,
        interpolate(p, [0, 1], [0.22, 0.24]) + swayY * 0.4,
        interpolate(p, [0, 1], [1.06, 0.86]),
      ],
      look: [0.0, 0.14, 0.0],
      fov: 50,
    };
  }

  // SCENE 2: CRIMSON QRIS VOID CUTAWAY (Peeling Fake QRIS + Shadow Collector Eyes)
  if (frame < sEsc.startFrame) {
    const p = clampInterp(frame, [sCut.startFrame, sCut.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.08, 0.05]) + swayX,
        interpolate(p, [0, 1], [1.46, 1.54]) + swayY,
        interpolate(p, [0, 1], [1.74, 1.46]),
      ],
      look: [0.0, 1.42, -0.14],
      fov: 50,
    };
  }

  // SCENE 3: ESCALATION (3A: Scammer subtly slaps fake QRIS while Tara distracted -> 3B: Tara checks Rp 0)
  if (frame < sRev.startFrame) {
    const cutClose = sEsc.startFrame + 142;
    if (frame < cutClose) {
      const p = clampInterp(frame, [sEsc.startFrame, cutClose], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [0.22, 0.16]) + swayX,
          1.56 + swayY,
          interpolate(p, [0, 1], [2.56, 2.38]),
        ],
        look: [-0.02, 1.32, -0.14],
        fov: 50,
      };
    }
    const p = clampInterp(frame, [cutClose, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.28, 0.34]) + swayX,
        1.54 + swayY,
        interpolate(p, [0, 1], [1.86, 1.62]),
      ],
      look: [0.38, 1.44, -0.58],
      fov: 48,
    };
  }

  // SCENE 4: FORENSIC REVEAL (4A Stacked Peeled QRIS + Mutasi Drain -> 4B Tara shocked)
  if (frame < sFin.startFrame) {
    const cutShock = sRev.startFrame + 150;
    if (frame < cutShock) {
      const p = clampInterp(frame, [sRev.startFrame, cutShock], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [0.02, -0.02]),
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
        interpolate(p, [0, 1], [0.24, 0.34]) + panicShakeX,
        1.54 + swayY,
        interpolate(p, [0, 1], [2.04, 1.80]),
      ],
      look: [0.38, 1.44, -0.58],
      fov: 48,
    };
  }

  // SCENE 5: DARK FINANCE QRIS TEMPEL BREAKDOWN (Headroom-safe framing, counter hidden)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sFin.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.10, 0.24]) + swayX,
        1.68 + swayY,
        interpolate(p, [0, 1], [2.78, 2.58]),
      ],
      look: [0.24, 1.72, 0.72],
      fov: 50,
    };
  }

  // SCENE 6: PUNCHLINE (10-frame Crimson Void Flash -> Push-in on Peeled QRIS Forensic Standee)
  if (frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14) {
    return {
      pos: [0.0, 1.48, 1.42],
      look: [0.0, 1.42, -0.14],
      fov: 50,
    };
  }
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [-0.02, -0.04]) + swayX * 0.3,
      1.26 + swayY * 0.3,
      interpolate(p, [0, 1], [0.94, 0.76]),
    ],
    look: [-0.04, 1.25, 0.02],
    fov: 48,
  };
}

const CameraRigEp07: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp07Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep07World: React.FC = () => {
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

  const isPunchVoidFlash =
    isPunch && frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14;

  let stageMode: Ep07StageMode = "pharmacy";
  if (isHook) stageMode = "hook_macro";
  else if (isCut || isPunchVoidFlash) stageMode = "horror_cutaway";
  else if ((isRev && frame < sRev.startFrame + 150) || (isPunch && !isPunchVoidFlash)) {
    stageMode = "forensic_macro";
  } else if (isFin) {
    stageMode = "finance";
  }

  const showHookShadowEyes =
    isHook && frame >= sHook.startFrame + 22 && frame < sHook.startFrame + 42;

  const scanProgress =
    isRev && frame < sRev.startFrame + 150
      ? clampInterp(frame, [sRev.startFrame + 22, sRev.startFrame + 135], [0, 1])
      : isPunch
        ? 0.42
        : 0;

  const phoneMode: "zeroBalance" | "mutasiDrain" =
    isRev || isPunch ? "mutasiDrain" : "zeroBalance";

  const blackoutFrame = timeline.totalFrames - 28;
  let lampIntensity = 1.65;
  if (isPunch && !isPunchVoidFlash) {
    lampIntensity = frame >= blackoutFrame ? 0 : 1.45;
  }

  const showTara =
    stageMode === "pharmacy" && (isEsc || (isRev && frame >= sRev.startFrame + 150));
  const showScammerEsc = stageMode === "pharmacy" && isEsc && frame < sEsc.startFrame + 142;
  const showScammerFin = stageMode === "finance" && isFin;

  let taraExpr: CharacterExpression = "calm";
  let taraYaw = -0.14;
  let taraPitch = 0.08;
  let taraPhoneVar: "zeroBalance" | "mutasiDrain" = "zeroBalance";
  let sweatProgress = 0;

  if (isEsc) {
    const close3b = frame >= sEsc.startFrame + 142;
    taraExpr = close3b ? "tense" : "calm";
    taraYaw = close3b ? 0.04 : -0.16;
    taraPitch = close3b ? 0.16 : 0.06;
    taraPhoneVar = "zeroBalance";
  } else if (isRev) {
    taraExpr = "shocked";
    taraYaw = 0.04;
    taraPitch = -0.02;
    taraPhoneVar = "mutasiDrain";
    sweatProgress = clampInterp(frame, [sRev.startFrame + 155, sFin.startFrame], [0, 1]);
  }

  // Subtle scammer reach motion onto QRIS standee during Scene 3A
  const reachFactor = isEsc ? Math.sin(Math.min(1, (frame - sEsc.startFrame) / 80) * Math.PI) : 0;

  return (
    <>
      <color attach="background" args={["#06090c"]} />
      <fog attach="fog" args={["#06090c", 3.2, 8.8]} />
      <CameraRigEp07 frame={frame} />

      <Ep07Diorama
        frame={frame}
        stageMode={stageMode}
        cutawayBaseFrame={sCut.startFrame}
        phoneMode={phoneMode}
        showHookShadowEyes={showHookShadowEyes}
        scanProgress={scanProgress}
        isFinanceMode={isFin}
        lampIntensity={lampIntensity}
      />

      {showTara && (
        <SeamlessCharacter
          role="tara"
          frame={frame}
          position={[0.40, 0, -0.58]}
          rotationY={-0.12}
          expression={taraExpr}
          headYaw={taraYaw}
          headPitch={taraPitch}
          rightArm={
            isEsc && frame < sEsc.startFrame + 142
              ? { shoulderX: -0.35, shoulderZ: -0.18, elbowX: -0.55 }
              : { shoulderX: -1.04, shoulderZ: -0.14, elbowX: -0.92 }
          }
          holdingProp={isEsc && frame < sEsc.startFrame + 142 ? null : "phone"}
          phoneVariant={taraPhoneVar}
          sweatProgress={sweatProgress}
        />
      )}

      {showScammerEsc && (
        <SeamlessCharacter
          role="scammer"
          frame={frame}
          position={[-0.50, 0, 0.48]}
          rotationY={2.48}
          expression="smirk"
          headYaw={0.18}
          headPitch={0.12}
          rightArm={{
            shoulderX: -0.75 - reachFactor * 0.25,
            shoulderZ: -0.14,
            elbowX: -0.38,
          }}
        />
      )}

      {showScammerFin && (
        <SeamlessCharacter
          role="scammer"
          frame={frame}
          position={[0.24, 0, 0.72]}
          rotationY={-0.14}
          expression="smirk"
          headPitch={0.04}
          rightArm={{ shoulderX: -0.82, shoulderZ: -0.14, elbowX: -0.76 }}
          holdingProp="phone"
          phoneVariant="mutasiDrain"
        />
      )}
    </>
  );
};

export const SceneDirectorEp07: React.FC = () => {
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
      <Ep07World />
    </ThreeCanvas>
  );
};
