import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep53Overlays } from "./components/Ep53Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp53 } from "./three/SceneDirectorEp53";
import ep53Captions from "./data/ep53_captions.json";
import timeline from "./data/ep53_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp53Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp53: React.FC<DarkFinanceEp53Props> = () => {
  const sInsp = SCENE_MAP.fridge_inspect;
  const sRev = SCENE_MAP.label_reveal;
  const sPunch = SCENE_MAP.punchline;
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f0a06" }}>
      <SceneDirectorEp53 />
      <Ep53Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep53Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep53_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep53_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep53_hum_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={inspectMid - 10} durationInFrames={48}>
        <Audio src={staticFile("audio/ep53_creak_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep53_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 30} durationInFrames={50}>
        <Audio src={staticFile("audio/ep53_slam_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
