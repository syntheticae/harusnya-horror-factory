import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep21Diorama, Ep21StageMode } from "./Ep21Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep21_timeline.json";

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

function computeEp21Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.rider_warn;
  const sPump = SCENE_MAP.pump_fill;
  const sRev = SCENE_MAP.receipt_reveal;
  const sAtt = SCENE_MAP.attendant_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const pumpMid = sPump.startFrame + Math.round(sPump.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Rainy midnight gas station canopy & fascia push-in cleanly below top hook pill
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.20, 0.04]) + swayX,
        1.48 + swayY,
        interpolate(p, [0, 1], [2.65, 2.02]),
      ],
      look: [-0.04, 1.76, -1.20],
      fov: 56,
    };
  }

  // SCENE 1B: Dimas stepping onto wet forecourt looking at glowing retro dispenser
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [hookMid, sWarn.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.26, 0.18]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.46, 1.18]),
      ],
      look: [0.06, 1.24, -0.45],
      fov: 52,
    };
  }

  // SCENE 2: Two-shot female passerby Tara warning Dimas under amber rain light
  if (frame < sPump.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sPump.startFrame], [0, 1]);
    return {
      pos: [
        swayX * 0.7,
        1.44 + swayY * 0.7,
        interpolate(p, [0, 1], [1.90, 1.64]),
      ],
      look: [0.0, 1.28, -0.10],
      fov: 52,
    };
  }

  // SCENE 3A: Dimas stepping forward toward retro fuel pump island
  if (frame < pumpMid) {
    const p = clampInterp(frame, [sPump.startFrame, pumpMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.34, 0.22]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.08, 0.56]),
      ],
      look: [-0.20, 1.18, -1.24],
      fov: 50,
    };
  }

  // SCENE 3B: Macro push-in onto HeroFuelPumpProp backlit LCD ("14 MEI 2008 • KEBAKARAN") cleanly unclipped
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [pumpMid, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.10, -0.18]) + swayX * 0.35,
        interpolate(p, [0, 1], [1.26, 1.20]) + swayY * 0.35,
        interpolate(p, [0, 1], [-0.16, -0.36]),
      ],
      look: [-0.24, 1.18, -1.06],
      fov: 48,
    };
  }

  // SCENE 4A: Macro Charred Fuel Receipt ("14 MEI 2008 • TIDAK PERNAH KELUAR") below top card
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

  // SCENE 4B: Shocked close-up on Dimas holding charred thermal receipt
  if (frame < sAtt.startFrame) {
    const p = clampInterp(frame, [revMid, sAtt.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.72) * 0.008;
    return {
      pos: [
        interpolate(p, [0, 1], [0.04, -0.02]) + shake,
        1.42 + swayY * 0.5,
        interpolate(p, [0, 1], [0.84, 0.60]),
      ],
      look: [0.02, 1.34, -0.45],
      fov: 48,
    };
  }

  // SCENE 5: Eerie OTS (>= 1.90m behind Dimas far right -> Attendant Stranger cleanly right of pump)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sAtt.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.32, 0.36]) + swayX * 0.4,
        1.48 + swayY * 0.4,
        interpolate(p, [0, 1], [2.04, 1.84]),
      ],
      look: [0.28, 1.38, -1.64],
      fov: 52,
    };
  }

  // SCENE 6: Unbroken Punchline — Dimas turns back as canopy dissolves leaving scorched pump & high KEBAKARAN 2008 board
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.02, -0.06]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.48, 1.54]) + swayY * 0.3,
      interpolate(p, [0, 1], [1.66, 1.26]),
    ],
    look: [
      -0.12,
      interpolate(p, [0, 1], [1.46, 1.68]),
      -1.66,
    ],
    fov: 55,
  };
}

