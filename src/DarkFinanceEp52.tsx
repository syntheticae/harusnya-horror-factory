import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep52Overlays } from "./components/Ep52Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp52 } from "./three/SceneDirectorEp52";
import ep52Captions from "./data/ep52_captions.json";
import timeline from "./data/ep52_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp52Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp52: React.FC<DarkFinanceEp52Props> = () => {
  const sInsp = SCENE_MAP.lift_inspect;
  const sRev = SCENE_MAP.log_reveal;
  const sPunch = SCENE_MAP.punchline;
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040d0c" }}>
      <SceneDirectorEp52 />
      <Ep52Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep52Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep52_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep52_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep52_lift_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={inspectMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep52_alarm_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep52_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 30} durationInFrames={50}>
        <Audio src={staticFile("audio/ep52_slam_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
