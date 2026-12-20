import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep23Diorama, Ep23StageMode } from "./Ep23Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep23_timeline.json";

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

function computeEp23Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.commuter_warn;
  const sDisp = SCENE_MAP.dispenser_inspect;
  const sRev = SCENE_MAP.ticket_reveal;
  const sGuard = SCENE_MAP.guard_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const dispMid = sDisp.startFrame + Math.round(sDisp.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Basement B3 push-in framing gantry sign cleanly below hook pill & dispenser/gate
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.18, 0.04]) + swayX,
        1.46 + swayY,
        interpolate(p, [0, 1], [2.65, 2.02]),
      ],
      look: [-0.08, 1.72, -1.45],
      fov: 56,
    };
  }

  // SCENE 1B: Dimas walking into fluorescent-lit basement parking lane
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [hookMid, sWarn.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.26, 0.18]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.46, 1.18]),
      ],
      look: [0.06, 1.24, -0.35],
      fov: 52,
    };
  }

  // SCENE 2: Two-shot commuter Nadia warning Dimas
  if (frame < sDisp.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sDisp.startFrame], [0, 1]);
    return {
      pos: [
        swayX * 0.7,
        1.44 + swayY * 0.7,
        interpolate(p, [0, 1], [1.90, 1.64]),
      ],
      look: [0.0, 1.28, -0.05],
      fov: 52,
    };
  }

  // SCENE 3A: Dimas approaching green ticket dispenser button
  if (frame < dispMid) {
    const p = clampInterp(frame, [sDisp.startFrame, dispMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.34, 0.22]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.10, 0.56]),
      ],
      look: [-0.18, 1.18, -1.22],
      fov: 50,
    };
  }

  // SCENE 3B: Macro push-in framing LED screen flashing red + barrier arm locking behind
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [dispMid, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [-0.22, -0.28]) + swayX * 0.3,
        1.12 + swayY * 0.3,
        interpolate(p, [0, 1], [0.12, -0.10]),
      ],
      look: [-0.30, 1.00, -1.24],
      fov: 54,
    };
  }

  // SCENE 4A: Macro Parking Ticket ("DENDA >00:00: 1 NYAWA • SISA KUOTA KELUAR: NOL")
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

  // SCENE 4B: Tight shocked close-up on Dimas holding thermal ticket
  if (frame < sGuard.startFrame) {
    const p = clampInterp(frame, [revMid, sGuard.startFrame], [0, 1]);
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

  // SCENE 5: Eerie OTS (>= 2.1m behind Dimas -> Guard Boss framed clearly beside dispenser & booth)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sGuard.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.30, 0.34]) + swayX * 0.4,
        1.48 + swayY * 0.4,
        interpolate(p, [0, 1], [2.02, 1.82]),
      ],
      look: [0.34, 1.38, -1.68],
      fov: 52,
    };
  }

  // SCENE 6: Unbroken Punchline — Booth dissolves, crimson LUNAS: DIMAS gantry, endless ticket prints
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.06, -0.04]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.46, 1.54]) + swayY * 0.3,
      interpolate(p, [0, 1], [1.66, 1.24]),
    ],
    look: [
      -0.08,
      interpolate(p, [0, 1], [1.38, 1.66]),
      -1.66,
    ],
    fov: 55,
  };
}

