import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep46Overlays } from "./components/Ep46Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp46 } from "./three/SceneDirectorEp46";
import ep46Captions from "./data/ep46_captions.json";
import timeline from "./data/ep46_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp46Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp46: React.FC<DarkFinanceEp46Props> = () => {
  const sRoller = SCENE_MAP.roller_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const rollerMid = sRoller.startFrame + Math.round(sRoller.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090705" }}>
      <SceneDirectorEp46 />
      <Ep46Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep46Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep46_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep46_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep46_rain_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={rollerMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep46_copy_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep46_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep46_drop_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
