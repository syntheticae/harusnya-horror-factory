import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep12Diorama, Ep12StageMode } from "./Ep12Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep12_timeline.json";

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

function computeEp12Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.warning_rt;
  const sSearch = SCENE_MAP.forest_search;
  const sVault = SCENE_MAP.vault_reveal;
  const sWhisp = SCENE_MAP.whisper_twist;
  const sPunch = SCENE_MAP.punchline;

  const searchMid = sSearch.startFrame + Math.round(sSearch.durationFrames * 0.52);
  const vaultMid = sVault.startFrame + Math.round(sVault.durationFrames * 0.56);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.034) * 0.006;

  // SCENE 1: Misty Forest Push-In to Pos Ronda & motionless hanging bamboo kentongan
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [sHook.startFrame, sWarn.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.14, -0.24]) + swayX,
        interpolate(p, [0, 1], [1.4, 1.44]) + swayY,
        interpolate(p, [0, 1], [2.25, 1.56]),
      ],
      look: [
        interpolate(p, [0, 1], [-0.14, -0.26]),
        1.4,
        -0.42,
      ],
      fov: 52,
    };
  }

  // SCENE 2: Pak RT warning Damar inside/beside Pos Ronda
  if (frame < sSearch.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sSearch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.02]) + swayX * 0.6,
        1.44 + swayY * 0.6,
        interpolate(p, [0, 1], [2.05, 1.82]),
      ],
      look: [0.0, 1.32, -0.22],
      fov: 50,
    };
  }

  // SCENE 3A: Damar stepping out into misty moonlit forest trail with flashlight
  if (frame < searchMid) {
    const p = clampInterp(frame, [sSearch.startFrame, searchMid], [0, 1]);
    const walkZ = interpolate(p, [0, 1], [0.35, 1.75]);
    return {
      pos: [0.22 + swayX, 1.38 + swayY, walkZ + 2.45],
      look: [0.0, 1.28, walkZ],
      fov: 52,
    };
  }

  // SCENE 3B: Damar turns around seeing aged steel Vault door open itself under Pos bench
  if (frame < sVault.startFrame) {
    const p = clampInterp(frame, [searchMid, sVault.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.16, -0.06]) + swayX * 0.5,
        interpolate(p, [0, 1], [0.95, 0.78]) + swayY * 0.5,
        interpolate(p, [0, 1], [1.35, 0.55]),
      ],
      look: [0.16, 0.34, -0.92],
      fov: 50,
    };
  }

  // SCENE 4A: Macro Close-up on open VaultProp & Crimson-Sealed Ronda Logbook (100% inside 9:16 margins)
  if (frame < vaultMid) {
    const p = clampInterp(frame, [sVault.startFrame, vaultMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, 0.0]) + swayX * 0.4,
        1.14 + swayY * 0.4,
        interpolate(p, [0, 1], [1.26, 1.10]),
      ],
      look: [0.0, 1.05, 0.08],
      fov: 50,
    };
  }

  // SCENE 4B: Shocked reaction shot on Damar reading his own handwriting
  if (frame < sWhisp.startFrame) {
    const p = clampInterp(frame, [vaultMid, sWhisp.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.78) * 0.01;
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, -0.02]) + shake,
        1.52 + swayY * 0.5,
        interpolate(p, [0, 1], [1.85, 1.62]),
      ],
      look: [0.0, 1.46, -0.25],
      fov: 48,
    };
  }

  // SCENE 5: Eerie OTS Whisper Twist (>2m behind Damar right foreground -> clear aisle to misty Nadia)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sWhisp.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.22, 0.28]) + swayX * 0.4,
        1.54 + swayY * 0.4,
        interpolate(p, [0, 1], [2.36, 2.08]),
      ],
      look: [-0.14, 1.32, -2.0],
      fov: 52,
    };
  }

  // SCENE 6: Unbroken Continuous Punchline (ZERO lens clip, full shocked face + beater hand at hip)
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.58, 0.04]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.48, 1.32]) + swayY * 0.3,
      interpolate(p, [0, 1], [2.34, 2.12]),
    ],
    look: [
      0.04,
      interpolate(p, [0, 1], [1.34, 1.12]),
      0.15,
    ],
    fov: 52,
  };
}

