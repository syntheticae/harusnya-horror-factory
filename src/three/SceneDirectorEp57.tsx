import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep57Diorama, Ep57StageMode } from "./Ep57Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep57_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

function clampInterp(
  frame: number,
  input: [number, number],
  output: [number, number],
  ease = Easing.bezier(0.25, 0.1, 0.25, 1)
): number {
  return interpolate(frame, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
}

type CameraTarget = { pos: [number, number, number]; look: [number, number, number]; fov: number };

function computeEp57Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.warn;
  const sInsp = SCENE_MAP.kiosk_inspect;
  const sRev = SCENE_MAP.card_reveal;
  const sDoc = SCENE_MAP.doctor_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.50);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.22, 0.06]) + swayX, 1.50 + swayY, interpolate(p, [0, 1], [2.78, 2.24])],
      look: [-0.08, 1.48, -1.48],
      fov: 55,
    };
  }
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [hookMid, sWarn.startFrame], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [-0.14, -0.04]) + swayX, 1.48 + swayY, interpolate(p, [0, 1], [2.78, 2.42])],
      look: [0.02, 1.38, -1.24],
      fov: 56,
    };
  }
  if (frame < sInsp.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sInsp.startFrame], [0, 1]);
    return {
      pos: [swayX * 0.7, 1.44 + swayY * 0.7, interpolate(p, [0, 1], [2.66, 2.40])],
      look: [0.0, 1.26, -0.10],
      fov: 55,
    };
  }
  if (frame < inspectMid) {
    const p = clampInterp(frame, [sInsp.startFrame, inspectMid], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.34, 0.22]) + swayX, 1.38 + swayY, interpolate(p, [0, 1], [1.46, 0.96])],
      look: [-0.28, 1.22, -1.10],
      fov: 53,
    };
  }
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [inspectMid, sRev.startFrame], [0, 1]);
    return {
      pos: [-0.42 + swayX * 0.3, 1.24 + swayY * 0.3, interpolate(p, [0, 1], [0.42, 0.14])],
      look: [-0.58, 1.18, -1.14],
      fov: 50,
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
  if (frame < sDoc.startFrame) {
    const p = clampInterp(frame, [revMid, sDoc.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.72) * 0.008;
    return {
      pos: [interpolate(p, [0, 1], [0.06, 0.0]) + shake, 1.44 + swayY * 0.5, interpolate(p, [0, 1], [1.26, 0.98])],
      look: [0.0, 1.34, -0.45],
      fov: 52,
    };
  }
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sDoc.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.36, 0.40]) + swayX * 0.4, 1.48 + swayY * 0.4, interpolate(p, [0, 1], [2.16, 1.94])],
      look: [0.22, 1.36, -1.68],
      fov: 53,
    };
  }

  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [interpolate(p, [0, 1], [0.16, 0.02]) + swayX * 0.3, interpolate(p, [0, 1], [1.50, 1.56]) + swayY * 0.3, interpolate(p, [0, 1], [2.26, 1.76])],
    look: [-0.04, interpolate(p, [0, 1], [1.46, 1.72]), -1.58],
    fov: 55,
  };
}

