import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep15Diorama, Ep15StageMode } from "./Ep15Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep15_timeline.json";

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

function computeEp15Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.warning_whisper;
  const sOpen = SCENE_MAP.vault_open;
  const sRev = SCENE_MAP.ledger_reveal;
  const sAuc = SCENE_MAP.auctioneer_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const vaultMid = sOpen.startFrame + Math.round(sOpen.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Hook push-in onto sealed steel safe on wooden pallet
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.24, 0.08]) + swayX,
        interpolate(p, [0, 1], [0.96, 0.84]) + swayY,
        interpolate(p, [0, 1], [1.46, 0.96]),
      ],
      look: [-0.28, 0.54, -0.58],
      fov: 50,
    };
  }

  // SCENE 1B: Auctioneer dealer beside podium & overhead LOT #09 signboard
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [hookMid, sWarn.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.02]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [2.16, 1.84]),
      ],
      look: [0.04, 1.38, -1.12],
      fov: 52,
    };
  }

  // SCENE 2: Two-shot female witness Ratna warning Damar outside auction yard
  if (frame < sOpen.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sOpen.startFrame], [0, 1]);
    return {
      pos: [
        swayX * 0.7,
        1.44 + swayY * 0.7,
        interpolate(p, [0, 1], [2.44, 2.18]),
      ],
      look: [0.0, 1.30, 0.28],
      fov: 52,
    };
  }

  // SCENE 3A: Damar walking eagerly toward the sealed vault
  if (frame < vaultMid) {
    const p = clampInterp(frame, [sOpen.startFrame, vaultMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.34, 0.22]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.96, 1.48]),
      ],
      look: [-0.14, 0.98, -0.56],
      fov: 50,
    };
  }

  // SCENE 3B: Elevated 3/4 push-in on VaultProp swinging open revealing warm-lit red-sealed ledger
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [vaultMid, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.38, 0.28]) + swayX * 0.5,
        interpolate(p, [0, 1], [1.28, 1.14]) + swayY * 0.5,
        interpolate(p, [0, 1], [0.92, 0.58]),
      ],
      look: [-0.36, 0.48, -0.58],
      fov: 52,
    };
  }

  // SCENE 4A: Macro Debt Transfer Deed below top finance breakdown card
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

  // SCENE 4B: Tight shocked reaction shot on Damar clutching debt deed
  if (frame < sAuc.startFrame) {
    const p = clampInterp(frame, [revMid, sAuc.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.72) * 0.008;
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

  // SCENE 5: Eerie OTS (>= 1.85m behind Damar right-foreground -> smirking Dealer)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sAuc.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.24, 0.28]) + swayX * 0.4,
        1.50 + swayY * 0.4,
        interpolate(p, [0, 1], [2.42, 2.20]),
      ],
      look: [-0.12, 1.32, -1.65],
      fov: 52,
    };
  }

  // SCENE 6: Unbroken Continuous Punchline — Damar turns to empty yard, rolling shutter slams shut & LOT #10 flips crimson!
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.02, -0.06]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.46, 1.54]) + swayY * 0.3,
      interpolate(p, [0, 1], [1.92, 1.44]),
    ],
    look: [
      0.0,
      interpolate(p, [0, 1], [1.58, 1.84]),
      -1.96,
    ],
    fov: 52,
  };
}

