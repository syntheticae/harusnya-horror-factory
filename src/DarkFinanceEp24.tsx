import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep24Overlays } from "./components/Ep24Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp24 } from "./three/SceneDirectorEp24";
import ep24Captions from "./data/ep24_captions.json";
import timeline from "./data/ep24_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp24Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp24: React.FC<DarkFinanceEp24Props> = () => {
  const sBox = SCENE_MAP.cashbox_inspect;
  const sRev = SCENE_MAP.contract_reveal;
  const sPunch = SCENE_MAP.punchline;
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#161224" }}>
      <SceneDirectorEp24 />
      <Ep24Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep24Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep24_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep24_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep24_dusk_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sBox.startFrame + 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep24_latch_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep24_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep24_rustle_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
