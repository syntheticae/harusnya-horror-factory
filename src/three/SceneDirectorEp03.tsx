import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep03Diorama, Ep03StageMode } from "./Ep03Diorama";
import { CharacterExpression, SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep03_timeline.json";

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

function computeEp03Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;

  const swayX = Math.sin(frame * 0.048) * 0.008;
  const swayY = Math.cos(frame * 0.040) * 0.006;

  // SCENE 1: MACRO HOOK ("DIJUAL Rp 300 JT" sign + upstairs ghost window comfortably below hook pill)
  if (frame < sCut.startFrame) {
    const p = clampInterp(frame, [sHook.startFrame, sHook.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.14, -0.02]) + swayX * 0.4,
        interpolate(p, [0, 1], [0.42, 0.56]) + swayY * 0.4,
        interpolate(p, [0, 1], [1.22, 1.02]),
      ],
      look: [0.0, interpolate(p, [0, 1], [0.56, 0.64]), -0.45],
      fov: 52,
    };
  }

  // SCENE 2: CREEPY 3D HAUNTED BALCONY CUTAWAY (Sosok Putih)
  if (frame < sEsc.startFrame) {
    const p = clampInterp(frame, [sCut.startFrame, sEsc.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.36, 0.12]) + swayX,
        interpolate(p, [0, 1], [0.92, 1.14]) + swayY,
        interpolate(p, [0, 1], [2.12, 1.66]),
      ],
      look: [0.02, interpolate(p, [0, 1], [0.92, 1.16]), -0.08],
      fov: 50,
    };
  }

  // SCENE 3: ESCALATION (3A Damar admiring -> 3B Broker pushing SHM folder across teak table)
  if (frame < sRev.startFrame) {
    const cutBroker = sEsc.startFrame + 95;
    if (frame < cutBroker) {
      const p = clampInterp(frame, [sEsc.startFrame, cutBroker], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [0.36, 0.18]) + swayX,
          1.56 + swayY,
          interpolate(p, [0, 1], [2.56, 2.24]),
        ],
        look: [-0.14, 1.32, -0.16],
        fov: 50,
      };
    }
    const p = clampInterp(frame, [cutBroker, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.88, -0.72]) + swayX,
        interpolate(p, [0, 1], [1.64, 1.58]) + swayY,
        interpolate(p, [0, 1], [2.88, 2.66]),
      ],
      look: [0.08, 1.26, 0.22],
      fov: 52,
    };
  }

  // SCENE 4: BPN FORENSIC REVEAL (4A red laser scan over SHM -> 4B Damar shocked close-up)
  if (frame < sFin.startFrame) {
    const cutShock = sRev.startFrame + 165;
    if (frame < cutShock) {
      const p = clampInterp(frame, [sRev.startFrame, cutShock], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [-0.04, 0.04]),
          interpolate(p, [0, 1], [1.02, 0.84]),
          interpolate(p, [0, 1], [0.76, 0.62]),
        ],
        look: [0.0, 0.01, 0.02],
        fov: 48,
      };
    }
    const p = clampInterp(frame, [cutShock, sFin.startFrame], [0, 1]);
    const panicShakeX = Math.sin(frame * 0.9) * 0.012;
    return {
      pos: [
        interpolate(p, [0, 1], [0.14, -0.06]) + panicShakeX,
        1.56 + swayY,
        interpolate(p, [0, 1], [2.15, 1.92]),
      ],
      look: [-0.22, 1.44, -0.32],
      fov: 48,
    };
  }

  // SCENE 5: DARK FINANCE MAFIA TANAH BREAKDOWN (Broker smirk framed cleanly below Dark Finance Card)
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

  // SCENE 6: PUNCHLINE (10-frame Ghost flash -> Broker push-in before dynamic blackout)
  if (frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14) {
    return {
      pos: [0.14, 1.24, 1.56],
      look: [0.0, 1.18, -0.08],
      fov: 48,
    };
  }
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.34, 0.34]) + swayX * 0.4,
      interpolate(p, [0, 1], [1.54, 1.54]) + swayY * 0.4,
      interpolate(p, [0, 1], [2.44, 2.04]),
    ],
    look: [0.34, 1.46, 0.85],
    fov: 46,
  };
}

