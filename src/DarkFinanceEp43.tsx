import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep43Overlays } from "./components/Ep43Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp43 } from "./three/SceneDirectorEp43";
import ep43Captions from "./data/ep43_captions.json";
import timeline from "./data/ep43_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp43Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp43: React.FC<DarkFinanceEp43Props> = () => {
  const sWheel = SCENE_MAP.wheel_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const wheelMid = sWheel.startFrame + Math.round(sWheel.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f0a06" }}>
      <SceneDirectorEp43 />
      <Ep43Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep43Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep43_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep43_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep43_bulb_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={wheelMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep43_sew_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep43_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep43_drop_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
