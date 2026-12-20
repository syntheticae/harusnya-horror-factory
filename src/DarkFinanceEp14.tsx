import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep14Overlays } from "./components/Ep14Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp14 } from "./three/SceneDirectorEp14";
import ep14Captions from "./data/ep14_captions.json";
import timeline from "./data/ep14_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp14Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp14: React.FC<DarkFinanceEp14Props> = () => {
  const sBox = SCENE_MAP.box_inspect;
  const sPunch = SCENE_MAP.punchline;
  const boxMid = sBox.startFrame + Math.round(sBox.durationFrames * 0.5);
  const lockClickFrame = Math.max(sPunch.startFrame + 60, timeline.totalFrames - 88);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#161224" }}>
      <SceneDirectorEp14 />
      <Ep14Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep14Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep14_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep14_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={42}>
        <Audio src={staticFile("audio/ep14_dusk_stinger.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={boxMid + 6} durationInFrames={44}>
        <Audio src={staticFile("audio/ep14_crate_creak.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={lockClickFrame} durationInFrames={45}>
        <Audio src={staticFile("audio/ep14_lock_click.wav")} volume={0.7} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