const CameraRigEp23: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp23Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep23World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P3_TEAL_FLUORESCENT;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.commuter_warn;
  const sDisp = SCENE_MAP.dispenser_inspect;
  const sRev = SCENE_MAP.ticket_reveal;
  const sGuard = SCENE_MAP.guard_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const dispMid = sDisp.startFrame + Math.round(sDisp.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookWide = frame < hookMid;
  const isHookWalk = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sDisp.startFrame;
  const isWalk = frame >= sDisp.startFrame && frame < dispMid;
  const isMacroScreen = frame >= dispMid && frame < sRev.startFrame;
  const isMacroTicket = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sGuard.startFrame;
  const isGuard = frame >= sGuard.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep23StageMode = isMacroTicket ? "macro_ticket" : "basement";
  const isGateTwist = frame >= dispMid + 16;
  const barrierClosedProgress =
    frame >= dispMid + 12
      ? clampInterp(frame, [dispMid + 12, dispMid + 62], [0, 1])
      : 0;
  const boothVanishProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 34, timeline.totalFrames - 40], [0, 1])
    : 0;
  const isTwistSign = frame >= sPunch.startFrame + 66;
  const blackoutFrame = timeline.totalFrames - 28;
  const lampIntensity = frame >= blackoutFrame ? 0 : 2.2 * (1 - boothVanishProgress * 0.45);

  const dimasHookZ = clampInterp(frame, [hookMid, sWarn.startFrame], [0.22, -0.22]);
  const dimasWalkZ = clampInterp(frame, [sDisp.startFrame, dispMid], [-0.04, -0.66]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroTicket ? 0.04 : palette.fogDensity]} />
      <CameraRigEp23 frame={frame} />

      <Ep23Diorama
        frame={frame}
        stageMode={stageMode}
        isGateTwist={isGateTwist}
        barrierClosedProgress={barrierClosedProgress}
        boothVanishProgress={boothVanishProgress}
        isTwistSign={isTwistSign}
        lampIntensity={lampIntensity}
      />

      {/* Scene 1B: Dimas entering cold teal basement parking lane */}
      {isHookWalk && (
        <SeamlessCharacter
          role="dimas"
          frame={frame}
          position={[0.16, 0, dimasHookZ]}
          rotationY={Math.PI - 0.18}
          expression="tense"
          walkPhase={frame * 0.16}
        />
      )}

      {/* Scene 2: Two-shot commuter Nadia warning Dimas */}
      {isWarn && (
        <>
          <SeamlessCharacter
            role="nadia"
            frame={frame}
            position={[-0.36, 0, 0.06]}
            rotationY={0.62}
            expression="tense"
            rightArm={{ shoulderX: -0.68, elbowX: -0.52 }}
          />
          <SeamlessCharacter
            role="dimas"
            frame={frame}
            position={[0.34, 0, 0.10]}
            rotationY={-0.68}
            expression="suspicious"
          />
        </>
      )}

      {/* Scene 3A: Dimas reaching to press dispenser button */}
      {isWalk && (
        <SeamlessCharacter
          role="dimas"
          frame={frame}
          position={[0.20, 0, dimasWalkZ]}
          rotationY={Math.PI + 0.16}
          expression="tense"
          walkPhase={frame * 0.17}
          rightArm={{
            shoulderX: clampInterp(frame, [sDisp.startFrame, dispMid], [-0.1, -0.82]),
            elbowX: clampInterp(frame, [sDisp.startFrame, dispMid], [-0.15, -0.68]),
          }}
        />
      )}

      {/* Scene 4B: Shocked close-up on Dimas holding thermal ticket */}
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
          sweatProgress={clampInterp(frame, [revMid, sGuard.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: OTS (>= 2.1m behind Dimas -> Guard Boss clear between dispenser and Dimas) */}
      {isGuard && (
        <>
          <SeamlessCharacter
            role="dimas"
            frame={frame}
            position={[0.74, 0, -0.28]}
            rotationY={2.54}
            expression="shocked"
            headYaw={-0.12}
          />
          <SeamlessCharacter
            role="boss"
            frame={frame}
            position={[0.34, 0, -1.68]}
            rotationY={0.04}
            expression="smirk"
            headPitch={0.04}
          />
          <pointLight position={[0.34, 1.88, -1.46]} color="#99f6e4" intensity={1.45} distance={3.0} decay={1.2} />
        </>
      )}

      {/* Scene 6: Unbroken Punchline — Booth vanished, crimson LUNAS: DIMAS sign, locked barrier */}
      {isPunch && (
        <SeamlessCharacter
          role="dimas"
          frame={frame}
          position={[0.56, 0, -0.46]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 10, sPunch.startFrame + 66], [0.44, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 68, sPunch.startFrame + 132], [0.0, -0.18])}
          rightArm={{ shoulderX: -0.66, elbowX: -0.56 }}
          holdingProp="sealedEnvelope"
          sweatProgress={1}
        />
      )}

      {isMacroScreen && <pointLight position={[-0.18, 1.38, -0.62]} color="#99f6e4" intensity={0.95} distance={2.2} decay={1.2} />}

      {isTwistSign && !isMacroTicket && !isHookWide && (
        <pointLight position={[-0.08, 2.18, -1.36]} color="#ef4444" intensity={1.2} distance={3.4} decay={1.2} />
      )}
    </>
  );
};

export const SceneDirectorEp23: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.18, 1.46, 2.65], fov: 56, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep23World />
    </ThreeCanvas>
  );
};