const CameraRigEp57: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp57Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep57World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.warn;
  const sInsp = SCENE_MAP.kiosk_inspect;
  const sRev = SCENE_MAP.card_reveal;
  const sDoc = SCENE_MAP.doctor_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.50);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookWide = frame < hookMid;
  const isHookWalk = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sInsp.startFrame;
  const isWalk = frame >= sInsp.startFrame && frame < inspectMid;
  const isKioskMacro = frame >= inspectMid && frame < sRev.startFrame;
  const isMacroCard = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sDoc.startFrame;
  const isDoctor = frame >= sDoc.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep57StageMode = isMacroCard ? "macro_card" : "veranda";
  const isTwistKiosk = frame >= inspectMid + 20;
  const flapOpenProgress = isDoctor
    ? 1
    : isKioskMacro
      ? clampInterp(frame, [inspectMid - 12, inspectMid + 14], [0, 1], Easing.out(Easing.cubic))
      : isPunch
        ? clampInterp(frame, [sPunch.startFrame, sPunch.startFrame + 32], [1, 0], Easing.in(Easing.cubic))
        : 0;
  const tagRelicProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 24, timeline.totalFrames - 40], [0, 1])
    : 0;
  const isTwistSign = frame >= sPunch.startFrame + 42;

  const ramaHookZ = clampInterp(frame, [hookMid, sWarn.startFrame], [0.22, -0.32]);
  const ramaWalkZ = clampInterp(frame, [sInsp.startFrame, inspectMid], [-0.02, -0.56]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroCard ? 0.04 : 0.075]} />
      <CameraRigEp57 frame={frame} />

      <Ep57Diorama
        frame={frame}
        stageMode={stageMode}
        isTwistKiosk={isTwistKiosk}
        flapOpenProgress={flapOpenProgress}
        tagRelicProgress={tagRelicProgress}
        isTwistSign={isTwistSign}
        hideOverheadSign={isKioskMacro}
      />

      {isHookWalk && (
        <SeamlessCharacter
          role="rama"
          frame={frame}
          position={[0.56, 0, ramaHookZ]}
          rotationY={Math.PI - 0.56}
          expression="tense"
          walkPhase={frame * 0.16}
          holdingProp="phone"
          phoneVariant="dueNow"
          rightArm={{ shoulderX: -0.82, elbowX: -0.72 }}
        />
      )}

      {isWarn && (
        <>
          <SeamlessCharacter
            role="rama"
            frame={frame}
            position={[-0.36, 0, 0.06]}
            rotationY={0.62}
            expression="tense"
          />
          <SeamlessCharacter
            role="sinta"
            frame={frame}
            position={[0.36, 0, 0.10]}
            rotationY={-0.68}
            expression="suspicious"
            rightArm={{ shoulderX: -0.68, elbowX: -0.52 }}
          />
        </>
      )}

      {isWalk && (
        <SeamlessCharacter
          role="rama"
          frame={frame}
          position={[0.20, 0, ramaWalkZ]}
          rotationY={Math.PI + 0.16}
          expression="tense"
          walkPhase={frame * 0.17}
          holdingProp="flashlight"
          rightArm={{
            shoulderX: clampInterp(frame, [sInsp.startFrame, inspectMid], [-0.25, -0.94]),
            elbowX: clampInterp(frame, [sInsp.startFrame, inspectMid], [-0.2, -0.78]),
          }}
        />
      )}

      {isShock && (
        <SeamlessCharacter
          role="rama"
          frame={frame}
          position={[0.02, 0, -0.45]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          holdingProp="sealedEnvelope"
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          sweatProgress={clampInterp(frame, [revMid, sDoc.startFrame], [0, 1])}
        />
      )}

      {isDoctor && (
        <>
          <SeamlessCharacter role="rama" frame={frame} position={[0.84, 0, -0.18]} rotationY={2.54} expression="shocked" headYaw={-0.12} />
          <SeamlessCharacter role="widodo" frame={frame} position={[0.36, 0, -1.72]} rotationY={0.04} expression="smirk" headPitch={0.04} />
          <pointLight position={[0.36, 1.88, -1.48]} color="#99f6e4" intensity={1.7} distance={3.4} decay={1.2} />
        </>
      )}

      {isPunch && (
        <SeamlessCharacter
          role="rama"
          frame={frame}
          position={[0.62, 0, -0.42]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 10, sPunch.startFrame + 66], [0.44, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 68, sPunch.startFrame + 132], [0.0, -0.18])}
          sweatProgress={1}
        />
      )}

      {isKioskMacro && <pointLight position={[-0.22, 1.38, -0.35]} color="#99f6e4" intensity={1.15} distance={2.8} decay={1.2} />}
      {isTwistSign && !isMacroCard && !isHookWide && (
        <pointLight position={[-0.02, 2.38, -1.30]} color="#dc2626" intensity={1.3} distance={3.6} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp57: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.22, 1.50, 2.78], fov: 55, near: 0.08, far: 30 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.24 }}
    >
      <Ep57World />
    </ThreeCanvas>
  );
};
