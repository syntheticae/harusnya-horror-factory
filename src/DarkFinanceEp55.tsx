import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep55Overlays } from "./components/Ep55Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp55 } from "./three/SceneDirectorEp55";
import ep55Captions from "./data/ep55_captions.json";
import timeline from "./data/ep55_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp55Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp55: React.FC<DarkFinanceEp55Props> = () => {
  const sInsp = SCENE_MAP.amp_inspect;
  const sRev = SCENE_MAP.log_reveal;
  const sPunch = SCENE_MAP.punchline;
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070d18" }}>
      <SceneDirectorEp55 />
      <Ep55Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep55Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep55_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep55_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep55_static_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={inspectMid - 10} durationInFrames={48}>
        <Audio src={staticFile("audio/ep55_box_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep55_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 30} durationInFrames={50}>
        <Audio src={staticFile("audio/ep55_vanish_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
