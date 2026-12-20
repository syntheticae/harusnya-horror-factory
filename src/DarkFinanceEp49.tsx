import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep49Overlays } from "./components/Ep49Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp49 } from "./three/SceneDirectorEp49";
import ep49Captions from "./data/ep49_captions.json";
import timeline from "./data/ep49_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp49Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp49: React.FC<DarkFinanceEp49Props> = () => {
  const sKeys = SCENE_MAP.keys_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const keysMid = sKeys.startFrame + Math.round(sKeys.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#100816" }}>
      <SceneDirectorEp49 />
      <Ep49Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep49Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep49_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep49_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep49_dusk_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={keysMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep49_keys_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep49_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep49_drop_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
