import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep51Diorama, Ep51StageMode } from "./Ep51Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep51_timeline.json";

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

function computeEp51Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.neighbor_warn;
  const sInsp = SCENE_MAP.meter_inspect;
  const sRev = SCENE_MAP.token_reveal;
  const sDoor = SCENE_MAP.door_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.50);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.18, 0.04]) + swayX, 1.48 + swayY, interpolate(p, [0, 1], [2.62, 1.98])],
      look: [-0.04, 1.48, -1.65],
      fov: 55,
    };
  }
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [hookMid, sWarn.startFrame], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.54, 0.36]) + swayX, 1.46 + swayY, interpolate(p, [0, 1], [2.34, 1.98])],
      look: [-0.04, 1.24, -0.88],
      fov: 55,
    };
  }
  if (frame < sInsp.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sInsp.startFrame], [0, 1]);
    return {
      pos: [swayX * 0.7, 1.44 + swayY * 0.7, interpolate(p, [0, 1], [2.48, 2.22])],
      look: [0.0, 1.26, -0.15],
      fov: 54,
    };
  }
  if (frame < inspectMid) {
    const p = clampInterp(frame, [sInsp.startFrame, inspectMid], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.34, 0.22]) + swayX, 1.44 + swayY, interpolate(p, [0, 1], [1.26, 0.76])],
      look: [-0.26, 1.12, -1.04],
      fov: 52,
    };
  }
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [inspectMid, sRev.startFrame], [0, 1]);
    return {
      pos: [-0.20 + swayX * 0.3, 1.24 + swayY * 0.3, interpolate(p, [0, 1], [0.36, 0.14])],
      look: [-0.36, 1.12, -1.04],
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
  if (frame < sDoor.startFrame) {
    const p = clampInterp(frame, [revMid, sDoor.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.72) * 0.008;
    return {
      pos: [interpolate(p, [0, 1], [0.06, 0.0]) + shake, 1.42 + swayY * 0.5, interpolate(p, [0, 1], [1.22, 0.94])],
      look: [0.0, 1.32, -0.45],
      fov: 52,
    };
  }
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sDoor.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [interpolate(p, [0, 1], [0.34, 0.38]) + swayX * 0.4, 1.48 + swayY * 0.4, interpolate(p, [0, 1], [2.12, 1.92])],
      look: [0.22, 1.36, -1.68],
      fov: 53,
    };
  }

  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [interpolate(p, [0, 1], [0.12, -0.02]) + swayX * 0.3, interpolate(p, [0, 1], [1.46, 1.54]) + swayY * 0.3, interpolate(p, [0, 1], [1.84, 1.38])],
    look: [-0.04, interpolate(p, [0, 1], [1.34, 1.62]), -1.72],
    fov: 55,
  };
}

const CameraRigEp51: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp51Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep51World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.neighbor_warn;
  const sInsp = SCENE_MAP.meter_inspect;
  const sRev = SCENE_MAP.token_reveal;
  const sDoor = SCENE_MAP.door_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.50);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookWide = frame < hookMid;
  const isHookWalk = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sInsp.startFrame;
  const isWalk = frame >= sInsp.startFrame && frame < inspectMid;
  const isMeterMacro = frame >= inspectMid && frame < sRev.startFrame;
  const isMacroReceipt = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sDoor.startFrame;
  const isDoorVoice = frame >= sDoor.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep51StageMode = isMacroReceipt ? "macro_receipt" : "veranda";
  const coverOpenProgress =
    frame < inspectMid - 12
      ? 0
      : clampInterp(frame, [inspectMid - 12, inspectMid + 14], [0, 1], Easing.out(Easing.cubic));
  const isTwistMeter = frame >= inspectMid + 34;
  const doorOpenProgress = isDoorVoice
    ? clampInterp(frame, [sDoor.startFrame, sDoor.startFrame + 38], [0, 1], Easing.out(Easing.cubic))
    : 0;
  const fuseVanishProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 28, timeline.totalFrames - 40], [0, 1])
    : 0;
  const isTwistSign = frame >= sPunch.startFrame + 56;

  const galihHookZ = clampInterp(frame, [hookMid, sWarn.startFrame], [0.20, -0.35]);
  const galihWalkZ = clampInterp(frame, [sInsp.startFrame, inspectMid], [-0.02, -0.58]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroReceipt ? 0.04 : 0.08]} />
      <CameraRigEp51 frame={frame} />

      <Ep51Diorama
        frame={frame}
        stageMode={stageMode}
        isTwistMeter={isTwistMeter}
        coverOpenProgress={coverOpenProgress}
        doorOpenProgress={doorOpenProgress}
        fuseVanishProgress={fuseVanishProgress}
        isTwistSign={isTwistSign}
      />

      {isHookWalk && (
        <SeamlessCharacter
          role="galih"
          frame={frame}
          position={[0.28, 0, galihHookZ]}
          rotationY={Math.PI - 0.34}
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
            role="wulan"
            frame={frame}
            position={[-0.36, 0, 0.06]}
            rotationY={0.62}
            expression="tense"
            rightArm={{ shoulderX: -0.68, elbowX: -0.52 }}
          />
          <SeamlessCharacter
            role="galih"
            frame={frame}
            position={[0.34, 0, 0.10]}
            rotationY={-0.68}
            expression="suspicious"
          />
        </>
      )}

      {isWalk && (
        <SeamlessCharacter
          role="galih"
          frame={frame}
          position={[0.20, 0, galihWalkZ]}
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
          role="galih"
          frame={frame}
          position={[0.02, 0, -0.45]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          holdingProp="sealedEnvelope"
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          sweatProgress={clampInterp(frame, [revMid, sDoor.startFrame], [0, 1])}
        />
      )}

      {isDoorVoice && (
        <>
          <SeamlessCharacter role="galih" frame={frame} position={[0.84, 0, -0.18]} rotationY={2.54} expression="shocked" headYaw={-0.12} />
          <SeamlessCharacter role="darmo" frame={frame} position={[0.42, 0, -1.68]} rotationY={0.04} expression="smirk" headPitch={0.04} />
          <pointLight position={[0.42, 1.88, -1.42]} color="#fef3c7" intensity={1.6} distance={3.2} decay={1.2} />
        </>
      )}

      {isPunch && (
        <SeamlessCharacter
          role="galih"
          frame={frame}
          position={[0.56, 0, -0.46]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 10, sPunch.startFrame + 66], [0.44, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 68, sPunch.startFrame + 132], [0.0, -0.18])}
          sweatProgress={1}
        />
      )}

      {isMeterMacro && <pointLight position={[-0.36, 1.48, -0.34]} color="#fde68a" intensity={1.1} distance={2.8} decay={1.2} />}
      {isTwistSign && !isMacroReceipt && !isHookWide && (
        <pointLight position={[-0.04, 2.28, -1.42]} color="#dc2626" intensity={1.25} distance={3.4} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp51: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.18, 1.48, 2.62], fov: 55, near: 0.08, far: 30 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.24 }}
    >
      <Ep51World />
    </ThreeCanvas>
  );
};
