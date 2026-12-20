import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep44Overlays } from "./components/Ep44Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp44 } from "./three/SceneDirectorEp44";
import ep44Captions from "./data/ep44_captions.json";
import timeline from "./data/ep44_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp44Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp44: React.FC<DarkFinanceEp44Props> = () => {
  const sWheel = SCENE_MAP.wheel_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const wheelMid = sWheel.startFrame + Math.round(sWheel.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#161224" }}>
      <SceneDirectorEp44 />
      <Ep44Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep44Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep44_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep44_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep44_hammer_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={wheelMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep44_buff_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep44_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep44_drop_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