const CameraRigEp21: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp21Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep21World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P2_AMBER_RAIN;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.rider_warn;
  const sPump = SCENE_MAP.pump_fill;
  const sRev = SCENE_MAP.receipt_reveal;
  const sAtt = SCENE_MAP.attendant_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const pumpMid = sPump.startFrame + Math.round(sPump.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookCanopy = frame < hookMid;
  const isHookDimas = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sPump.startFrame;
  const isWalk = frame >= sPump.startFrame && frame < pumpMid;
  const isPumpMacro = frame >= pumpMid && frame < sRev.startFrame;
  const isMacroReceipt = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sAtt.startFrame;
  const isAttendant = frame >= sAtt.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep21StageMode = isMacroReceipt ? "macro_receipt" : "forecourt";

  const isPumpTwist = frame >= pumpMid + 36;
  const ruinDissolveProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 36, timeline.totalFrames - 40], [0, 1])
    : 0;

  const blackoutFrame = timeline.totalFrames - 28;
  const canopyLightIntensity = frame >= blackoutFrame ? 0 : 2.5 * (1 - ruinDissolveProgress * 0.9);

  const dimasWalkZ = clampInterp(frame, [sPump.startFrame, pumpMid], [-0.08, -0.66]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroReceipt ? 0.04 : palette.fogDensity]} />
      <CameraRigEp21 frame={frame} />

      <Ep21Diorama
        frame={frame}
        stageMode={stageMode}
        isPumpTwist={isPumpTwist}
        ruinDissolveProgress={ruinDissolveProgress}
        canopyLightIntensity={canopyLightIntensity}
      />

      {/* Scene 1B: Dimas standing on wet forecourt eyeing empty fuel station */}
      {isHookDimas && (
        <SeamlessCharacter
          role="dimas"
          frame={frame}
          position={[0.20, 0, -0.22]}
          rotationY={Math.PI - 0.20}
          expression="tense"
          headPitch={-0.1}
        />
      )}

      {/* Scene 2: Female rider Tara warning Dimas beside wet pump island */}
      {isWarn && (
        <>
          <SeamlessCharacter
            role="tara"
            frame={frame}
            position={[-0.36, 0, -0.14]}
            rotationY={0.62}
            expression="tense"
            rightArm={{ shoulderX: -0.68, elbowX: -0.52 }}
          />
          <SeamlessCharacter
            role="dimas"
            frame={frame}
            position={[0.34, 0, -0.10]}
            rotationY={-0.68}
            expression="suspicious"
          />
        </>
      )}

      {/* Scene 3A: Dimas stepping forward toward retro fuel pump */}
      {isWalk && (
        <SeamlessCharacter
          role="dimas"
          frame={frame}
          position={[0.22, 0, dimasWalkZ]}
          rotationY={Math.PI - 0.14}
          expression="tense"
          walkPhase={frame * 0.18}
        />
      )}

      {/* Scene 4B: Shocked close-up on Dimas clutching charred receipt */}
      {isShock && (
        <SeamlessCharacter
          role="dimas"
          frame={frame}
          position={[0.02, 0, -0.45]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          holdingProp="sealedEnvelope"
          sweatProgress={clampInterp(frame, [revMid, sAtt.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: Eerie OTS (>= 1.90m behind Dimas -> Attendant Stranger clear right of pump) */}
      {isAttendant && (
        <>
          <SeamlessCharacter
            role="dimas"
            frame={frame}
            position={[0.78, 0, -0.26]}
            rotationY={2.52}
            expression="shocked"
            headYaw={-0.12}
          />
          <SeamlessCharacter
            role="stranger"
            frame={frame}
            position={[0.30, 0, -1.64]}
            rotationY={0.04}
            expression="smirk"
            headPitch={0.04}
          />
          <pointLight position={[0.30, 1.88, -1.42]} color="#fbbf24" intensity={1.45} distance={3.0} decay={1.2} />
        </>
      )}

      {/* Scene 6: Unbroken Punchline — Canopy dissolves revealing scorched pump & KEBAKARAN 2008 board */}
      {isPunch && (
        <SeamlessCharacter
          role="dimas"
          frame={frame}
          position={[0.56, 0, -0.44]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 10, sPunch.startFrame + 66], [0.46, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 68, sPunch.startFrame + 132], [0.0, -0.18])}
          rightArm={{ shoulderX: -0.66, elbowX: -0.56 }}
          holdingProp="sealedEnvelope"
          sweatProgress={1}
        />
      )}

      {isPumpMacro && <pointLight position={[-0.24, 1.38, -0.68]} color="#fde68a" intensity={0.85} distance={2.2} decay={1.2} />}

      {isPunch && !isMacroReceipt && !isHookCanopy && ruinDissolveProgress > 0.25 && (
        <pointLight position={[-0.14, 2.12, -1.42]} color="#ef4444" intensity={1.2 * ruinDissolveProgress} distance={3.6} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp21: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.20, 1.48, 2.65], fov: 56, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep21World />
    </ThreeCanvas>
  );
};
