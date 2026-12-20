import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterExpression, SeamlessCharacter } from "./SeamlessCharacter";
import { WarungDiorama } from "./WarungDiorama";
import timeline from "../data/timeline.json";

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

function computeCameraForFrame(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sEsc = SCENE_MAP.escalation;
  const sTrap = SCENE_MAP.trap;
  const sRev = SCENE_MAP.reveal;
  const sTwist = SCENE_MAP.twist;
  const sPunch = SCENE_MAP.punchline;

  // Subtle organic handheld breath
  const swayX = Math.sin(frame * 0.045) * 0.008;
  const swayY = Math.cos(frame * 0.038) * 0.006;

  // SCENE 1: HOOK (hero 3/4 view showing desk lamp, open cash tin, Bima & props)
  if (frame < sEsc.startFrame) {
    const p = clampInterp(frame, [sHook.startFrame, sHook.endFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.48, 0.32]) + swayX,
        interpolate(p, [0, 1], [1.66, 1.60]) + swayY,
        interpolate(p, [0, 1], [2.95, 2.52]),
      ],
      look: [
        interpolate(p, [0, 1], [-0.08, -0.06]),
        interpolate(p, [0, 1], [1.26, 1.24]),
        interpolate(p, [0, 1], [0.06, 0.08]),
      ],
      fov: 50,
    };
  }

  // SCENE 2: ESCALATION (2A wide sweep leaving top headroom -> 2B unobstructed back door & silhouette)
  if (frame < sTrap.startFrame) {
    const mid = sEsc.startFrame + 122;
    if (frame < mid) {
      const p = clampInterp(frame, [sEsc.startFrame, mid], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [-0.42, 0.42]) + swayX,
          1.64 + swayY,
          interpolate(p, [0, 1], [3.12, 3.05]),
        ],
        look: [0.0, 1.22, -0.10],
        fov: 52,
      };
    }
    const p = clampInterp(frame, [mid, sTrap.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.46, 0.40]) + swayX,
        1.58 + swayY,
        interpolate(p, [0, 1], [1.92, 1.84]),
      ],
      look: [
        interpolate(p, [0, 1], [0.22, 0.30]),
        1.32,
        -2.20,
      ],
      fov: 52,
    };
  }

  // SCENE 3: TRAP (3A Bima thinking -> 3B placing phone -> 3C wide CCTV vantage)
  if (frame < sRev.startFrame) {
    const cutPhone = sTrap.startFrame + 95;
    const cutCctv = sTrap.startFrame + 178;
    if (frame < cutPhone) {
      const p = clampInterp(frame, [sTrap.startFrame, cutPhone], [0, 1]);
      return {
        pos: [0.35 + swayX, 1.58 + swayY, interpolate(p, [0, 1], [2.15, 1.92])],
        look: [-0.02, 1.42, -0.22],
        fov: 46,
      };
    }
    if (frame < cutCctv) {
      const p = clampInterp(frame, [cutPhone, cutCctv], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [-0.36, -0.44]) + swayX,
          interpolate(p, [0, 1], [1.42, 1.34]) + swayY,
          interpolate(p, [0, 1], [1.95, 1.72]),
        ],
        look: [-0.32, 1.08, 0.25],
        fov: 46,
      };
    }
    // Wide high-corner CCTV vantage framing closed cash tin + full frosted back door
    const p = clampInterp(frame, [cutCctv, sRev.startFrame], [0, 1]);
    return {
      pos: [-1.08, 2.02, 1.78],
      look: [interpolate(p, [0, 1], [0.06, 0.16]), 1.08, -0.78],
      fov: 56,
    };
  }

  // SCENE 4: REVEAL (4A CCTV watches door open & Boss walk -> 4B Medium-closeup Boss reveal)
  if (frame < sTwist.startFrame) {
    const cutReveal = sRev.startFrame + 148;
    if (frame < cutReveal) {
      const p = clampInterp(frame, [sRev.startFrame, cutReveal], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [-1.06, -0.94]),
          interpolate(p, [0, 1], [2.00, 1.92]),
          interpolate(p, [0, 1], [1.74, 1.58]),
        ],
        look: [
          interpolate(p, [0, 1], [0.32, 0.08]),
          interpolate(p, [0, 1], [1.14, 1.08]),
          interpolate(p, [0, 1], [-1.35, -0.55]),
        ],
        fov: 56,
      };
    }
    const p = clampInterp(frame, [cutReveal, sTwist.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.42, 0.24]) + swayX,
        interpolate(p, [0, 1], [1.46, 1.52]) + swayY,
        interpolate(p, [0, 1], [2.02, 1.74]),
      ],
      look: [0.02, 1.44, -0.25],
      fov: 44,
    };
  }

  // SCENE 5: TWIST (5A Boss with payslip headroom -> 5B Shocked Bima with sweat drop)
  if (frame < sPunch.startFrame) {
    const cutBima = sTwist.startFrame + 142;
    if (frame < cutBima) {
      const p = clampInterp(frame, [sTwist.startFrame, cutBima], [0, 1]);
      return {
        pos: [
          interpolate(p, [0, 1], [-0.32, 0.28]) + swayX,
          1.54 + swayY,
          interpolate(p, [0, 1], [2.45, 2.38]),
        ],
        look: [0.02, 1.44, -0.25],
        fov: 48,
      };
    }
    const p = clampInterp(frame, [cutBima, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.20, 0.08]) + swayX,
        1.52 + swayY,
        interpolate(p, [0, 1], [2.02, 1.76]),
      ],
      look: [0.0, 1.44, -0.26],
      fov: 46,
    };
  }

  // SCENE 6: PUNCHLINE (Ominous push-in onto Boss before blackout)
  const p = clampInterp(frame, [sPunch.startFrame, sPunch.endFrame - 20], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.05, 0.0]) + swayX * 0.4,
      interpolate(p, [0, 1], [1.52, 1.53]) + swayY * 0.4,
      interpolate(p, [0, 1], [2.35, 1.74]),
    ],
    look: [0.01, 1.48, -0.26],
    fov: 44,
  };
}

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeCameraForFrame(frame);

  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const SceneWorld: React.FC = () => {
  const frame = useCurrentFrame();

  const sEsc = SCENE_MAP.escalation;
  const sTrap = SCENE_MAP.trap;
  const sRev = SCENE_MAP.reveal;
  const sTwist = SCENE_MAP.twist;
  const sPunch = SCENE_MAP.punchline;

  const isHook = frame < sEsc.startFrame;
  const isEsc = frame >= sEsc.startFrame && frame < sTrap.startFrame;
  const isTrap = frame >= sTrap.startFrame && frame < sRev.startFrame;
  const isRev = frame >= sRev.startFrame && frame < sTwist.startFrame;
  const isTwist = frame >= sTwist.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const isCctvView =
    (isTrap && frame >= sTrap.startFrame + 178) ||
    (isRev && frame < sRev.startFrame + 148);

  // Lighting choreography
  let deskLampIntensity = 4.8;
  let fluorescentIntensity = 1.5;
  let alleyLightIntensity = 2.6;

  if (isCctvView) {
    deskLampIntensity = 0.4;
    fluorescentIntensity = 0.6;
    alleyLightIntensity = 3.8;
  } else if (isRev && frame >= sRev.startFrame + 148) {
    deskLampIntensity = 5.4;
    fluorescentIntensity = 0.85;
  } else if (isPunch) {
    deskLampIntensity = clampInterp(frame, [sPunch.startFrame, sPunch.endFrame - 35], [4.2, 2.2]);
    // Dramatic fluorescent double flicker then blackout at frame 1304
    const inFlicker1 = frame >= 1245 && frame <= 1250;
    const inFlicker2 = frame >= 1268 && frame <= 1274;
    const blackedOut = frame >= 1304;
    if (blackedOut) {
      deskLampIntensity = 0;
      fluorescentIntensity = 0;
      alleyLightIntensity = 0;
    } else if (inFlicker1 || inFlicker2) {
      fluorescentIntensity = 0.08;
    } else {
      fluorescentIntensity = 1.15;
    }
  }

  // Cash tin lid animation
  let lidAngle = 0.92;
  if (isTrap) {
    lidAngle = clampInterp(frame, [sTrap.startFrame + 145, sTrap.startFrame + 175], [0.92, 0.0]);
  } else if (isRev) {
    lidAngle = clampInterp(frame, [sRev.startFrame + 110, sRev.startFrame + 135], [0.0, 0.96]);
  } else if (isTwist || isPunch) {
    lidAngle = 0.92;
  }

  // Back door animation + silhouette in Scene 2
  let doorOpenAngle = 0;
  if (isRev) {
    doorOpenAngle = clampInterp(frame, [sRev.startFrame + 12, sRev.startFrame + 78], [0.0, 0.94]);
  } else if (isTwist || isPunch) {
    doorOpenAngle = 0.18;
  }

  const showSilhouette = isEsc && frame >= sEsc.startFrame + 115;
  const silhouetteOffsetX = clampInterp(frame, [sEsc.startFrame + 115, sTrap.startFrame], [-0.36, 0.02]);
  const cameraActive = frame >= sTrap.startFrame + 110 && frame < sTwist.startFrame;

  // Character presence & animation
  const showBima =
    isHook ||
    isEsc ||
    (isTrap && frame < sTrap.startFrame + 178) ||
    (isTwist && frame >= sTwist.startFrame + 142);

  const showBoss = isRev || (isTwist && frame < sTwist.startFrame + 142) || isPunch;

  // Bima pose & expression
  let bimaExpr: CharacterExpression = "suspicious";
  let bimaYaw = 0;
  let bimaPitch = 0.12;
  let bimaRightArm = { shoulderX: -0.82, shoulderZ: -0.26, elbowX: -0.78 };
  let bimaLeftArm = { shoulderX: -0.25, shoulderZ: 0.14, elbowX: -0.4 };
  let bimaHolding: "50k" | "100k" | null = "50k";
  let sweatProgress = 0;

  if (isEsc) {
    const mid = sEsc.startFrame + 122;
    if (frame < mid) {
      bimaExpr = "tense";
      bimaPitch = 0.08;
    } else {
      bimaExpr = "tense";
      bimaYaw = clampInterp(frame, [mid, mid + 28], [0.1, 1.15]);
      bimaPitch = -0.02;
      bimaHolding = null;
      bimaRightArm = { shoulderX: -0.15, shoulderZ: -0.14, elbowX: -0.35 };
    }
  } else if (isTrap) {
    if (frame < sTrap.startFrame + 95) {
      bimaExpr = "suspicious";
      bimaYaw = -0.12;
      bimaPitch = 0.02;
      bimaHolding = null;
      bimaRightArm = { shoulderX: -0.88, shoulderZ: 0.12, elbowX: -1.15 };
    } else {
      bimaExpr = "suspicious";
      bimaYaw = -0.38;
      bimaPitch = 0.22;
      bimaHolding = null;
      bimaRightArm = { shoulderX: -0.75, shoulderZ: -0.25, elbowX: -0.45 };
      bimaLeftArm = { shoulderX: -0.68, shoulderZ: 0.22, elbowX: -0.45 };
    }
  } else if (isTwist) {
    bimaExpr = "shocked";
    bimaYaw = 0.05;
    bimaPitch = -0.04;
    bimaHolding = null;
    bimaRightArm = { shoulderX: -0.12, shoulderZ: -0.18, elbowX: -0.28 };
    bimaLeftArm = { shoulderX: -0.12, shoulderZ: 0.18, elbowX: -0.28 };
    sweatProgress = clampInterp(frame, [sTwist.startFrame + 150, sPunch.startFrame], [0, 1]);
  }

  // Boss pose & expression (Scene 4 walk-in -> steal -> Scene 5/6)
  let bossPos: [number, number, number] = [0.02, 0, -0.28];
  let bossRotY = 0;
  let bossWalkPhase = 0;
  let bossExpr: CharacterExpression = "smirk";
  let bossYaw = 0;
  let bossPitch = 0;
  let bossHolding: "50k" | "100k" | null = "50k";
  let bossRightArm = { shoulderX: -0.45, shoulderZ: -0.12, elbowX: -0.58 };
  let bossLeftArm = { shoulderX: -0.16, shoulderZ: 0.12, elbowX: -0.32 };

  if (isRev) {
    const walkStart = sRev.startFrame + 32;
    const walkEnd = sRev.startFrame + 126;
    if (frame < walkEnd) {
      const wp = clampInterp(frame, [walkStart, walkEnd], [0, 1]);
      bossPos = [
        interpolate(wp, [0, 0.55, 1], [0.58, 0.45, 0.02]),
        0,
        interpolate(wp, [0, 1], [-2.75, -0.28]),
      ];
      bossRotY = interpolate(wp, [0, 0.85, 1], [0.12, 0.18, 0]);
      bossWalkPhase = wp * Math.PI * 5;
      bossExpr = "calm";
      bossHolding = null;
      bossRightArm = {
        shoulderX: 0.1 + Math.sin(bossWalkPhase) * 0.24,
        shoulderZ: -0.14,
        elbowX: -0.24,
      };
      bossLeftArm = {
        shoulderX: 0.1 - Math.sin(bossWalkPhase) * 0.24,
        shoulderZ: 0.14,
        elbowX: -0.24,
      };
    } else if (frame < sRev.startFrame + 148) {
      // Reaching into cash tin
      const rp = clampInterp(frame, [walkEnd, sRev.startFrame + 148], [0, 1]);
      bossExpr = "calm";
      bossPitch = 0.22;
      bossHolding = rp > 0.5 ? "50k" : null;
      bossRightArm = {
        shoulderX: interpolate(rp, [0, 0.5, 1], [-0.95, -0.82, -0.52]),
        shoulderZ: -0.12,
        elbowX: -0.45,
      };
    } else {
      // Low-angle reveal smirk
      const rp = clampInterp(frame, [sRev.startFrame + 148, sTwist.startFrame], [0, 1]);
      bossExpr = "smirk";
      bossYaw = interpolate(rp, [0, 1], [-0.22, 0.08]);
      bossPitch = interpolate(rp, [0, 1], [0.14, -0.02]);
      bossHolding = "50k";
    }
  } else if (isTwist) {
    bossExpr = "smirk";
    bossYaw = 0.06;
    bossHolding = "100k";
    bossRightArm = { shoulderX: -0.58, shoulderZ: -0.1, elbowX: -0.78 };
  } else if (isPunch) {
    const p = clampInterp(frame, [sPunch.startFrame, sPunch.endFrame - 25], [0, 1]);
    bossExpr = "smirk";
    bossYaw = interpolate(p, [0, 1], [0.08, 0.0]);
    bossPitch = interpolate(p, [0, 1], [0.02, -0.04]);
    bossHolding = null;
    bossRightArm = { shoulderX: -0.48, shoulderZ: -0.16, elbowX: -0.72 };
    bossLeftArm = { shoulderX: -0.48, shoulderZ: 0.16, elbowX: -0.72 };
  }

  return (
    <>
      <color attach="background" args={["#070a0d"]} />
      <fog attach="fog" args={["#070a0d", 3.4, 9.2]} />
      <CameraRig frame={frame} />

      <WarungDiorama
        frame={frame}
        lidAngle={lidAngle}
        doorOpenAngle={doorOpenAngle}
        showSilhouette={showSilhouette}
        silhouetteOffsetX={silhouetteOffsetX}
        cameraActive={cameraActive}
        deskLampIntensity={deskLampIntensity}
        fluorescentIntensity={fluorescentIntensity}
        alleyLightIntensity={alleyLightIntensity}
        notesInTinCount={isRev || isTwist || isPunch ? 3 : 4}
      />

      {showBima && (
        <SeamlessCharacter
          role="bima"
          frame={frame}
          position={[-0.02, 0, -0.28]}
          expression={bimaExpr}
          headYaw={bimaYaw}
          headPitch={bimaPitch}
          leftArm={bimaLeftArm}
          rightArm={bimaRightArm}
          holdingNote={bimaHolding}
          sweatProgress={sweatProgress}
        />
      )}

      {showBoss && (
        <SeamlessCharacter
          role="boss"
          frame={frame}
          position={bossPos}
          rotationY={bossRotY}
          expression={bossExpr}
          headYaw={bossYaw}
          headPitch={bossPitch}
          leftArm={bossLeftArm}
          rightArm={bossRightArm}
          holdingNote={bossHolding}
          walkPhase={bossWalkPhase}
        />
      )}
    </>
  );
};

export const SceneDirector: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [0.48, 1.66, 2.95], fov: 50, near: 0.1, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <SceneWorld />
    </ThreeCanvas>
  );
};
