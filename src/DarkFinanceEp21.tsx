import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep21Overlays } from "./components/Ep21Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp21 } from "./three/SceneDirectorEp21";
import ep21Captions from "./data/ep21_captions.json";
import timeline from "./data/ep21_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp21Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp21: React.FC<DarkFinanceEp21Props> = () => {
  const sPump = SCENE_MAP.pump_fill;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const pumpMid = sPump.startFrame + Math.round(sPump.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090705" }}>
      <SceneDirectorEp21 />
      <Ep21Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep21Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep21_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep21_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep21_rain_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={pumpMid} durationInFrames={48}>
        <Audio src={staticFile("audio/ep21_pump_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep21_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 36} durationInFrames={51}>
        <Audio src={staticFile("audio/ep21_blackout_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
