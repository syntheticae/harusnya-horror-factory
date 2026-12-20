import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Ep10Overlays } from "./components/Ep10Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp10 } from "./three/SceneDirectorEp10";
import ep10Captions from "./data/ep10_captions.json";
import timeline from "./data/ep10_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp10Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp10: React.FC<DarkFinanceEp10Props> = () => {
  const sCut = SCENE_MAP.horror_cutaway;
  const sRev = SCENE_MAP.twist_reveal;
  const sFin = SCENE_MAP.ledger_twist;
  const sPunch = SCENE_MAP.punchline;
  const stampStart = sFin.endFrame - 68;
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090c" }}>
      <SceneDirectorEp10 />
      <Ep10Overlays />
      <KaraokeCaptions captions={ep10Captions as WordToken[]} />

      {/* First-Person ("Aku") Narration & Empty Luxury Hall Sub-Drone BGM */}
      <Audio src={staticFile("audio/ep10_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep10_bgm.wav")} volume={0.28} />

      {/* 0.0s Thermal Printer Stepper Chatter + Crimson Drop */}
      <Sequence from={0} durationInFrames={38}>
        <Audio src={staticFile("audio/ep10_hook_stinger.wav")} volume={0.64} />
      </Sequence>

      {/* Receipt Feed Whirr + Cash-Wash Rush */}
      <Sequence from={sCut.startFrame} durationInFrames={65}>
        <Audio src={staticFile("audio/ep10_cutaway_sfx.wav")} volume={0.62} />
      </Sequence>

      {/* Printer Chatter Sting on Forensic Reveal */}
      <Sequence from={sRev.startFrame + 20} durationInFrames={38}>
        <Audio src={staticFile("audio/ep10_hook_stinger.wav")} volume={0.56} />
      </Sequence>

      {/* Stamp Slam Synced Exactly to Ep10Overlays */}
      <Sequence from={stampStart} durationInFrames={18}>
        <Audio src={staticFile("audio/sfx_stamp_slam.wav")} volume={0.70} />
      </Sequence>

      {/* Brass Doorbell Ding-Ding + Final Blackout Boom */}
      <Sequence from={sPunch.startFrame + 4} durationInFrames={56}>
        <Audio src={staticFile("audio/ep10_sfx_bell.wav")} volume={0.66} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
