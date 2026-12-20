import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep20Diorama, Ep20StageMode } from "./Ep20Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep20_timeline.json";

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

function computeEp20Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.neighbor_warn;
  const sCrank = SCENE_MAP.well_crank;
  const sRev = SCENE_MAP.note_reveal;
  const sLand = SCENE_MAP.landlord_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const crankMid = sCrank.startFrame + Math.round(sCrank.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Moonlit courtyard push-in toward cobblestone well & wall plaque (cleanly below hook pill)
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.22, 0.06]) + swayX,
        1.48 + swayY,
        interpolate(p, [0, 1], [2.62, 2.02]),
      ],
      look: [-0.04, 1.72, -1.65],
      fov: 56,
    };
  }

  // SCENE 1B: Ratna (feminine rig + flashlight) stepping into foggy moonlit courtyard
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [hookMid, sWarn.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.28, 0.20]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.46, 1.18]),
      ],
      look: [0.08, 1.24, -0.35],
      fov: 52,
    };
  }

  // SCENE 2: Two-shot neighbor Hendra warning Ratna beside cobblestone courtyard
  if (frame < sCrank.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sCrank.startFrame], [0, 1]);
    return {
      pos: [
        swayX * 0.7,
        1.44 + swayY * 0.7,
        interpolate(p, [0, 1], [1.92, 1.66]),
      ],
      look: [0.0, 1.28, 0.05],
      fov: 52,
    };
  }

  // SCENE 3A: Ratna approaching well at 02:00 AM as windlass crank turns on its own
  if (frame < crankMid) {
    const p = clampInterp(frame, [sCrank.startFrame, crankMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.36, 0.24]) + swayX,
        1.44 + swayY,
        interpolate(p, [0, 1], [1.14, 0.62]),
      ],
      look: [-0.14, 1.14, -1.16],
      fov: 50,
    };
  }

  // SCENE 3B: Elevated Macro push-in down into rising rusted bucket holding 3 brass keys & damp note
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [crankMid, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.08, -0.16]) + swayX * 0.35,
        interpolate(p, [0, 1], [1.46, 1.36]) + swayY * 0.35,
        interpolate(p, [0, 1], [-0.56, -0.74]),
      ],
      look: [-0.22, 0.96, -1.16],
      fov: 46,
    };
  }

  // SCENE 4A: Macro Tenant Note ("3 KUNCI • JANGAN TENGOK SUMUR") below top card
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

  // SCENE 4B: Shocked close-up on Ratna clutching damp note
  if (frame < sLand.startFrame) {
    const p = clampInterp(frame, [revMid, sLand.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.72) * 0.008;
    return {
      pos: [
        interpolate(p, [0, 1], [0.05, -0.02]) + shake,
        1.42 + swayY * 0.5,
        interpolate(p, [0, 1], [0.84, 0.60]),
      ],
      look: [0.02, 1.34, -0.42],
      fov: 48,
    };
  }

  // SCENE 5: Eerie OTS (>= 1.85m behind Ratna far right-foreground -> Landlord Broker framed cleanly between well & Ratna)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sLand.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.34, 0.38]) + swayX * 0.4,
        1.48 + swayY * 0.4,
        interpolate(p, [0, 1], [2.04, 1.84]),
      ],
      look: [0.36, 1.38, -1.72],
      fov: 52,
    };
  }

  // SCENE 6: Unbroken Continuous Punchline — Ratna turns to locked empty gate & glowing crimson plaque
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.12, 0.02]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.48, 1.54]) + swayY * 0.3,
      interpolate(p, [0, 1], [1.98, 1.56]),
    ],
    look: [
      0.04,
      interpolate(p, [0, 1], [1.56, 1.98]),
      -2.15,
    ],
    fov: 52,
  };
}

