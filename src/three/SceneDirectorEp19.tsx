import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ep19Diorama, Ep19StageMode } from "./Ep19Diorama";
import { OUTDOOR_PALETTES } from "./OutdoorAtmosphere";
import { SeamlessCharacter } from "./SeamlessCharacter";
import timeline from "../data/ep19_timeline.json";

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

function computeEp19Camera(frame: number): CameraTarget {
  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.villager_warn;
  const sBowl = SCENE_MAP.bowl_serve;
  const sRev = SCENE_MAP.receipt_reveal;
  const sVend = SCENE_MAP.vendor_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const bowlMid = sBowl.startFrame + Math.round(sBowl.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const swayX = Math.sin(frame * 0.04) * 0.008;
  const swayY = Math.cos(frame * 0.035) * 0.006;

  // SCENE 1A: Forest dusk highway push-in toward illuminated warung banner & bulb (cleanly below hook pill)
  if (frame < hookMid) {
    const p = clampInterp(frame, [sHook.startFrame, hookMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.22, 0.04]) + swayX,
        1.48 + swayY,
        interpolate(p, [0, 1], [2.55, 1.92]),
      ],
      look: [-0.02, 1.78, -1.25],
      fov: 56,
    };
  }

  // SCENE 1B: Damar standing beside forest highway looking up at warung tent
  if (frame < sWarn.startFrame) {
    const p = clampInterp(frame, [hookMid, sWarn.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.26, 0.18]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.48, 1.18]),
      ],
      look: [0.06, 1.24, -0.45],
      fov: 52,
    };
  }

  // SCENE 2: Two-shot female villager Sari warning Damar along dark forest shoulder
  if (frame < sBowl.startFrame) {
    const p = clampInterp(frame, [sWarn.startFrame, sBowl.startFrame], [0, 1]);
    return {
      pos: [
        swayX * 0.7,
        1.44 + swayY * 0.7,
        interpolate(p, [0, 1], [1.88, 1.62]),
      ],
      look: [0.0, 1.28, -0.15],
      fov: 52,
    };
  }

  // SCENE 3A: Damar stepping toward warung counter with warm glow
  if (frame < bowlMid) {
    const p = clampInterp(frame, [sBowl.startFrame, bowlMid], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.32, 0.20]) + swayX,
        1.42 + swayY,
        interpolate(p, [0, 1], [1.08, 0.56]),
      ],
      look: [-0.02, 1.12, -1.16],
      fov: 50,
    };
  }

  // SCENE 3B: Macro push-in onto HeroWarungBowlProp as warm broth turns to wet soil & dry leaves
  if (frame < sRev.startFrame) {
    const p = clampInterp(frame, [bowlMid, sRev.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.06, 0.01]) + swayX * 0.35,
        interpolate(p, [0, 1], [1.26, 1.16]) + swayY * 0.35,
        interpolate(p, [0, 1], [-0.56, -0.78]),
      ],
      look: [-0.04, 0.90, -1.16],
      fov: 46,
    };
  }

  // SCENE 4A: Macro Warung Receipt ("12 OKT 2016 • BAYAR TEMAN DUDUK") cleanly below top contrast card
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

  // SCENE 4B: Shocked reaction close-up on Damar holding paper slip
  if (frame < sVend.startFrame) {
    const p = clampInterp(frame, [revMid, sVend.startFrame], [0, 1]);
    const shake = Math.sin(frame * 0.72) * 0.008;
    return {
      pos: [
        interpolate(p, [0, 1], [0.04, -0.02]) + shake,
        1.42 + swayY * 0.5,
        interpolate(p, [0, 1], [0.84, 0.60]),
      ],
      look: [0.02, 1.34, -0.52],
      fov: 48,
    };
  }

  // SCENE 5: Eerie OTS (>= 1.85m behind Damar right-foreground -> sinister old vendor across counter)
  if (frame < sPunch.startFrame) {
    const p = clampInterp(frame, [sVend.startFrame, sPunch.startFrame], [0, 1]);
    return {
      pos: [
        interpolate(p, [0, 1], [0.24, 0.28]) + swayX * 0.4,
        1.48 + swayY * 0.4,
        interpolate(p, [0, 1], [1.72, 1.52]),
      ],
      look: [-0.02, 1.38, -1.56],
      fov: 50,
    };
  }

  // SCENE 6: Unbroken Continuous Punchline — Damar steps back to asphalt as mirage tent dissolves into LOKASI LONGSOR sign
  const blackoutStart = timeline.totalFrames - 28;
  const p = clampInterp(frame, [sPunch.startFrame, blackoutStart], [0, 1]);
  return {
    pos: [
      interpolate(p, [0, 1], [0.02, -0.08]) + swayX * 0.3,
      interpolate(p, [0, 1], [1.46, 1.54]) + swayY * 0.3,
      interpolate(p, [0, 1], [1.48, 1.12]),
    ],
    look: [
      -0.06,
      interpolate(p, [0, 1], [1.22, 1.42]),
      -1.58,
    ],
    fov: 55,
  };
}

const CameraRigEp19: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const target = computeEp19Camera(frame);
  camera.position.set(target.pos[0], target.pos[1], target.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== target.fov) {
    camera.fov = target.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(target.look[0], target.look[1], target.look[2]);
  return null;
};

