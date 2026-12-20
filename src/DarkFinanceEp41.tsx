import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep41Overlays } from "./components/Ep41Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp41 } from "./three/SceneDirectorEp41";
import ep41Captions from "./data/ep41_captions.json";
import timeline from "./data/ep41_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp41Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp41: React.FC<DarkFinanceEp41Props> = () => {
  const sPump = SCENE_MAP.pump_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const pumpMid = sPump.startFrame + Math.round(sPump.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090705" }}>
      <SceneDirectorEp41 />
      <Ep41Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep41Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep41_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep41_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep41_rain_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={pumpMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep41_pump_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep41_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep41_slam_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
