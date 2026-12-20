import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep25Overlays } from "./components/Ep25Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp25 } from "./three/SceneDirectorEp25";
import ep25Captions from "./data/ep25_captions.json";
import timeline from "./data/ep25_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp25Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp25: React.FC<DarkFinanceEp25Props> = () => {
  const sBox = SCENE_MAP.farebox_inspect;
  const sRev = SCENE_MAP.ledger_reveal;
  const sPunch = SCENE_MAP.punchline;
  const boxMid = sBox.startFrame + Math.round(sBox.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070d18" }}>
      <SceneDirectorEp25 />
      <Ep25Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep25Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep25_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep25_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep25_river_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={boxMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep25_coin_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep25_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep25_oar_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