const Ep19World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = OUTDOOR_PALETTES.P5_TWILIGHT_DUSK;

  const sHook = SCENE_MAP.hook;
  const sWarn = SCENE_MAP.villager_warn;
  const sBowl = SCENE_MAP.bowl_serve;
  const sRev = SCENE_MAP.receipt_reveal;
  const sVend = SCENE_MAP.vendor_voice;
  const sPunch = SCENE_MAP.punchline;

  const hookMid = sHook.startFrame + Math.round(sHook.durationFrames * 0.48);
  const bowlMid = sBowl.startFrame + Math.round(sBowl.durationFrames * 0.5);
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const isHookBanner = frame < hookMid;
  const isHookDamar = frame >= hookMid && frame < sWarn.startFrame;
  const isWarn = frame >= sWarn.startFrame && frame < sBowl.startFrame;
  const isWalk = frame >= sBowl.startFrame && frame < bowlMid;
  const isBowlMacro = frame >= bowlMid && frame < sRev.startFrame;
  const isMacroReceipt = frame >= sRev.startFrame && frame < revMid;
  const isShock = frame >= revMid && frame < sVend.startFrame;
  const isVendor = frame >= sVend.startFrame && frame < sPunch.startFrame;
  const isPunch = frame >= sPunch.startFrame;

  const stageMode: Ep19StageMode = isMacroReceipt ? "macro_receipt" : "roadside";

  const mudMorphProgress = isBowlMacro
    ? clampInterp(frame, [bowlMid + 8, sRev.startFrame - 12], [0, 1])
    : isMacroReceipt || isShock || isVendor || isPunch
      ? 1
      : 0;

  const vanishProgress = isPunch
    ? clampInterp(frame, [sPunch.startFrame + 36, timeline.totalFrames - 40], [0, 1])
    : 0;

  const blackoutFrame = timeline.totalFrames - 28;
  const bulbIntensity =
    frame >= blackoutFrame
      ? 0
      : 2.4 * (1 - vanishProgress * 0.9);

  const damarWalkZ = clampInterp(frame, [sBowl.startFrame, bowlMid], [-0.08, -0.68]);

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fogExp2 attach="fog" args={[palette.fogColor, isMacroReceipt ? 0.04 : palette.fogDensity]} />
      <CameraRigEp19 frame={frame} />

      <Ep19Diorama
        frame={frame}
        stageMode={stageMode}
        mudMorphProgress={mudMorphProgress}
        vanishProgress={vanishProgress}
        bulbIntensity={bulbIntensity}
      />

      {/* Scene 1B: Damar standing beside dark forest highway eyeing warung tent */}
      {isHookDamar && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.20, 0.02, -0.22]}
          rotationY={Math.PI - 0.22}
          expression="tense"
          headPitch={-0.1}
        />
      )}

      {/* Scene 2: Two-shot female villager Sari warning Damar on gravel roadside */}
      {isWarn && (
        <>
          <SeamlessCharacter
            role="sari"
            frame={frame}
            position={[-0.36, 0.02, -0.16]}
            rotationY={0.62}
            expression="tense"
            rightArm={{ shoulderX: -0.68, elbowX: -0.52 }}
          />
          <SeamlessCharacter
            role="damar"
            frame={frame}
            position={[0.34, 0.02, -0.12]}
            rotationY={-0.68}
            expression="suspicious"
          />
        </>
      )}

      {/* Scene 3A: Damar walking forward toward glowing warung table */}
      {isWalk && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.18, 0.02, damarWalkZ]}
          rotationY={Math.PI - 0.14}
          expression="tense"
          walkPhase={frame * 0.18}
        />
      )}

      {/* Scene 4B: Shocked close-up on Damar clutching receipt slip */}
      {isShock && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.02, 0.02, -0.52]}
          rotationY={0.04}
          expression="shocked"
          headPitch={0.08}
          rightArm={{ shoulderX: -0.76, elbowX: -0.68 }}
          holdingProp="sealedEnvelope"
          sweatProgress={clampInterp(frame, [revMid, sVend.startFrame], [0, 1])}
        />
      )}

      {/* Scene 5: OTS (>= 1.85m behind Damar -> Vendor Chef behind counter smiling coldly) */}
      {isVendor && (
        <>
          <SeamlessCharacter
            role="damar"
            frame={frame}
            position={[0.48, 0.02, -0.15]}
            rotationY={2.66}
            expression="shocked"
            headYaw={-0.14}
          />
          <SeamlessCharacter
            role="chef"
            frame={frame}
            position={[-0.04, 0.02, -1.56]}
            rotationY={0.08}
            expression="smirk"
            headPitch={0.03}
          />
        </>
      )}

      {/* Scene 6: Unbroken Punchline — Damar recoils as tent disappears leaving muddy bowl & LOKASI LONGSOR sign */}
      {isPunch && (
        <SeamlessCharacter
          role="damar"
          frame={frame}
          position={[0.50, 0.02, -0.44]}
          rotationY={clampInterp(frame, [sPunch.startFrame + 10, sPunch.startFrame + 66], [0.46, 2.74])}
          expression="shocked"
          headPitch={clampInterp(frame, [sPunch.startFrame + 68, sPunch.startFrame + 130], [0.0, -0.16])}
          rightArm={{ shoulderX: -0.66, elbowX: -0.56 }}
          holdingProp="sealedEnvelope"
          sweatProgress={1}
        />
      )}

      {/* Cool moonlight & red accent illuminating muddy bowl + revealed LOKASI LONGSOR sign in Scene 6 */}
      {isPunch && !isMacroReceipt && !isHookBanner && vanishProgress > 0.25 && (
        <>
          <pointLight position={[0, 1.76, -1.25]} color="#fca5a5" intensity={1.15 * vanishProgress} distance={3.4} decay={1.2} />
          <pointLight position={[0.15, 1.38, -0.65]} color="#a5b4fc" intensity={0.95 * vanishProgress} distance={3.2} decay={1.2} />
        </>
      )}
    </>
  );
};

export const SceneDirectorEp19: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ position: [0.22, 1.48, 2.55], fov: 56, near: 0.08, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
    >
      <Ep19World />
    </ThreeCanvas>
  );
};