const CameraRigEp15: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp15Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep15World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P4_SEPIA_NOIR;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.warning_whisper;
  const sOpen = SCENE_MAP.vault_open;
  const sRev = SCENE_MAP.ledger_reveal;
  const sAuc = SCENE_MAP.auctioneer_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const vaultMid = sOpen.startFrame + Math.round(sOpen.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookVault = frame < hookMid;
  const isHookDealer = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sOpen.startFrame;
  const isWalk = frame >= sOpen.startFrame && frame < vaultMid;
  const isVaultOpen = frame >= vaultMid && frame < sRev.startFrame;
  const isMacroDeed = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sAuc.startFrame;
  const isAuc = frame >= sAuc.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep15StageMode = isMacroDeed ? "macro_deed" : "yard";

  let vaultOpenProgress = 0;
  if (isVaultOpen) {
    vaultOpenProgress = clampInterp(frame, [vaultMid + 8, sRev.startFrame - 8], [0, 0.86]);
  } else if (frame >= sRev.startFrame) {
    vaultOpenProgress = 0.86;
  }

  const shutterCloseProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 48, timeline.totalFrames - 36], [0.05, 1.0])
    : 0.05;

  const isTwistBoard = frame >= sPunch.startFrame + 75;
  const blackoutFrame = timeline.totalFrames - 28;
  const lampIntensity = frame >= blackoutFrame ? 0 : 2.6;

  const damarWalkZ = clampInterp(frame, [sOpen.startFrame, vaultMid], [0.72, -0.05]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroDeed ? 0.04 : palette.fogDensity]} />
      <CameraRigEp15 frame={frame} />

      <Ep15Diorama
        frame={frame}
        stageMode={stageMode}
        vaultOpenProgress={vaultOpenProgress}
        shutterCloseProgress={shutterCloseProgress}
        isTwistBoard={isTwistBoard}
        lampIntensity={lampIntensity}
      />

      {/* Scene 1B: Auctioneer dealer beside podium */}
      {isHookDealer && (
        <SeamlessCharacter
          role="dealer"
          frame={frame}
          position={[0.38, 0, -0.92]}
          rotationY={-0.32}
          expression="smirk"
          rightArm={{ shoulderX: -0.78, elbowX: -0.42 }}
        />
      )}

      {/* Scene 2: Two-shot female witness Ratna warning Damar */}
      {isWarn && (
        <>
          <SeamlessCharacter
            role="ratna"
            frame={frame}
            position={[-0.34, 0, 0.25]}
            rotationY={0.62}
            expression="tense"
            rightArm={{ shoulderX: -0.68, elbowX: -0.52 }}
          />
          <SeamlessCharacter
            role="damar"
            frame={frame}
            position={[0.34, 0, 0.32]}
            rotationY={-0.68}
            expression="suspicious"
          />
        </>
      )}

      {/* Scene 3A: Damar walking forward toward the sealed vault */}
      {isWalk && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.18, 0, damarWalkZ]}
          rotationY={Math.PI - 0.16}
          expression="smirk"
          walkPhase={frame * 0.18}
        />
      )}

      {/* Scene 3B: Damar standing right-back watching open steel vault */}
      {isVaultOpen && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.42, 0, -0.82]}
          rotationY={-1.32}
          expression="suspicious"
          headPitch={0.22}
          leftArm={{ shoulderX: -0.64, elbowX: -0.58 }}
        />
      )}

      {/* Scene 4B: Tight shocked close-up on Damar holding debt deed */}
      {isShock && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.02, 0, -0.45]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          holdingProp="sealedEnvelope"
          sweatProgress={clampInterp(frame, [revMid, sAuc.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: Eerie OTS (>= 1.85m behind Damar -> Auctioneer Dealer smiling) */}
      {isAuc && (
        <>
          <SeamlessCharacter
            role="damar"
            frame={frame}
            position={[0.46, 0, 0.35]}
            rotationY={2.66}
            expression="shocked"
            headYaw={-0.14}
          />
          <SeamlessCharacter
            role="dealer"
            frame={frame}
            position={[-0.12, 0, -1.65]}
            rotationY={0.16}
            expression="smirk"
            headPitch={0.04}
          />
        </>
      )}

      {/* Scene 6: Unbroken Continuous Punchline — Damar turns back as shutter slams & LOT #10 lights crimson */}
      {isPunch && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.38, 0, -0.35]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 12, sPunch.startFrame + 68], [0.42, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 70, sPunch.startFrame + 140], [0.0, -0.22])}
          rightArm={{ shoulderX: -0.66, elbowX: -0.56 }}
          holdingProp="sealedEnvelope"
          sweatProgress={1}
        />
      )}

      {/* Subtle warm back-board accent during twist */}
      {isTwistBoard && !isMacroDeed && !isHookVault && (
        <pointLight position={[0, 2.55, -1.45]} color="#ef4444" intensity={1.15} distance={3.5} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp15: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.24, 0.96, 1.46], fov: 50, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep15World />
    </ThreeCanvas>
  );
};
