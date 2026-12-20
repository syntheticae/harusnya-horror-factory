import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep55Diorama, Ep55StageMode } from "./Ep55Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep55_timeline.json";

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

function computeEp55Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.warn;
  const sInsp = SCENE_MAP.amp_inspect;
  const sRev = SCENE_MAP.log_reveal;
  const sAnn = SCENE_MAP.announcer_voice;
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
      pos: [interpolate(p, [0, 1], [-0.12, -0.02]) + swayX, 1.48 + swayY, interpolate(p, [0, 1], [2.76, 2.40])],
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
      look: [-0.28, 1.12, -1.10],
      fov: 53,
    };
  }
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [inspectMid, sRev.startFrame], [0, 1]);
    return {
      pos: [-0.36 + swayX * 0.3, 1.04 + swayY * 0.3, interpolate(p, [0, 1], [0.28, 0.04])],
      look: [-0.52, 0.98, -1.14],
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
  if (frame < sAnn.startFrame) {
    const p = clampInterp(frame, [revMid, sAnn.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.72) * 0.008;
    return {
      pos: [interpolate(p, [0, 1], [0.06, 0.0]) + shake, 1.44 + swayY * 0.5, interpolate(p, [0, 1], [1.26, 0.98])],
      look: [0.0, 1.34, -0.45],
      fov: 52,
    };
  }
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sAnn.startFrame, sPunch.startFrame], [0, 1]);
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

const CameraRigEp55: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp55Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep55World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.warn;
  const sInsp = SCENE_MAP.amp_inspect;
  const sRev = SCENE_MAP.log_reveal;
  const sAnn = SCENE_MAP.announcer_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.50);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookWide = frame < hookMid;
  const isHookWalk = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sInsp.startFrame;
  const isWalk = frame >= sInsp.startFrame && frame < inspectMid;
  const isAmpMacro = frame >= inspectMid && frame < sRev.startFrame;
  const isMacroLog = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sAnn.startFrame;
  const isAnnouncer = frame >= sAnn.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep55StageMode = isMacroLog ? "macro_log" : "village";
  const isTwistTower = frame >= inspectMid + 20;
  const doorOpenProgress = isAnnouncer
    ? 1
    : isAmpMacro
      ? clampInterp(frame, [inspectMid - 12, inspectMid + 14], [0, 1], Easing.out(Easing.cubic))
      : isPunch
        ? clampInterp(frame, [sPunch.startFrame, sPunch.startFrame + 32], [1, 0], Easing.in(Easing.cubic))
        : 0;
  const micRelicProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 24, timeline.totalFrames - 40], [0, 1])
    : 0;
  const isTwistSign = frame >= sPunch.startFrame + 42;

  const irfanHookZ = clampInterp(frame, [hookMid, sWarn.startFrame], [0.22, -0.32]);
  const irfanWalkZ = clampInterp(frame, [sInsp.startFrame, inspectMid], [-0.02, -0.56]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroLog ? 0.04 : 0.08]} />
      <CameraRigEp55 frame={frame} />

      <Ep55Diorama
        frame={frame}
        stageMode={stageMode}
        isTwistTower={isTwistTower}
        doorOpenProgress={doorOpenProgress}
        micRelicProgress={micRelicProgress}
        isTwistSign={isTwistSign}
        hideOverheadSign={isAmpMacro}
      />

      {isHookWalk && (
        <SeamlessCharacter
          role="irfan"
          frame={frame}
          position={[0.54, 0, irfanHookZ]}
          rotationY={Math.PI - 0.54}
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
            role="irfan"
            frame={frame}
            position={[-0.36, 0, 0.06]}
            rotationY={0.62}
            expression="tense"
          />
          <SeamlessCharacter
            role="ningrum"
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
          role="irfan"
          frame={frame}
          position={[0.20, 0, irfanWalkZ]}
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
          role="irfan"
          frame={frame}
          position={[0.02, 0, -0.45]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          holdingProp="sealedEnvelope"
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          sweatProgress={clampInterp(frame, [revMid, sAnn.startFrame], [0, 1])}
        />
      )}

      {isAnnouncer && (
        <>
          <SeamlessCharacter role="irfan" frame={frame} position={[0.84, 0, -0.18]} rotationY={2.54} expression="shocked" headYaw={-0.12} />
          <SeamlessCharacter role="manto" frame={frame} position={[0.36, 0, -1.72]} rotationY={0.04} expression="smirk" headPitch={0.04} />
          <pointLight position={[0.36, 1.88, -1.48]} color="#b8d4ff" intensity={1.7} distance={3.4} decay={1.2} />
        </>
      )}

      {isPunch && (
        <SeamlessCharacter
          role="irfan"
          frame={frame}
          position={[0.62, 0, -0.42]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 10, sPunch.startFrame + 66], [0.44, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 68, sPunch.startFrame + 132], [0.0, -0.18])}
          sweatProgress={1}
        />
      )}

      {isAmpMacro && <pointLight position={[-0.22, 1.32, -0.45]} color="#dbeafe" intensity={1.15} distance={2.8} decay={1.2} />}
      {isTwistSign && !isMacroLog && !isHookWide && (
        <pointLight position={[-0.02, 2.38, -1.30]} color="#dc2626" intensity={1.3} distance={3.6} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp55: React.FC = () => {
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
      <Ep55World />
    </ThreeCanvas>
  );
};
