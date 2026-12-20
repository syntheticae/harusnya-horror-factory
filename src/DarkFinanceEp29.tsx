import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep29Overlays } from "./components/Ep29Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp29 } from "./three/SceneDirectorEp29";
import ep29Captions from "./data/ep29_captions.json";
import timeline from "./data/ep29_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp29Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp29: React.FC<DarkFinanceEp29Props> = () => {
  const sCase = SCENE_MAP.case_inspect;
  const sRev = SCENE_MAP.slip_reveal;
  const sPunch = SCENE_MAP.punchline;
  const caseMid = sCase.startFrame + Math.round(sCase.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#161224" }}>
      <SceneDirectorEp29 />
      <Ep29Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep29Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep29_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep29_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep29_harbor_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={caseMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep29_scale_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep29_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep29_horn_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
