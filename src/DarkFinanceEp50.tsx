import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep50Overlays } from "./components/Ep50Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp50 } from "./three/SceneDirectorEp50";
import ep50Captions from "./data/ep50_captions.json";
import timeline from "./data/ep50_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp50Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp50: React.FC<DarkFinanceEp50Props> = () => {
  const sInsp = SCENE_MAP.parcel_inspect;
  const sRev = SCENE_MAP.waybill_reveal;
  const sPunch = SCENE_MAP.punchline;
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070d18" }}>
      <SceneDirectorEp50 />
      <Ep50Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep50Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep50_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep50_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep50_rail_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={inspectMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep50_latch_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep50_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 32} durationInFrames={50}>
        <Audio src={staticFile("audio/ep50_train_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
