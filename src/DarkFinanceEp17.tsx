import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep17Overlays } from "./components/Ep17Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp17 } from "./three/SceneDirectorEp17";
import ep17Captions from "./data/ep17_captions.json";
import timeline from "./data/ep17_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp17Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp17: React.FC<DarkFinanceEp17Props> = () => {
  const sWatch = SCENE_MAP.watch_pawn;
  const sRev = SCENE_MAP.deed_reveal;
  const sPunch = SCENE_MAP.punchline;
  const watchMid = sWatch.startFrame + Math.round(sWatch.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090705" }}>
      <SceneDirectorEp17 />
      <Ep17Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep17Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep17_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep17_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={54}>
        <Audio src={staticFile("audio/ep17_rain_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={watchMid} durationInFrames={48}>
        <Audio src={staticFile("audio/ep17_clock_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep17_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 42} durationInFrames={48}>
        <Audio src={staticFile("audio/ep17_shutter_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