const CameraRigEp12: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp12Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep12World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P1_MOONLIGHT;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.warning_rt;
  const sSearch = SCENE_MAP.forest_search;
  const sVault = SCENE_MAP.vault_reveal;
  const sWhisp = SCENE_MAP.whisper_twist;
  const sPunch = SCENE_MAP.punchline;

  const searchMid = sSearch.startFrame + Math.round(sSearch.durationFrames * 0.52);
  const vaultMid = sVault.startFrame + Math.round(sVault.durationFrames * 0.56);

  const isHook = frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sSearch.startFrame;
  const isSearchWalk = frame >= sSearch.startFrame && frame < searchMid;
  const isSearchTurn = frame >= searchMid && frame < sVault.startFrame;
  const isVaultMacro = frame >= sVault.startFrame && frame < vaultMid;
  const isVaultShock = frame >= vaultMid && frame < sWhisp.startFrame;
  const isWhisp = frame >= sWhisp.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep12StageMode = isVaultMacro ? "macro_vault" : "forest";

  // Vault door slowly opens during Beat 3B and stays open
  let vaultOpenProgress = 0;
  if (isSearchTurn) {
    vaultOpenProgress = clampInterp(frame, [searchMid + 8, sVault.startFrame - 8], [0, 0.88]);
  } else if (frame >= sVault.startFrame) {
    vaultOpenProgress = 0.88;
  }

  const blackoutFrame = timeline.totalFrames - 28;
  const posBulbIntensity = frame >= blackoutFrame ? 0 : 2.1;
  const walkZ = clampInterp(frame, [sSearch.startFrame, searchMid], [0.35, 1.85]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isVaultMacro ? 0.04 : palette.fogDensity]} />
      <CameraRigEp12 frame={frame} />

      <Ep12Diorama
        frame={frame}
        stageMode={stageMode}
        vaultOpenProgress={vaultOpenProgress}
        posBulbIntensity={posBulbIntensity}
      />

      {/* Scene 1: Damar alert inside Pos Ronda looking toward hanging kentongan */}
      {isHook && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.04, 0, -0.45]}
          rotationY={-0.18}
          expression="tense"
          headYaw={clampInterp(frame, [sHook.startFrame, sHook.startFrame + 36], [0.05, -0.46])}
          rightArm={{ shoulderX: -0.58, elbowX: -0.48 }}
          holdingProp="flashlight"
        />
      )}

      {/* Scene 2: Pak RT (dealer) sternly warning Damar near Pos Ronda */}
      {isWarn && (
        <>
          <SeamlessCharacter
            role="dealer"
            frame={frame}
            position={[-0.36, 0, -0.15]}
            rotationY={0.46}
            expression="tense"
            headYaw={0.18}
            rightArm={{ shoulderX: -0.78, elbowX: -0.52 }}
          />
          <SeamlessCharacter
            role="damar"
            frame={frame}
            position={[0.34, 0, -0.22]}
            rotationY={-0.38}
            expression="calm"
            headYaw={-0.2}
          />
        </>
      )}

      {/* Scene 3A: Damar walking into misty forest corridor with flashlight */}
      {isSearchWalk && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.0, 0, walkZ]}
          rotationY={0.08}
          expression="tense"
          headYaw={Math.sin((frame - sSearch.startFrame) * 0.08) * 0.36}
          walkPhase={frame * 0.2}
          rightArm={{ shoulderX: -0.82, elbowX: -0.62 }}
          holdingProp="flashlight"
        />
      )}

      {/* Scene 3B: Damar foreground right turning to see safe swinging open */}
      {isSearchTurn && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.42, 0, 0.92]}
          rotationY={2.76}
          expression="shocked"
          headYaw={-0.15}
        />
      )}

      {/* Scene 4B: Tight shocked reaction on Damar */}
      {isVaultShock && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.0, 0, -0.25]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          holdingProp="sealedEnvelope"
          sweatProgress={clampInterp(frame, [vaultMid, sWhisp.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: Whisper Twist — Damar right foreground looking into misty pale Nadia silhouette */}
      {isWhisp && (
        <>
          <SeamlessCharacter
            role="damar"
            frame={frame}
            position={[0.48, 0, 0.28]}
            rotationY={2.36}
            expression="shocked"
            headYaw={-0.14}
          />
          <SeamlessCharacter
            role="nadia"
            frame={frame}
            position={[-0.22, 0, -2.15]}
            rotationY={0.14}
            expression="smirk"
            headPitch={0.04}
          />
          <pointLight
            position={[-0.22, 1.65, -1.35]}
            color="#93c5fd"
            intensity={1.6}
            distance={3.5}
            decay={1.2}
          />
        </>
      )}

      {/* Scene 6: Unbroken Punchline — Damar turns back from empty mist, camera smoothly frames his face & kentongan beater */}
      {isPunch && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.04, 0, 0.16]}
          rotationY={clampInterp(frame, [sPunch.startFrame, sPunch.startFrame + 60], [1.65, 0.18])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 110, sPunch.startFrame + 165], [0.0, 0.38])}
          rightArm={{ shoulderX: -0.72, elbowX: -0.54 }}
          holdingProp="kentonganBeater"
          sweatProgress={1}
        />
      )}
    </>
  );
};

export const SceneDirectorEp12: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [-0.12, 1.38, 2.18], fov: 50, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep12World />
    </ThreeCanvas>
  );
};