const CameraRigEp20: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp20Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep20World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.neighbor_warn;
  const sCrank = SCENE_MAP.well_crank;
  const sRev = SCENE_MAP.note_reveal;
  const sLand = SCENE_MAP.landlord_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const crankMid = sCrank.startFrame + Math.round(sCrank.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookYard = frame < hookMid;
  const isHookRatna = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sCrank.startFrame;
  const isApproach = frame >= sCrank.startFrame && frame < crankMid;
  const isBucketMacro = frame >= crankMid && frame < sRev.startFrame;
  const isMacroNote = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sLand.startFrame;
  const isLandlord = frame >= sLand.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep20StageMode = isMacroNote ? "macro_note" : "courtyard";
  const crankSpinSpeed = isApproach || isBucketMacro ? 0.16 : 0.015;

  const bucketLiftProgress = isApproach
    ? clampInterp(frame, [sCrank.startFrame + 16, crankMid], [0.05, 0.72])
    : isBucketMacro
      ? clampInterp(frame, [crankMid, sRev.startFrame - 12], [0.72, 1.0])
      : isMacroNote || isShock || isLandlord
        ? 1.0
        : isPunch
          ? clampInterp(frame, [sPunch.startFrame + 24, timeline.totalFrames - 38], [1.0, 0.15])
          : 0.1;

  const isTwistPlaque = frame >= sPunch.startFrame + 66;
  const blackoutFrame = timeline.totalFrames - 28;
  const moonIntensity = frame >= blackoutFrame ? 0 : 1.9;

  const ratnaHookZ = clampInterp(frame, [hookMid, sWarn.startFrame], [0.35, -0.25]);
  const ratnaWalkZ = clampInterp(frame, [sCrank.startFrame, crankMid], [0.15, -0.58]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroNote ? 0.04 : palette.fogDensity]} />
      <CameraRigEp20 frame={frame} />

      <Ep20Diorama
        frame={frame}
        stageMode={stageMode}
        crankSpinSpeed={crankSpinSpeed}
        bucketLiftProgress={bucketLiftProgress}
        isTwistPlaque={isTwistPlaque}
        moonIntensity={moonIntensity}
      />

      {/* Scene 1B: Ratna walking into foggy moonlit courtyard holding flashlight */}
      {isHookRatna && (
        <SeamlessCharacter
          role="ratna"
          frame={frame}
          position={[0.14, 0, ratnaHookZ]}
          rotationY={Math.PI - 0.16}
          expression="tense"
          walkPhase={frame * 0.16}
          rightArm={{ shoulderX: -0.92, elbowX: -0.45 }}
          holdingProp="flashlight"
        />
      )}

      {/* Scene 2: Two-shot neighbor Hendra warning Ratna beside cobblestone courtyard */}
      {isWarn && (
        <>
          <SeamlessCharacter
            role="hendra"
            frame={frame}
            position={[-0.36, 0, 0.08]}
            rotationY={0.64}
            expression="tense"
            rightArm={{ shoulderX: -0.72, elbowX: -0.48 }}
          />
          <SeamlessCharacter
            role="ratna"
            frame={frame}
            position={[0.34, 0, 0.12]}
            rotationY={-0.68}
            expression="suspicious"
            rightArm={{ shoulderX: -0.82, elbowX: -0.52 }}
            holdingProp="flashlight"
          />
        </>
      )}

      {/* Scene 3A: Ratna stepping up to self-turning cobblestone well at 02:00 AM */}
      {isApproach && (
        <SeamlessCharacter
          role="ratna"
          frame={frame}
          position={[0.24, 0, ratnaWalkZ]}
          rotationY={Math.PI + 0.18}
          expression="tense"
          walkPhase={frame * 0.17}
          rightArm={{ shoulderX: -0.96, elbowX: -0.35 }}
          holdingProp="flashlight"
        />
      )}

      {/* Scene 4B: Tight shocked reaction shot on Ratna clutching damp tenant note */}
      {isShock && (
        <SeamlessCharacter
          role="ratna"
          frame={frame}
          position={[0.02, 0, -0.42]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          holdingProp="sealedEnvelope"
          sweatProgress={clampInterp(frame, [revMid, sLand.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: OTS (>= 1.85m behind Ratna -> Sinister Landlord Broker clear between well & Ratna) */}
      {isLandlord && (
        <>
          <SeamlessCharacter
            role="ratna"
            frame={frame}
            position={[0.84, 0, -0.32]}
            rotationY={2.52}
            expression="shocked"
            headYaw={-0.12}
          />
          <SeamlessCharacter
            role="broker"
            frame={frame}
            position={[0.40, 0, -1.72]}
            rotationY={0.04}
            expression="smirk"
            headPitch={0.04}
          />
          <pointLight position={[0.40, 1.88, -1.48]} color="#93c5fd" intensity={1.45} distance={3.1} decay={1.2} />
        </>
      )}

      {/* Scene 6: Unbroken Punchline — Broker vanished, gate padlocked & crimson plaque reads PENYEWA KE-4: RATNA */}
      {isPunch && (
        <SeamlessCharacter
          role="ratna"
          frame={frame}
          position={[0.42, 0, -0.78]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 10, sPunch.startFrame + 66], [0.42, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 68, sPunch.startFrame + 135], [0.0, -0.22])}
          rightArm={{ shoulderX: -0.66, elbowX: -0.56 }}
          holdingProp="sealedEnvelope"
          sweatProgress={1}
        />
      )}

      {isTwistPlaque && !isMacroNote && !isHookYard && (
        <pointLight position={[0.06, 2.34, -1.65]} color="#ef4444" intensity={1.25} distance={3.8} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp20: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.22, 1.48, 2.62], fov: 56, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep20World />
    </ThreeCanvas>
  );
};
