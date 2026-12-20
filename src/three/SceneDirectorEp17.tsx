import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep17Diorama, Ep17StageMode } from "./Ep17Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep17_timeline.json";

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

function computeEp17Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.passerby_warn;
  const sWatch = SCENE_MAP.watch_pawn;
  const sRev = SCENE_MAP.deed_reveal;
  const sKeep = SCENE_MAP.keeper_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const watchMid = sWatch.startFrame + Math.round(sWatch.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Rainy street push-in toward glowing "GADAI 24 JAM • BUNGA 0%" booth & sill (cleanly below hook pill)
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.22, 0.04]) + swayX,
        1.48 + swayY,
        interpolate(p, [0, 1], [2.45, 1.85]),
      ],
      look: [-0.02, 1.80, -1.42],
      fov: 56,
    };
  }

  // SCENE 1B: Raka standing under rain beside pawn counter glancing up at sign
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [hookMid, sWarn.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.24, 0.16]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.48, 1.18]),
      ],
      look: [0.06, 1.24, -0.45],
      fov: 52,
    };
  }

  // SCENE 2: Two-shot female passerby Tara warning Raka on wet sidewalk
  if (frame < sWatch.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sWatch.startFrame], [0, 1]);
    return {
      pos: [
        swayX * 0.7,
        1.44 + swayY * 0.7,
        interpolate(p, [0, 1], [1.88, 1.62]),
      ],
      look: [0.0, 1.30, -0.15],
      fov: 52,
    };
  }

  // SCENE 3A: Raka stepping forward toward pawn counter sill with watch
  if (frame < watchMid) {
    const p = clampInterp(frame, [sWatch.startFrame, watchMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.32, 0.20]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.05, 0.56]),
      ],
      look: [-0.04, 1.18, -1.25],
      fov: 50,
    };
  }

  // SCENE 3B: Macro push-in onto HeroPocketWatchProp on sill as hands spin BACKWARD rapidly
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [watchMid, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.04, -0.04]) + swayX * 0.4,
        interpolate(p, [0, 1], [1.42, 1.32]) + swayY * 0.4,
        interpolate(p, [0, 1], [-0.42, -0.78]),
      ],
      look: [-0.08, 1.18, -1.32],
      fov: 46,
    };
  }

  // SCENE 4A: Macro Pawn Contract ("1 HARI = 1 TAHUN USIA") below top finance breakdown card
  if (frame < revMid) {
    const p = clampInterp(frame, [sRev.startFrame, revMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, 0.0]) + swayX * 0.4,
        1.12 + swayY * 0.4,
        interpolate(p, [0, 1], [1.34, 1.20]),
      ],
      look: [0.0, 1.05, 0.0],
      fov: 52,
    };
  }

  // SCENE 4B: Tight shocked close-up on Raka holding pawn receipt
  if (frame < sKeep.startFrame) {
    const p = clampInterp(frame, [revMid, sKeep.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.72) * 0.008;
    return {
      pos: [
        interpolate(p, [0, 1], [0.05, -0.02]) + shake,
        1.46 + swayY * 0.5,
        interpolate(p, [0, 1], [0.76, 0.52]),
      ],
      look: [0.02, 1.38, -0.68],
      fov: 48,
    };
  }

  // SCENE 5: Eerie OTS (>= 1.85m behind Raka right-foreground -> sinister keeper in open teller window)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sKeep.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.24, 0.28]) + swayX * 0.4,
        1.50 + swayY * 0.4,
        interpolate(p, [0, 1], [1.74, 1.54]),
      ],
      look: [-0.02, 1.44, -1.96],
      fov: 50,
    };
  }

  // SCENE 6: Unbroken Continuous Punchline — Raka turns to empty booth as iron shutter slams & neon reads 11 MENIT!
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.04, -0.06]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.46, 1.54]) + swayY * 0.3,
      interpolate(p, [0, 1], [1.32, 0.88]),
    ],
    look: [
      0.0,
      interpolate(p, [0, 1], [1.60, 1.86]),
      -1.45,
    ],
    fov: 52,
  };
}

