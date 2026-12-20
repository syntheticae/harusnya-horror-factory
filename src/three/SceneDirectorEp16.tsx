import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep16Diorama, Ep16StageMode } from "./Ep16Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep16_timeline.json";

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

function computeEp16Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sBroker = SCENE_MAP.broker_pitch;
  const sInsp = SCENE_MAP.marker_inspect;
  const sRev = SCENE_MAP.deed_reveal;
  const sElder = SCENE_MAP.elder_warning;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const inspMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Low push-in onto "DIJUAL MURAH • RP 40 JUTA" signboard & misty plot
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.10]) + swayX,
        interpolate(p, [0, 1], [1.14, 1.08]) + swayY,
        interpolate(p, [0, 1], [1.62, 1.12]),
      ],
      look: [-0.56, 1.06, -0.68],
      fov: 50,
    };
  }

  // SCENE 1B: Female investor Sari walking into foggy land plot with flashlight
  if (frame < sBroker.startFrame) {
    const p = clampInterp(frame, [hookMid, sBroker.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.24, 0.14]) + swayX,
        1.38 + swayY,
        interpolate(p, [0, 1], [2.42, 2.02]),
      ],
      look: [0.06, 1.24, 0.35],
      fov: 52,
    };
  }

  // SCENE 2: Two-shot shady land broker pitching beside Sari
  if (frame < sInsp.startFrame) {
    const p = clampInterp(frame, [sBroker.startFrame, sInsp.startFrame], [0, 1]);
    return {
      pos: [
        swayX * 0.7,
        1.44 + swayY * 0.7,
        interpolate(p, [0, 1], [2.44, 2.18]),
      ],
      look: [0.0, 1.30, 0.18],
      fov: 52,
    };
  }

  // SCENE 3A: Sari stepping forward shining flashlight toward the concrete boundary markers
  if (frame < inspMid) {
    const p = clampInterp(frame, [sInsp.startFrame, inspMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.28, 0.22]) + swayX,
        1.44 + swayY,
        interpolate(p, [0, 1], [1.74, 1.24]),
      ],
      look: [0.06, 0.92, -1.12],
      fov: 50,
    };
  }

  // SCENE 3B: Low push-in revealing the concrete stakes are actually old arched gravestones
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [inspMid, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.34, 0.24]) + swayX * 0.5,
        interpolate(p, [0, 1], [0.92, 0.78]) + swayY * 0.5,
        interpolate(p, [0, 1], [0.16, -0.18]),
      ],
      look: [0.14, 0.52, -1.18],
      fov: 48,
    };
  }

  // SCENE 4A: Macro Plot History Deed ("RIWAYAT KAVLING #07") cleanly below top finance card
  if (frame < revMid) {
    const p = clampInterp(frame, [sRev.startFrame, revMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.06, 0.0]) + swayX * 0.4,
        1.12 + swayY * 0.4,
        interpolate(p, [0, 1], [1.34, 1.20]),
      ],
      look: [0.0, 1.05, 0.0],
      fov: 52,
    };
  }

  // SCENE 4B: Tight shocked reaction shot on Sari clutching history deed
  if (frame < sElder.startFrame) {
    const p = clampInterp(frame, [revMid, sElder.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.74) * 0.008;
    return {
      pos: [
        interpolate(p, [0, 1], [0.05, -0.02]) + shake,
        1.46 + swayY * 0.5,
        interpolate(p, [0, 1], [0.98, 0.74]),
      ],
      look: [0.02, 1.38, -0.45],
      fov: 48,
    };
  }

  // SCENE 5: Eerie OTS (>= 1.85m behind Sari right-foreground -> elder watchman Hendra clear of signboard)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sElder.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.28, 0.32]) + swayX * 0.4,
        1.50 + swayY * 0.4,
        interpolate(p, [0, 1], [2.42, 2.20]),
      ],
      look: [0.04, 1.32, -1.65],
      fov: 52,
    };
  }

  // SCENE 6: Unbroken Continuous Punchline — camera glides down onto gravestone carving "SARI / PEMILIK #07 / HARI KE-1"
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.34, 0.20]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.28, 0.80]) + swayY * 0.3,
      interpolate(p, [0, 1], [0.62, -0.22]),
    ],
    look: [
      0.14,
      interpolate(p, [0, 1], [0.68, 0.48]),
      -1.18,
    ],
    fov: 50,
  };
}

