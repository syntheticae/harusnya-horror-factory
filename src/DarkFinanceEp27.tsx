import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep27Overlays } from "./components/Ep27Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp27 } from "./three/SceneDirectorEp27";
import ep27Captions from "./data/ep27_captions.json";
import timeline from "./data/ep27_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp27Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp27: React.FC<DarkFinanceEp27Props> = () => {
  const sScale = SCENE_MAP.scale_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const scaleMid = sScale.startFrame + Math.round(sScale.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f0a06" }}>
      <SceneDirectorEp27 />
      <Ep27Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep27Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep27_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep27_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep27_market_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={scaleMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep27_scale_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep27_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep27_sack_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
