import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep18Diorama, Ep18StageMode } from "./Ep18Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep18_timeline.json";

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

function computeEp18Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.prev_guard_warn;
  const sDock = SCENE_MAP.dock_inspect;
  const sRev = SCENE_MAP.manifest_reveal;
  const sBoss = SCENE_MAP.boss_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const inspMid = sDock.startFrame + Math.round(sDock.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Flickering teal loading dock push-in onto "GAJI RP 25 JT/MINGGU" board & manifest cart
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.24, 0.06]) + swayX,
        interpolate(p, [0, 1], [1.46, 1.54]) + swayY,
        interpolate(p, [0, 1], [1.96, 1.44]),
      ],
      look: [-0.02, 1.62, -1.85],
      fov: 52,
    };
  }

  // SCENE 1B: Female night guard Nadia inspecting container aisle with flashlight
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [hookMid, sWarn.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.22, 0.14]) + swayX,
        1.40 + swayY,
        interpolate(p, [0, 1], [2.25, 1.88]),
      ],
      look: [0.04, 1.24, 0.25],
      fov: 52,
    };
  }

  // SCENE 2: Two-shot outgoing panicked guard Bagas warning Nadia
  if (frame < sDock.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sDock.startFrame], [0, 1]);
    return {
      pos: [
        swayX * 0.7,
        1.44 + swayY * 0.7,
        interpolate(p, [0, 1], [2.38, 2.12]),
      ],
      look: [0.0, 1.30, 0.24],
      fov: 52,
    };
  }

  // SCENE 3A: Nadia stepping deeper along shipping containers at 02:00 AM
  if (frame < inspMid) {
    const p = clampInterp(frame, [sDock.startFrame, inspMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.30, 0.22]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.78, 1.28]),
      ],
      look: [-0.14, 0.98, -0.58],
      fov: 50,
    };
  }

  // SCENE 3B: Elevated 3/4 push-in onto steel manifest case popping open to reveal wax-sealed manifest
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [inspMid, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.32, 0.22]) + swayX * 0.5,
        interpolate(p, [0, 1], [1.32, 1.18]) + swayY * 0.5,
        interpolate(p, [0, 1], [0.78, 0.42]),
      ],
      look: [-0.34, 0.62, -0.58],
      fov: 50,
    };
  }

  // SCENE 4A: Macro Insurance Manifest Deed ("POLIS JIWA RP 3,5 M") below top economic breakdown card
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

  // SCENE 4B: Tight shocked reaction shot on Nadia holding manifest
  if (frame < sBoss.startFrame) {
    const p = clampInterp(frame, [revMid, sBoss.startFrame], [0, 1]);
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

  // SCENE 5: Eerie OTS (>= 1.85m behind Nadia right-foreground -> cold supervisor Boss)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sBoss.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.24, 0.28]) + swayX * 0.4,
        1.50 + swayY * 0.4,
        interpolate(p, [0, 1], [2.40, 2.18]),
      ],
      look: [-0.10, 1.32, -1.58],
      fov: 52,
    };
  }

  // SCENE 6: Unbroken Continuous Punchline — Nadia turns toward closing barrier gate & crimson board "KLAIM RP 3,5 M CAIR"
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.02, -0.04]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.46, 1.52]) + swayY * 0.3,
      interpolate(p, [0, 1], [1.96, 1.52]),
    ],
    look: [
      0.0,
      interpolate(p, [0, 1], [1.54, 1.80]),
      -1.92,
    ],
    fov: 52,
  };
}

