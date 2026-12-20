import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep20Overlays } from "./components/Ep20Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp20 } from "./three/SceneDirectorEp20";
import ep20Captions from "./data/ep20_captions.json";
import timeline from "./data/ep20_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp20Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp20: React.FC<DarkFinanceEp20Props> = () => {
  const sCrank = SCENE_MAP.well_crank;
  const sRev = SCENE_MAP.note_reveal;
  const sPunch = SCENE_MAP.punchline;
  const crankMid = sCrank.startFrame + Math.round(sCrank.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070d18" }}>
      <SceneDirectorEp20 />
      <Ep20Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep20Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep20_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep20_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep20_night_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={crankMid - 12} durationInFrames={51}>
        <Audio src={staticFile("audio/ep20_crank_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep20_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep20_lock_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
