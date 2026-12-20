import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep13Overlays } from "./components/Ep13Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp13 } from "./three/SceneDirectorEp13";
import ep13Captions from "./data/ep13_captions.json";
import timeline from "./data/ep13_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp13Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp13: React.FC<DarkFinanceEp13Props> = () => {
  const sAnn = SCENE_MAP.announcement;
  const sRev = SCENE_MAP.ticket_reveal;
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040d0c" }}>
      <SceneDirectorEp13 />
      <Ep13Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep13Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep13_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep13_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={54}>
        <Audio src={staticFile("audio/ep13_chime_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sAnn.startFrame - 8} durationInFrames={44}>
        <Audio src={staticFile("audio/ep13_door_sfx.wav")} volume={0.58} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={50}>
        <Audio src={staticFile("audio/ep13_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
