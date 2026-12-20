import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep27Diorama, Ep27StageMode } from "./Ep27Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep27_timeline.json";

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

function computeEp27Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.market_warn;
  const sScale = SCENE_MAP.scale_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sMer = SCENE_MAP.merchant_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const scaleMid = sScale.startFrame + Math.round(sScale.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.18, 0.04]) + swayX, 1.46 + swayY, interpolate(p, [0, 1], [2.62, 1.98])],
      look: [-0.08, 1.56, -1.45],
      fov: 55,
    };
  }
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [hookMid, sWarn.startFrame], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.26, 0.18]) + swayX, 1.42 + swayY, interpolate(p, [0, 1], [1.44, 1.16])],
      look: [0.06, 1.24, -0.35],
      fov: 52,
    };
  }
  if (frame < sScale.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sScale.startFrame], [0, 1]);
    return {
      pos: [swayX * 0.7, 1.44 + swayY * 0.7, interpolate(p, [0, 1], [1.90, 1.64])],
      look: [0.0, 1.28, -0.05],
      fov: 52,
    };
  }
  if (frame < scaleMid) {
    const p = clampInterp(frame, [sScale.startFrame, scaleMid], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.34, 0.22]) + swayX, 1.42 + swayY, interpolate(p, [0, 1], [1.10, 0.56])],
      look: [-0.18, 1.16, -1.22],
      fov: 50,
    };
  }
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [scaleMid, sRev.startFrame], [0, 1]);
    return {
      pos: [-0.14 + swayX * 0.3, 1.18 + swayY * 0.3, interpolate(p, [0, 1], [0.42, 0.24])],
      look: [-0.16, 1.10, -1.22],
      fov: 54,
    };
  }
  if (frame < revMid) {
    const p = clampInterp(frame, [sRev.startFrame, revMid], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.06, 0.0]) + swayX * 0.4, 1.12 + swayY * 0.4, interpolate(p, [0, 1], [1.34, 1.20])],
      look: [0.0, 1.05, 0.0],
      fov: 52,
    };
  }
  if (frame < sMer.startFrame) {
    const p = clampInterp(frame, [revMid, sMer.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.72) * 0.008;
    return {
      pos: [interpolate(p, [0, 1], [0.04, -0.02]) + shake, 1.42 + swayY * 0.5, interpolate(p, [0, 1], [0.84, 0.60])],
      look: [0.02, 1.34, -0.45],
      fov: 48,
    };
  }
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sMer.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.30, 0.34]) + swayX * 0.4, 1.48 + swayY * 0.4, interpolate(p, [0, 1], [2.02, 1.82])],
      look: [0.34, 1.38, -1.68],
      fov: 52,
    };
  }

  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [interpolate(p, [0, 1], [0.06, -0.04]) + swayX * 0.3, interpolate(p, [0, 1], [1.46, 1.54]) + swayY * 0.3, interpolate(p, [0, 1], [1.66, 1.24])],
    look: [-0.08, interpolate(p, [0, 1], [1.38, 1.66]), -1.66],
    fov: 55,
  };
}

const CameraRigEp27: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp27Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep27World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P4_SEPIA_NOIR;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.market_warn;
  const sScale = SCENE_MAP.scale_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sMer = SCENE_MAP.merchant_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const scaleMid = sScale.startFrame + Math.round(sScale.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookWide = frame < hookMid;
  const isHookWalk = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sScale.startFrame;
  const isWalk = frame >= sScale.startFrame && frame < scaleMid;
  const isScaleMacro = frame >= scaleMid && frame < sRev.startFrame;
  const isMacroReceipt = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sMer.startFrame;
  const isMerchant = frame >= sMer.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep27StageMode = isMacroReceipt ? "macro_receipt" : "market";
  const isTwistScale = frame >= scaleMid + 14;
  const stallVanishProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 32, timeline.totalFrames - 40], [0, 1])
    : 0;
  const isTwistSign = frame >= sPunch.startFrame + 66;

  const damarHookZ = clampInterp(frame, [hookMid, sWarn.startFrame], [0.22, -0.22]);
  const damarWalkZ = clampInterp(frame, [sScale.startFrame, scaleMid], [-0.04, -0.66]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroReceipt ? 0.04 : 0.085]} />
      <CameraRigEp27 frame={frame} />

      <Ep27Diorama
        frame={frame}
        stageMode={stageMode}
        isTwistScale={isTwistScale}
        stallVanishProgress={stallVanishProgress}
        isTwistSign={isTwistSign}
      />

      {isHookWalk && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.16, 0, damarHookZ]}
          rotationY={Math.PI - 0.18}
          expression="tense"
          walkPhase={frame * 0.16}
        />
      )}

      {isWarn && (
        <>
          <SeamlessCharacter
            role="nadia"
            frame={frame}
            position={[-0.36, 0, 0.06]}
            rotationY={0.62}
            expression="tense"
            rightArm={{ shoulderX: -0.68, elbowX: -0.52 }}
          />
          <SeamlessCharacter
            role="damar"
            frame={frame}
            position={[0.34, 0, 0.10]}
            rotationY={-0.68}
            expression="suspicious"
          />
        </>
      )}

      {isWalk && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.20, 0, damarWalkZ]}
          rotationY={Math.PI + 0.16}
          expression="tense"
          walkPhase={frame * 0.17}
          holdingNote="50k"
          rightArm={{
            shoulderX: clampInterp(frame, [sScale.startFrame, scaleMid], [-0.2, -0.78]),
            elbowX: clampInterp(frame, [sScale.startFrame, scaleMid], [-0.2, -0.62]),
          }}
        />
      )}

      {isShock && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.02, 0, -0.45]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          holdingProp="sealedEnvelope"
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          sweatProgress={clampInterp(frame, [revMid, sMer.startFrame], [0, 1])}
        />
      )}

      {isMerchant && (
        <>
          <SeamlessCharacter
            role="damar"
            frame={frame}
            position={[0.74, 0, -0.28]}
            rotationY={2.54}
            expression="shocked"
            headYaw={-0.12}
          />
          <SeamlessCharacter
            role="broker"
            frame={frame}
            position={[0.34, 0, -1.68]}
            rotationY={0.04}
            expression="smirk"
            headPitch={0.04}
          />
          <pointLight position={[0.34, 1.88, -1.46]} color="#ffd8a8" intensity={1.55} distance={3.0} decay={1.2} />
        </>
      )}

      {isPunch && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.56, 0, -0.46]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 10, sPunch.startFrame + 66], [0.44, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 68, sPunch.startFrame + 132], [0.0, -0.18])}
          sweatProgress={1}
        />
      )}

      {isScaleMacro && <pointLight position={[-0.18, 1.44, -0.58]} color="#fbbf24" intensity={0.95} distance={2.2} decay={1.2} />}

      {isTwistSign && !isMacroReceipt && !isHookWide && (
        <pointLight position={[-0.08, 2.18, -1.36]} color="#ef4444" intensity={1.2} distance={3.4} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp27: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.18, 1.46, 2.62], fov: 55, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep27World />
    </ThreeCanvas>
  );
};
