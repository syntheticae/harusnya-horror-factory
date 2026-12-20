import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Ep09Overlays } from "./components/Ep09Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp09 } from "./three/SceneDirectorEp09";
import ep09Captions from "./data/ep09_captions.json";
import timeline from "./data/ep09_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp09Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp09: React.FC<DarkFinanceEp09Props> = () => {
  const sCut = SCENE_MAP.metaphor_cutaway;
  const sRev = SCENE_MAP.twist_reveal;
  const sFin = SCENE_MAP.ledger_twist;
  const sPunch = SCENE_MAP.punchline;
  const stampStart = sFin.endFrame - 66;
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090c" }}>
      <SceneDirectorEp09 />
      <Ep09Overlays />
      <KaraokeCaptions captions={ep09Captions as WordToken[]} />

      {/* First-Person ("Aku") Narration & Dark-Thriller Elegy BGM */}
      <Audio src={staticFile("audio/ep09_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep09_bgm.wav")} volume={0.28} />

      {/* 0.0s Notary Seal Thud + Cello Sub-Drop */}
      <Sequence from={0} durationInFrames={38}>
        <Audio src={staticFile("audio/ep09_hook_stinger.wav")} volume={0.64} />
      </Sequence>

      {/* House Stone Fracture + Heavy Debt Chains */}
      <Sequence from={sCut.startFrame} durationInFrames={66}>
        <Audio src={staticFile("audio/ep09_cutaway_sfx.wav")} volume={0.62} />
      </Sequence>

      {/* Paper Unfold + Vault Tumbler Click + Deep Realization Drop */}
      <Sequence from={sRev.startFrame + 20} durationInFrames={54}>
        <Audio src={staticFile("audio/ep09_sfx_reveal.wav")} volume={0.62} />
      </Sequence>

      {/* Stamp Slam Synced Exactly to Ep09Overlays */}
      <Sequence from={stampStart} durationInFrames={18}>
        <Audio src={staticFile("audio/sfx_stamp_slam.wav")} volume={0.70} />
      </Sequence>

      {/* Punchline Call Sting + Final Blackout Boom */}
      <Sequence from={sPunch.startFrame + 4} durationInFrames={38}>
        <Audio src={staticFile("audio/ep09_hook_stinger.wav")} volume={0.44} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
