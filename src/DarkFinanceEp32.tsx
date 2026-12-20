import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep32Overlays } from "./components/Ep32Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp32 } from "./three/SceneDirectorEp32";
import ep32Captions from "./data/ep32_captions.json";
import timeline from "./data/ep32_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp32Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp32: React.FC<DarkFinanceEp32Props> = () => {
  const sScale = SCENE_MAP.scale_inspect;
  const sRev = SCENE_MAP.slip_reveal;
  const sPunch = SCENE_MAP.punchline;
  const scaleMid = sScale.startFrame + Math.round(sScale.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040d0c" }}>
      <SceneDirectorEp32 />
      <Ep32Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep32Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep32_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep32_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep32_yard_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={scaleMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep32_scale_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep32_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep32_chain_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
