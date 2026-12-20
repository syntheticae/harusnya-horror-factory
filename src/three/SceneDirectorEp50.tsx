import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep50Diorama, Ep50StageMode } from "./Ep50Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep50_timeline.json";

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

function computeEp50Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.crossing_warn;
  const sInsp = SCENE_MAP.parcel_inspect;
  const sRev = SCENE_MAP.waybill_reveal;
  const sRec = SCENE_MAP.recipient_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.50);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.18, 0.04]) + swayX, 1.46 + swayY, interpolate(p, [0, 1], [2.62, 1.98])],
      look: [-0.06, 1.54, -1.65],
      fov: 55,
    };
  }
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [hookMid, sWarn.startFrame], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.28, 0.18]) + swayX, 1.42 + swayY, interpolate(p, [0, 1], [1.46, 1.18])],
      look: [0.06, 1.24, -0.35],
      fov: 52,
    };
  }
  if (frame < sInsp.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sInsp.startFrame], [0, 1]);
    return {
      pos: [swayX * 0.7, 1.44 + swayY * 0.7, interpolate(p, [0, 1], [2.14, 1.90])],
      look: [0.0, 1.28, -0.05],
      fov: 54,
    };
  }
  if (frame < inspectMid) {
    const p = clampInterp(frame, [sInsp.startFrame, inspectMid], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.34, 0.22]) + swayX, 1.42 + swayY, interpolate(p, [0, 1], [1.14, 0.62])],
      look: [-0.14, 1.06, -1.04],
      fov: 52,
    };
  }
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [inspectMid, sRev.startFrame], [0, 1]);
    return {
      pos: [0.06 + swayX * 0.3, 1.44 + swayY * 0.3, interpolate(p, [0, 1], [0.46, 0.24])],
      look: [-0.08, 0.94, -1.04],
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
  if (frame < sRec.startFrame) {
    const p = clampInterp(frame, [revMid, sRec.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.72) * 0.008;
    return {
      pos: [interpolate(p, [0, 1], [0.04, -0.02]) + shake, 1.42 + swayY * 0.5, interpolate(p, [0, 1], [0.84, 0.60])],
      look: [0.02, 1.34, -0.45],
      fov: 48,
    };
  }
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sRec.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.32, 0.36]) + swayX * 0.4, 1.48 + swayY * 0.4, interpolate(p, [0, 1], [2.08, 1.88])],
      look: [0.34, 1.38, -1.78],
      fov: 52,
    };
  }

  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [interpolate(p, [0, 1], [0.08, -0.04]) + swayX * 0.3, interpolate(p, [0, 1], [1.46, 1.54]) + swayY * 0.3, interpolate(p, [0, 1], [1.72, 1.28])],
    look: [-0.06, interpolate(p, [0, 1], [1.36, 1.66]), -1.74],
    fov: 55,
  };
}

const CameraRigEp50: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp50Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep50World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.crossing_warn;
  const sInsp = SCENE_MAP.parcel_inspect;
  const sRev = SCENE_MAP.waybill_reveal;
  const sRec = SCENE_MAP.recipient_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.50);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookWide = frame < hookMid;
  const isHookWalk = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sInsp.startFrame;
  const isWalk = frame >= sInsp.startFrame && frame < inspectMid;
  const isParcelMacro = frame >= inspectMid && frame < sRev.startFrame;
  const isMacroWaybill = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sRec.startFrame;
  const isRecipient = frame >= sRec.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep50StageMode = isMacroWaybill ? "macro_waybill" : "crossing";
  const boxOpenProgress =
    frame < inspectMid
      ? 0
      : clampInterp(frame, [inspectMid, inspectMid + 42], [0, 1], Easing.out(Easing.cubic));
  const isTwistCrossing = frame >= inspectMid + 38;
  const parcelVanishProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 32, timeline.totalFrames - 40], [0, 1])
    : 0;
  const isTwistSign = frame >= sPunch.startFrame + 60;

  const fajarHookZ = clampInterp(frame, [hookMid, sWarn.startFrame], [0.24, -0.20]);
  const fajarWalkZ = clampInterp(frame, [sInsp.startFrame, inspectMid], [-0.02, -0.60]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroWaybill ? 0.04 : 0.085]} />
      <CameraRigEp50 frame={frame} />

      <Ep50Diorama
        frame={frame}
        stageMode={stageMode}
        isTwistCrossing={isTwistCrossing}
        boxOpenProgress={boxOpenProgress}
        parcelVanishProgress={parcelVanishProgress}
        isTwistSign={isTwistSign}
      />

      {isHookWalk && (
        <SeamlessCharacter
          role="fajar"
          frame={frame}
          position={[0.16, 0, fajarHookZ]}
          rotationY={Math.PI - 0.18}
          expression="tense"
          walkPhase={frame * 0.16}
          holdingProp="phone"
          phoneVariant="dueNow"
          rightArm={{ shoulderX: -0.92, elbowX: -0.80 }}
        />
      )}

      {isWarn && (
        <>
          <SeamlessCharacter
            role="maya"
            frame={frame}
            position={[-0.36, 0, 0.06]}
            rotationY={0.62}
            expression="tense"
            rightArm={{ shoulderX: -0.68, elbowX: -0.52 }}
          />
          <SeamlessCharacter
            role="fajar"
            frame={frame}
            position={[0.34, 0, 0.10]}
            rotationY={-0.68}
            expression="suspicious"
          />
        </>
      )}

      {isWalk && (
        <SeamlessCharacter
          role="fajar"
          frame={frame}
          position={[0.20, 0, fajarWalkZ]}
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
          role="fajar"
          frame={frame}
          position={[0.02, 0, -0.45]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          holdingProp="sealedEnvelope"
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          sweatProgress={clampInterp(frame, [revMid, sRec.startFrame], [0, 1])}
        />
      )}

      {isRecipient && (
        <>
          <SeamlessCharacter role="fajar" frame={frame} position={[0.76, 0, -0.22]} rotationY={2.54} expression="shocked" headYaw={-0.12} />
          <SeamlessCharacter role="harun" frame={frame} position={[0.34, 0, -1.78]} rotationY={0.04} expression="smirk" headPitch={0.04} />
          <pointLight position={[0.34, 1.88, -1.52]} color="#dbeafe" intensity={1.6} distance={3.2} decay={1.2} />
        </>
      )}

      {isPunch && (
        <SeamlessCharacter
          role="fajar"
          frame={frame}
          position={[0.56, 0, -0.46]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 10, sPunch.startFrame + 66], [0.44, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 68, sPunch.startFrame + 132], [0.0, -0.18])}
          sweatProgress={1}
        />
      )}

      {isParcelMacro && <pointLight position={[-0.08, 1.56, -0.36]} color="#bae6fd" intensity={1.05} distance={2.6} decay={1.2} />}
      {isTwistSign && !isMacroWaybill && !isHookWide && (
        <pointLight position={[-0.06, 2.22, -1.76]} color="#ef4444" intensity={1.25} distance={3.4} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp50: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.18, 1.46, 2.62], fov: 55, near: 0.08, far: 30 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.24 }}
    >
      <Ep50World />
    </ThreeCanvas>
  );
};
