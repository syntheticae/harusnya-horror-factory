import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep02Diorama, Ep02StageMode } from "./Ep02Diorama";
import { CharacterExpression, SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep02_timeline.json";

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

function computeEp02Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sTuyul = SCENE_MAP.tuyul_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sUv = SCENE_MAP.uv_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;

  const swayX = Math.sin(frame * 0.048) * 0.008;
  const swayY = Math.cos(frame * 0.040) * 0.006;

  // SCENE 1: MACRO HOOK (Rp100k tilted cleanly toward camera + leaves + Tuyul flash)
  if (frame < sTuyul.startFrame) {
    const p = clampInterp(frame, [sHook.startFrame, sHook.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.18, 0.03]) + swayX * 0.4,
        interpolate(p, [0, 1], [0.58, 0.46]) + swayY * 0.4,
        interpolate(p, [0, 1], [0.76, 0.54]),
      ],
      look: [0.0, interpolate(p, [0, 1], [0.06, 0.08]), 0.02],
      fov: 48,
    };
  }

  // SCENE 2: CREEPY 3D TUYUL CUTAWAY (full crouched body + table leg + coins)
  if (frame < sEsc.startFrame) {
    const p = clampInterp(frame, [sTuyul.startFrame, sTuyul.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.35, 0.16]) + swayX,
        interpolate(p, [0, 1], [0.64, 0.54]) + swayY,
        interpolate(p, [0, 1], [1.88, 1.48]),
      ],
      look: [0.02, interpolate(p, [0, 1], [0.36, 0.42]), -0.05],
      fov: 50,
    };
  }

  // SCENE 3: ESCALATION (3A Raka calm behind counter -> 3B Scammer sliding fake Rp100k)
  if (frame < sUv.startFrame) {
    const cutBuyer = sEsc.startFrame + 82;
    if (frame < cutBuyer) {
      const p = clampInterp(frame, [sEsc.startFrame, cutBuyer], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [0.42, 0.26]) + swayX,
          1.58 + swayY,
          interpolate(p, [0, 1], [2.62, 2.32]),
        ],
        look: [-0.14, 1.32, -0.15],
        fov: 50,
      };
    }
    const p = clampInterp(frame, [cutBuyer, sUv.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-1.14, -0.88]) + swayX,
        interpolate(p, [0, 1], [1.62, 1.56]) + swayY,
        interpolate(p, [0, 1], [2.04, 1.76]),
      ],
      look: [0.10, 1.28, 0.24],
      fov: 52,
    };
  }

  // SCENE 4: UV SCAN MACRO (4A sweeping violet scanner over 3 bills -> 4B Raka shocked close-up)
  if (frame < sFin.startFrame) {
    const cutShock = sUv.startFrame + 168;
    if (frame < cutShock) {
      const p = clampInterp(frame, [sUv.startFrame, cutShock], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [-0.04, 0.04]),
          interpolate(p, [0, 1], [0.94, 0.78]),
          interpolate(p, [0, 1], [0.58, 0.42]),
        ],
        look: [0.02, 0.01, 0.0],
        fov: 44,
      };
    }
    const p = clampInterp(frame, [cutShock, sFin.startFrame], [0, 1]);
    const panicShakeX = Math.sin(frame * 0.9) * 0.012;
    return {
      pos: [
        interpolate(p, [0, 1], [0.16, -0.02]) + panicShakeX,
        1.52 + swayY,
        interpolate(p, [0, 1], [1.96, 1.70]),
      ],
      look: [-0.18, 1.44, -0.28],
      fov: 46,
    };
  }

  // SCENE 5: DARK FINANCE SCAM BREAKDOWN (Hooded Scammer smirk + upper headroom for math card)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sFin.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.10, 0.36]) + swayX,
        1.56 + swayY,
        interpolate(p, [0, 1], [2.62, 2.46]),
      ],
      look: [0.34, 1.42, 0.78],
      fov: 48,
    };
  }

  // SCENE 6: PUNCHLINE (Brief Tuyul flash -> menacing push-in on Scammer before blackout)
  if (frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14) {
    return {
      pos: [0.18, 0.54, 1.48],
      look: [0.02, 0.42, -0.05],
      fov: 48,
    };
  }
  const p = clampInterp(frame, [sPunch.startFrame, sPunch.endFrame - 20], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.36, 0.35]) + swayX * 0.4,
      interpolate(p, [0, 1], [1.54, 1.53]) + swayY * 0.4,
      interpolate(p, [0, 1], [2.46, 2.08]),
    ],
    look: [0.35, 1.44, 0.85],
    fov: 46,
  };
}