const CameraRigEp16: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp16Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep16World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;

  const sHook = SCENE_MAP.hook;
  const sBroker = SCENE_MAP.broker_pitch;
  const sInsp = SCENE_MAP.marker_inspect;
  const sRev = SCENE_MAP.deed_reveal;
  const sElder = SCENE_MAP.elder_warning;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const inspMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookSign = frame < hookMid;
  const isHookWalk = frame >= hookMid && frame < sBroker.startFrame;
  const isBroker = frame >= sBroker.startFrame && frame < sInsp.startFrame;
  const isInspWalk = frame >= sInsp.startFrame && frame < inspMid;
  const isInspStone = frame >= inspMid && frame < sRev.startFrame;
  const isMacroDeed = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sElder.startFrame;
  const isElder = frame >= sElder.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep16StageMode = isMacroDeed ? "macro_deed" : "plot";
  const showSariName = isPunch && frame >= sPunch.startFrame + 82;

  const blackoutFrame = timeline.totalFrames - 28;
  const moonIntensity = frame >= blackoutFrame ? 0 : 1.65;

  const sariHookZ = clampInterp(frame, [hookMid, sBroker.startFrame], [0.85, 0.32]);
  const sariInspZ = clampInterp(frame, [sInsp.startFrame, inspMid], [0.25, -0.40]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroDeed ? 0.04 : palette.fogDensity]} />
      <CameraRigEp16 frame={frame} />

      <Ep16Diorama
        frame={frame}
        stageMode={stageMode}
        showSariName={showSariName}
        moonIntensity={moonIntensity}
      />

      {/* Scene 1B: Female buyer Sari walking into misty plot */}
      {isHookWalk && (
        <SeamlessCharacter
          role="sari"
          frame={frame}
          position={[0.10, 0, sariHookZ]}
          rotationY={Math.PI - 0.12}
          expression="tense"
          walkPhase={frame * 0.16}
          rightArm={{ shoulderX: -0.92, elbowX: -0.45 }}
          holdingProp="flashlight"
        />
      )}

      {/* Scene 2: Two-shot shady Broker pitching kavling to Sari */}
      {isBroker && (
        <>
          <SeamlessCharacter
            role="broker"
            frame={frame}
            position={[-0.36, 0, 0.12]}
            rotationY={0.65}
            expression="smirk"
            rightArm={{ shoulderX: -0.82, elbowX: -0.35 }}
          />
          <SeamlessCharacter
            role="sari"
            frame={frame}
            position={[0.34, 0, 0.28]}
            rotationY={-0.65}
            expression="suspicious"
          />
        </>
      )}

      {/* Scene 3A: Sari walking forward shining flashlight onto stone stakes */}
      {isInspWalk && (
        <SeamlessCharacter
          role="sari"
          frame={frame}
          position={[-0.14, 0, sariInspZ]}
          rotationY={Math.PI + 0.14}
          expression="tense"
          walkPhase={frame * 0.17}
          rightArm={{ shoulderX: -1.04, elbowX: -0.32 }}
          holdingProp="flashlight"
        />
      )}

      {/* Scene 3B: Sari standing beside hero stone revealing it is an old gravestone */}
      {isInspStone && (
        <>
          <SeamlessCharacter
            role="sari"
            frame={frame}
            position={[-0.42, 0, -0.82]}
            rotationY={0.96}
            expression="shocked"
            headPitch={0.22}
            rightArm={{ shoulderX: -1.06, elbowX: -0.28 }}
            holdingProp="flashlight"
          />
          <pointLight
            position={[0.04, 0.92, -0.58]}
            color="#bae6fd"
            intensity={1.35}
            distance={2.8}
            decay={1.2}
          />
        </>
      )}

      {/* Scene 4B: Tight shocked close-up on Sari clutching history deed */}
      {isShock && (
        <SeamlessCharacter
          role="sari"
          frame={frame}
          position={[0.02, 0, -0.45]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          holdingProp="sealedEnvelope"
          sweatProgress={clampInterp(frame, [revMid, sElder.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: Eerie OTS (>= 1.85m behind Sari -> elder watchman Hendra clear of signboard) */}
      {isElder && (
        <>
          <SeamlessCharacter
            role="sari"
            frame={frame}
            position={[0.52, 0, 0.35]}
            rotationY={2.56}
            expression="shocked"
            headYaw={-0.14}
          />
          <SeamlessCharacter
            role="hendra"
            frame={frame}
            position={[0.04, 0, -1.65]}
            rotationY={0.12}
            expression="tense"
            headPitch={0.04}
            rightArm={{ shoulderX: -0.88, elbowX: -0.38 }}
            holdingProp="flashlight"
          />
        </>
      )}

      {/* Scene 6: Unbroken Continuous Punchline — Sari frozen beside gravestone carving SARI / HARI KE-1 */}
      {isPunch && (
        <SeamlessCharacter
          role="sari"
          frame={frame}
          position={[-0.44, 0, -0.62]}
          rotationY={0.78}
          expression="shocked"
          headPitch={0.22}
          rightArm={{ shoulderX: -0.92, elbowX: -0.22 }}
          holdingProp="flashlight"
          sweatProgress={1}
        />
      )}

      {/* Subtle cool moon fill on foreground faces during hook sign-only beats skipped */}
      {isHookSign && (
        <pointLight position={[0.1, 1.45, 0.65]} color="#93c5fd" intensity={0.9} distance={3.2} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp16: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.22, 1.14, 1.62], fov: 50, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep16World />
    </ThreeCanvas>
  );
};
