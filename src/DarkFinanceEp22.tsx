import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep22Overlays } from "./components/Ep22Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp22 } from "./three/SceneDirectorEp22";
import ep22Captions from "./data/ep22_captions.json";
import timeline from "./data/ep22_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp22Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp22: React.FC<DarkFinanceEp22Props> = () => {
  const sGaze = SCENE_MAP.mirror_gaze;
  const sRev = SCENE_MAP.tag_reveal;
  const sPunch = SCENE_MAP.punchline;
  const gazeMid = sGaze.startFrame + Math.round(sGaze.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f0a06" }}>
      <SceneDirectorEp22 />
      <Ep22Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep22Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep22_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep22_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep22_alley_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={gazeMid + 12} durationInFrames={48}>
        <Audio src={staticFile("audio/ep22_glass_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep22_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep22_knock_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
