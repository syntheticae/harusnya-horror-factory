import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep36Overlays } from "./components/Ep36Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp36 } from "./three/SceneDirectorEp36";
import ep36Captions from "./data/ep36_captions.json";
import timeline from "./data/ep36_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp36Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp36: React.FC<DarkFinanceEp36Props> = () => {
  const sBask = SCENE_MAP.basket_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const baskMid = sBask.startFrame + Math.round(sBask.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090705" }}>
      <SceneDirectorEp36 />
      <Ep36Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep36Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep36_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep36_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep36_rain_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={baskMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep36_basket_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep36_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep36_thunder_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
