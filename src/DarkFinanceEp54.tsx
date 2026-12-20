import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep54Overlays } from "./components/Ep54Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp54 } from "./three/SceneDirectorEp54";
import ep54Captions from "./data/ep54_captions.json";
import timeline from "./data/ep54_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp54Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp54: React.FC<DarkFinanceEp54Props> = () => {
  const sInsp = SCENE_MAP.angkot_inspect;
  const sRev = SCENE_MAP.notice_reveal;
  const sPunch = SCENE_MAP.punchline;
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#161224" }}>
      <SceneDirectorEp54 />
      <Ep54Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep54Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep54_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep54_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep54_horn_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={inspectMid - 10} durationInFrames={48}>
        <Audio src={staticFile("audio/ep54_door_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep54_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 30} durationInFrames={50}>
        <Audio src={staticFile("audio/ep54_vanish_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