const CameraRigEp03: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp03Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep03World: React.FC = () => {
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

  let stageMode: Ep03StageMode = "houseInterior";
  if (isHook) stageMode = "macroHook";
  else if (isCut || isPunchGhostFlash) stageMode = "ghostBalcony";
  else if (isRev && frame < sRev.startFrame + 165) stageMode = "certScanMacro";

  const showHookGhostShadow =
    isHook && frame >= sHook.startFrame + 20 && frame < sHook.startFrame + 42;

  const folderSlideProgress =
    isEsc && frame >= sEsc.startFrame + 95
      ? clampInterp(frame, [sEsc.startFrame + 108, sEsc.startFrame + 190], [0, 1])
      : 0;

  const scanProgress =
    isRev && frame < sRev.startFrame + 165
      ? clampInterp(frame, [sRev.startFrame + 36, sRev.startFrame + 146], [0, 1])
      : 0;
  const forensicMode = isRev && frame >= sRev.startFrame + 56;

  const blackoutFrame = timeline.totalFrames - 28;
  let lampIntensity = 1.6;
  if (isPunch) {
    const f1 = frame >= sPunch.startFrame + 18 && frame <= sPunch.startFrame + 24;
    const f2 = frame >= sPunch.startFrame + 44 && frame <= sPunch.startFrame + 50;
    const blackout = frame >= blackoutFrame;
    lampIntensity = blackout ? 0 : f1 || f2 ? 0.14 : 1.45;
  }

  const showDamar =
    stageMode === "houseInterior" && (isEsc || (isRev && frame >= sRev.startFrame + 165));
  const showBroker =
    stageMode === "houseInterior" &&
    ((isEsc && frame >= sEsc.startFrame + 95) || isFin || (isPunch && !isPunchGhostFlash));

  let damarExpr: CharacterExpression = "smirk";
  let damarYaw = 0;
  let damarPitch = 0;
  let damarRightArm = { shoulderX: -0.35, shoulderZ: -0.14, elbowX: -0.45 };
  let damarProp: "folder" | null = null;
  let sweatProgress = 0;

  if (isEsc) {
    if (frame < sEsc.startFrame + 95) {
      damarExpr = "smirk";
      damarYaw = Math.sin(frame * 0.12) * 0.05;
    } else {
      damarExpr = "tense";
      damarYaw = 0.24;
      damarPitch = 0.10;
      damarRightArm = { shoulderX: -0.78, shoulderZ: -0.14, elbowX: -0.58 };
    }
  } else if (isRev) {
    damarExpr = "shocked";
    damarYaw = 0.05;
    damarPitch = -0.04;
    damarProp = "folder";
    damarRightArm = { shoulderX: -0.82, shoulderZ: -0.18, elbowX: -0.80 };
    sweatProgress = clampInterp(frame, [sRev.startFrame + 170, sFin.startFrame], [0, 1]);
  }

  let brokerPos: [number, number, number] = [0.34, 0, 0.72];
  let brokerRotY = Math.PI - 0.36;
  let brokerExpr: CharacterExpression = "smirk";
  let brokerWalkPhase = 0;
  let brokerHoldingNote: "100k" | null = null;
  let brokerHoldingProp: "folder" | null = null;
  let brokerRightArm = { shoulderX: -0.82, shoulderZ: -0.12, elbowX: -0.45 };

  if (isEsc) {
    const p = clampInterp(frame, [sEsc.startFrame + 95, sEsc.startFrame + 150], [0, 1]);
    brokerPos = [
      interpolate(p, [0, 1], [0.76, 0.34]),
      0,
      interpolate(p, [0, 1], [1.45, 0.72]),
    ];
    brokerWalkPhase = p < 0.90 ? p * Math.PI * 3 : 0;
    brokerHoldingProp = frame < sEsc.startFrame + 135 ? "folder" : null;
  } else if (isFin || isPunch) {
    brokerPos = [0.34, 0, 0.85];
    brokerRotY = -0.18;
    brokerExpr = "smirk";
    brokerHoldingNote = isFin ? "100k" : null;
    brokerRightArm = isFin
      ? { shoulderX: -0.70, shoulderZ: -0.14, elbowX: -0.76 }
      : { shoulderX: -0.35, shoulderZ: -0.16, elbowX: -0.55 };
  }

  return (
    <>
      <color attach="background" args={["#06090c"]} />
      <fog attach="fog" args={["#06090c", 3.2, 8.8]} />
      <CameraRigEp03 frame={frame} />

      <Ep03Diorama
        frame={frame}
        stageMode={stageMode}
        showHookGhostShadow={showHookGhostShadow}
        folderSlideProgress={folderSlideProgress}
        scanProgress={scanProgress}
        lampIntensity={lampIntensity}
        forensicMode={forensicMode}
      />

      {showDamar && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[-0.22, 0, -0.32]}
          expression={damarExpr}
          headYaw={damarYaw}
          headPitch={damarPitch}
          rightArm={damarRightArm}
          holdingProp={damarProp}
          sweatProgress={sweatProgress}
        />
      )}

      {showBroker && (
        <SeamlessCharacter
          role="broker"
          frame={frame}
          position={brokerPos}
          rotationY={brokerRotY}
          expression={brokerExpr}
          headPitch={isPunch ? -0.05 : 0.04}
          rightArm={brokerRightArm}
          holdingNote={brokerHoldingNote}
          holdingProp={brokerHoldingProp}
          walkPhase={brokerWalkPhase}
        />
      )}
    </>
  );
};

export const SceneDirectorEp03: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.14, 0.36, 1.08], fov: 52, near: 0.08, far: 25 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep03World />
    </ThreeCanvas>
  );
};
