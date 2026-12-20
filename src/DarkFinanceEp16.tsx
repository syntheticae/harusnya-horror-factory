import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep16Overlays } from "./components/Ep16Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp16 } from "./three/SceneDirectorEp16";
import ep16Captions from "./data/ep16_captions.json";
import timeline from "./data/ep16_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp16Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp16: React.FC<DarkFinanceEp16Props> = () => {
  const sRev = SCENE_MAP.deed_reveal;
  const sPunch = SCENE_MAP.punchline;
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070d18" }}>
      <SceneDirectorEp16 />
      <Ep16Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep16Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep16_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep16_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={52}>
        <Audio src={staticFile("audio/ep16_wind_sfx.wav")} volume={0.58} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={50}>
        <Audio src={staticFile("audio/ep16_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 82} durationInFrames={45}>
        <Audio src={staticFile("audio/ep16_chisel_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