const CameraRigEp17: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp17Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep17World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.passerby_warn;
  const sWatch = SCENE_MAP.watch_pawn;
  const sRev = SCENE_MAP.deed_reveal;
  const sKeep = SCENE_MAP.keeper_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const watchMid = sWatch.startFrame + Math.round(sWatch.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookSign = frame < hookMid;
  const isHookBooth = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sWatch.startFrame;
  const isWalk = frame >= sWatch.startFrame && frame < watchMid;
  const isWatchSpin = frame >= watchMid && frame < sRev.startFrame;
  const isMacroDeed = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sKeep.startFrame;
  const isKeeper = frame >= sKeep.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep17StageMode = isMacroDeed ? "macro_deed" : "street";
  const reverseSpinSpeed = isWatchSpin || isKeeper || isPunch ? 0.24 : 0.02;

  const shutterCloseProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 42, timeline.totalFrames - 36], [0.05, 1.0])
    : 0.05;

  const isTwistSign = frame >= sPunch.startFrame + 72;
  const blackoutFrame = timeline.totalFrames - 28;
  const streetLightIntensity = frame >= blackoutFrame ? 0 : 2.6;

  const rakaWalkZ = clampInterp(frame, [sWatch.startFrame, watchMid], [-0.15, -0.78]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroDeed ? 0.04 : palette.fogDensity]} />
      <CameraRigEp17 frame={frame} />

      <Ep17Diorama
        frame={frame}
        stageMode={stageMode}
        reverseSpinSpeed={reverseSpinSpeed}
        shutterCloseProgress={shutterCloseProgress}
        isTwistSign={isTwistSign}
        streetLightIntensity={streetLightIntensity}
      />

      {/* Scene 1B: Raka standing under streetlamp outside pawn counter */}
      {isHookBooth && (
        <SeamlessCharacter
          role="raka"
          frame={frame}
          position={[0.16, 0.08, -0.45]}
          rotationY={Math.PI - 0.22}
          expression="tense"
          headPitch={-0.14}
        />
      )}

      {/* Scene 2: Female witness Tara warning Raka on wet sidewalk */}
      {isWarn && (
        <>
          <SeamlessCharacter
            role="tara"
            frame={frame}
            position={[-0.36, 0.08, -0.22]}
            rotationY={0.62}
            expression="tense"
            rightArm={{ shoulderX: -0.68, elbowX: -0.52 }}
          />
          <SeamlessCharacter
            role="raka"
            frame={frame}
            position={[0.34, 0.08, -0.18]}
            rotationY={-0.68}
            expression="suspicious"
          />
        </>
      )}

      {/* Scene 3A: Raka walking up to pawn window sill */}
      {isWalk && (
        <SeamlessCharacter
          role="raka"
          frame={frame}
          position={[0.18, 0.08, rakaWalkZ]}
          rotationY={Math.PI - 0.14}
          expression="tense"
          walkPhase={frame * 0.18}
        />
      )}

      {/* Scene 4B: Shocked close-up on Raka clutching pawn contract */}
      {isShock && (
        <SeamlessCharacter
          role="raka"
          frame={frame}
          position={[0.02, 0.08, -0.68]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          holdingProp="sealedEnvelope"
          sweatProgress={clampInterp(frame, [revMid, sKeep.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: OTS (>= 1.85m behind Raka -> Booth keeper Scammer framed inside open center window) */}
      {isKeeper && (
        <>
          <SeamlessCharacter
            role="raka"
            frame={frame}
            position={[0.46, 0.08, -0.22]}
            rotationY={2.66}
            expression="shocked"
            headYaw={-0.14}
          />
          <SeamlessCharacter
            role="scammer"
            frame={frame}
            position={[-0.02, 0.08, -1.98]}
            rotationY={0.08}
            expression="smirk"
            headPitch={0.03}
          />
          <pointLight
            position={[0, 1.82, -1.78]}
            color="#fbbf24"
            intensity={1.5}
            distance={2.8}
            decay={1.2}
          />
        </>
      )}

      {/* Scene 6: Unbroken Punchline — Keeper vanished, booth shutter slams & crimson neon reads 11 MENIT */}
      {isPunch && (
        <SeamlessCharacter
          role="raka"
          frame={frame}
          position={[0.40, 0.08, -0.58]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 10, sPunch.startFrame + 66], [0.46, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 68, sPunch.startFrame + 135], [0.0, -0.20])}
          rightArm={{ shoulderX: -0.66, elbowX: -0.56 }}
          holdingProp="sealedEnvelope"
          sweatProgress={1}
        />
      )}

      {isTwistSign && !isMacroDeed && !isHookSign && (
        <pointLight position={[0, 2.34, -0.95]} color="#ef4444" intensity={1.15} distance={3.5} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp17: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.22, 1.46, 1.55], fov: 52, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep17World />
    </ThreeCanvas>
  );
};