const CameraRigEp18: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp18Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep18World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.prev_guard_warn;
  const sDock = SCENE_MAP.dock_inspect;
  const sRev = SCENE_MAP.manifest_reveal;
  const sBoss = SCENE_MAP.boss_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const inspMid = sDock.startFrame + Math.round(sDock.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookDock = frame < hookMid;
  const isHookWalk = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sDock.startFrame;
  const isWalk = frame >= sDock.startFrame && frame < inspMid;
  const isBoxOpen = frame >= inspMid && frame < sRev.startFrame;
  const isMacroDeed = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sBoss.startFrame;
  const isBoss = frame >= sBoss.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep18StageMode = isMacroDeed ? "macro_deed" : "dock";

  let boxOpenProgress = 0;
  if (isBoxOpen) {
    boxOpenProgress = clampInterp(frame, [inspMid + 8, sRev.startFrame - 8], [0, 0.9]);
  } else if (frame >= sRev.startFrame) {
    boxOpenProgress = 0.9;
  }

  const gateCloseProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 40, timeline.totalFrames - 36], [0, 1])
    : 0;

  const isTwistBoard = frame >= sPunch.startFrame + 75;
  const blackoutFrame = timeline.totalFrames - 28;
  const flickerWave = Math.sin(frame * 0.95) * Math.cos(frame * 0.41);
  const neonFlickerIntensity =
    frame >= blackoutFrame ? 0 : flickerWave < -0.78 ? 0.65 : 2.4;

  const nadiaHookZ = clampInterp(frame, [hookMid, sWarn.startFrame], [0.85, 0.25]);
  const nadiaDockZ = clampInterp(frame, [sDock.startFrame, inspMid], [0.65, -0.05]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroDeed ? 0.04 : palette.fogDensity]} />
      <CameraRigEp18 frame={frame} />

      <Ep18Diorama
        frame={frame}
        stageMode={stageMode}
        boxOpenProgress={boxOpenProgress}
        gateCloseProgress={gateCloseProgress}
        isTwistBoard={isTwistBoard}
        neonFlickerIntensity={neonFlickerIntensity}
      />

      {/* Scene 1B: Nadia stepping into dock aisle holding flashlight */}
      {isHookWalk && (
        <SeamlessCharacter
          role="nadia"
          frame={frame}
          position={[0.08, 0, nadiaHookZ]}
          rotationY={Math.PI - 0.14}
          expression="tense"
          walkPhase={frame * 0.16}
          rightArm={{ shoulderX: -0.92, elbowX: -0.45 }}
          holdingProp="flashlight"
        />
      )}

      {/* Scene 2: Two-shot outgoing panicked guard Bagas warning Nadia */}
      {isWarn && (
        <>
          <SeamlessCharacter
            role="bagas"
            frame={frame}
            position={[-0.36, 0, 0.22]}
            rotationY={0.64}
            expression="tense"
            rightArm={{ shoulderX: -0.72, elbowX: -0.48 }}
          />
          <SeamlessCharacter
            role="nadia"
            frame={frame}
            position={[0.34, 0, 0.28]}
            rotationY={-0.68}
            expression="suspicious"
          />
        </>
      )}

      {/* Scene 3A: Nadia walking forward toward manifest cart at 02:00 AM */}
      {isWalk && (
        <SeamlessCharacter
          role="nadia"
          frame={frame}
          position={[0.16, 0, nadiaDockZ]}
          rotationY={Math.PI - 0.14}
          expression="tense"
          walkPhase={frame * 0.17}
          rightArm={{ shoulderX: -0.96, elbowX: -0.35 }}
          holdingProp="flashlight"
        />
      )}

      {/* Scene 3B: Nadia beside rolling cart as manifest lid pops open */}
      {isBoxOpen && (
        <SeamlessCharacter
          role="nadia"
          frame={frame}
          position={[0.38, 0, -0.82]}
          rotationY={-1.32}
          expression="shocked"
          headPitch={0.2}
          rightArm={{ shoulderX: -0.92, elbowX: -0.32 }}
          holdingProp="flashlight"
        />
      )}

      {/* Scene 4B: Tight shocked reaction shot on Nadia clutching insurance manifest */}
      {isShock && (
        <SeamlessCharacter
          role="nadia"
          frame={frame}
          position={[0.02, 0, -0.45]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          holdingProp="sealedEnvelope"
          sweatProgress={clampInterp(frame, [revMid, sBoss.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: OTS (>= 1.85m behind Nadia -> Dock supervisor Boss) */}
      {isBoss && (
        <>
          <SeamlessCharacter
            role="nadia"
            frame={frame}
            position={[0.46, 0, 0.35]}
            rotationY={2.66}
            expression="shocked"
            headYaw={-0.14}
          />
          <SeamlessCharacter
            role="boss"
            frame={frame}
            position={[-0.10, 0, -1.58]}
            rotationY={0.14}
            expression="smirk"
            headPitch={0.04}
          />
        </>
      )}

      {/* Scene 6: Unbroken Continuous Punchline — Supervisor gone, barrier closes & crimson board shows KLAIM RP 3,5 M CAIR */}
      {isPunch && (
        <SeamlessCharacter
          role="nadia"
          frame={frame}
          position={[0.40, 0, -0.78]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 10, sPunch.startFrame + 66], [0.42, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 68, sPunch.startFrame + 138], [0.0, -0.22])}
          rightArm={{ shoulderX: -0.66, elbowX: -0.56 }}
          holdingProp="sealedEnvelope"
          sweatProgress={1}
        />
      )}

      {isTwistBoard && !isMacroDeed && !isHookDock && (
        <pointLight position={[0, 2.48, -1.42]} color="#ef4444" intensity={1.2} distance={3.6} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp18: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.24, 1.46, 1.96], fov: 52, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep18World />
    </ThreeCanvas>
  );
};