const CameraRigEp02: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp02Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep02World: React.FC = () => {
  const frame = useCurrentFrame();

  const sHook = SCENE_MAP.hook;
  const sTuyul = SCENE_MAP.tuyul_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sUv = SCENE_MAP.uv_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;

  const isHook = frame < sTuyul.startFrame;
  const isTuyul = frame >= sTuyul.startFrame && frame < sEsc.startFrame;
  const isEsc = frame >= sEsc.startFrame && frame < sUv.startFrame;
  const isUv = frame >= sUv.startFrame && frame < sFin.startFrame;
  const isFin = frame >= sFin.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const isPunchFlashTuyul = isPunch && frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14;

  let stageMode: Ep02StageMode = "minimarketMain";
  if (isHook) stageMode = "macroHook";
  else if (isTuyul || isPunchFlashTuyul) stageMode = "tuyulHorror";
  else if (isUv && frame < sUv.startFrame + 168) stageMode = "uvScanMacro";

  const showHookTuyulShadow = isHook && frame >= sHook.startFrame + 22 && frame < sHook.startFrame + 44;

  const billSlideProgress = isEsc && frame >= sEsc.startFrame + 82
    ? clampInterp(frame, [sEsc.startFrame + 95, sEsc.startFrame + 165], [0, 1])
    : 0;

  const uvBeamProgress = isUv && frame < sUv.startFrame + 168
    ? clampInterp(frame, [sUv.startFrame + 42, sUv.startFrame + 150], [0, 1])
    : 0;
  const uvMode = isUv && frame >= sUv.startFrame + 60;

  let neonIntensity = 1.65;
  if (isPunch) {
    const f1 = frame >= 1258 && frame <= 1264;
    const f2 = frame >= 1280 && frame <= 1286;
    const blackout = frame >= 1310;
    neonIntensity = blackout ? 0 : f1 || f2 ? 0.12 : 1.5;
  }

  // Character visibility & choreography inside minimarketMain
  const showRaka = stageMode === "minimarketMain" && (isEsc || (isUv && frame >= sUv.startFrame + 168));
  const showScammer =
    stageMode === "minimarketMain" &&
    ((isEsc && frame >= sEsc.startFrame + 82) || isFin || (isPunch && !isPunchFlashTuyul));

  let rakaExpr: CharacterExpression = "calm";
  let rakaYaw = 0;
  let rakaPitch = 0;
  let rakaRightArm = { shoulderX: -0.25, shoulderZ: -0.14, elbowX: -0.45 };
  let rakaHolding: "50k" | "100k" | null = null;
  let sweatProgress = 0;

  if (isEsc) {
    if (frame < sEsc.startFrame + 82) {
      rakaExpr = "calm";
      rakaYaw = Math.sin(frame * 0.14) * 0.06;
    } else {
      rakaExpr = "calm";
      rakaYaw = 0.25;
      rakaPitch = 0.12;
      rakaRightArm = { shoulderX: -0.78, shoulderZ: -0.15, elbowX: -0.58 };
      rakaHolding = frame > sEsc.startFrame + 155 ? "50k" : null;
    }
  } else if (isUv) {
    rakaExpr = "shocked";
    rakaYaw = 0.06;
    rakaPitch = -0.04;
    rakaHolding = "100k";
    rakaRightArm = { shoulderX: -0.85, shoulderZ: -0.18, elbowX: -0.82 };
    sweatProgress = clampInterp(frame, [sUv.startFrame + 175, sFin.startFrame], [0, 1]);
  }

  let scammerPos: [number, number, number] = [0.35, 0, 0.92];
  let scammerRotY = Math.PI - 0.34;
  let scammerExpr: CharacterExpression = "suspicious";
  let scammerWalkPhase = 0;
  let scammerHolding: "50k" | "100k" | null = "100k";
  let scammerRightArm = { shoulderX: -0.82, shoulderZ: -0.12, elbowX: -0.45 };

  if (isEsc) {
    const p = clampInterp(frame, [sEsc.startFrame + 82, sEsc.startFrame + 145], [0, 1]);
    scammerPos = [
      interpolate(p, [0, 1], [0.85, 0.36]),
      0,
      interpolate(p, [0, 1], [1.55, 0.92]),
    ];
    scammerWalkPhase = p < 0.92 ? p * Math.PI * 3 : 0;
    scammerHolding = frame < sEsc.startFrame + 125 ? "100k" : null;
  } else if (isFin || isPunch) {
    scammerPos = [0.35, 0, 0.85];
    scammerRotY = -0.18;
    scammerExpr = "smirk";
    scammerHolding = isFin ? "50k" : null;
    scammerRightArm = isFin
      ? { shoulderX: -0.68, shoulderZ: -0.14, elbowX: -0.76 }
      : { shoulderX: -0.35, shoulderZ: -0.16, elbowX: -0.55 };
  }

  return (
    <>
      <color attach="background" args={["#06090c"]} />
      <fog attach="fog" args={["#06090c", 3.2, 8.8]} />
      <CameraRigEp02 frame={frame} />

      <Ep02Diorama
        frame={frame}
        stageMode={stageMode}
        showHookTuyulShadow={showHookTuyulShadow}
        billSlideProgress={billSlideProgress}
        uvBeamProgress={uvBeamProgress}
        neonIntensity={neonIntensity}
        uvMode={uvMode}
      />

      {showRaka && (
        <SeamlessCharacter
          role="raka"
          frame={frame}
          position={[-0.18, 0, -0.28]}
          expression={rakaExpr}
          headYaw={rakaYaw}
          headPitch={rakaPitch}
          rightArm={rakaRightArm}
          holdingNote={rakaHolding}
          sweatProgress={sweatProgress}
        />
      )}

      {showScammer && (
        <SeamlessCharacter
          role="scammer"
          frame={frame}
          position={scammerPos}
          rotationY={scammerRotY}
          expression={scammerExpr}
          headPitch={isPunch ? -0.05 : 0.04}
          rightArm={scammerRightArm}
          holdingNote={scammerHolding}
          walkPhase={scammerWalkPhase}
        />
      )}
    </>
  );
};

export const SceneDirectorEp02: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.22, 0.46, 0.88], fov: 45, near: 0.08, far: 25 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep02World />
    </ThreeCanvas>
  );
};
