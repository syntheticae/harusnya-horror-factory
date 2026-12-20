import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep35Overlays } from "./components/Ep35Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp35 } from "./three/SceneDirectorEp35";
import ep35Captions from "./data/ep35_captions.json";
import timeline from "./data/ep35_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp35Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp35: React.FC<DarkFinanceEp35Props> = () => {
  const sToll = SCENE_MAP.toll_inspect;
  const sRev = SCENE_MAP.voucher_reveal;
  const sPunch = SCENE_MAP.punchline;
  const tollMid = sToll.startFrame + Math.round(sToll.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070d18" }}>
      <SceneDirectorEp35 />
      <Ep35Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep35Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep35_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep35_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep35_river_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={tollMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep35_gate_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep35_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep35_splash_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
