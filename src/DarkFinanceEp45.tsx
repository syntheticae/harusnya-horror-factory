import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep45Overlays } from "./components/Ep45Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp45 } from "./three/SceneDirectorEp45";
import ep45Captions from "./data/ep45_captions.json";
import timeline from "./data/ep45_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp45Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp45: React.FC<DarkFinanceEp45Props> = () => {
  const sPress = SCENE_MAP.press_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const pressMid = sPress.startFrame + Math.round(sPress.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070d18" }}>
      <SceneDirectorEp45 />
      <Ep45Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep45Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep45_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep45_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep45_stamp_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={pressMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep45_press_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep45_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep45_drop_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
