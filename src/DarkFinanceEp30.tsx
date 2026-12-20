import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep30Overlays } from "./components/Ep30Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp30 } from "./three/SceneDirectorEp30";
import ep30Captions from "./data/ep30_captions.json";
import timeline from "./data/ep30_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp30Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp30: React.FC<DarkFinanceEp30Props> = () => {
  const sLot = SCENE_MAP.lot_inspect;
  const sRev = SCENE_MAP.stnk_reveal;
  const sPunch = SCENE_MAP.punchline;
  const lotMid = sLot.startFrame + Math.round(sLot.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070d18" }}>
      <SceneDirectorEp30 />
      <Ep30Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep30Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep30_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep30_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep30_wind_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={lotMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep30_rev_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep30_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep30_key_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
