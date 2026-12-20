import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep34Overlays } from "./components/Ep34Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp34 } from "./three/SceneDirectorEp34";
import ep34Captions from "./data/ep34_captions.json";
import timeline from "./data/ep34_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp34Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp34: React.FC<DarkFinanceEp34Props> = () => {
  const sWheel = SCENE_MAP.wheel_inspect;
  const sRev = SCENE_MAP.ticket_reveal;
  const sPunch = SCENE_MAP.punchline;
  const wheelMid = sWheel.startFrame + Math.round(sWheel.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#161224" }}>
      <SceneDirectorEp34 />
      <Ep34Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep34Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep34_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep34_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep34_dusk_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={wheelMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep34_wheel_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep34_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep34_burn_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
