import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep33Overlays } from "./components/Ep33Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp33 } from "./three/SceneDirectorEp33";
import ep33Captions from "./data/ep33_captions.json";
import timeline from "./data/ep33_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp33Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp33: React.FC<DarkFinanceEp33Props> = () => {
  const sTimb = SCENE_MAP.timber_inspect;
  const sRev = SCENE_MAP.permit_reveal;
  const sPunch = SCENE_MAP.punchline;
  const timberMid = sTimb.startFrame + Math.round(sTimb.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f0a06" }}>
      <SceneDirectorEp33 />
      <Ep33Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep33Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep33_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep33_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep33_forest_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={timberMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep33_crack_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep33_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep33_vanish_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
