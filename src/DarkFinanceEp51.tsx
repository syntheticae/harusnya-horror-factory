import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep51Overlays } from "./components/Ep51Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp51 } from "./three/SceneDirectorEp51";
import ep51Captions from "./data/ep51_captions.json";
import timeline from "./data/ep51_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp51Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp51: React.FC<DarkFinanceEp51Props> = () => {
  const sInsp = SCENE_MAP.meter_inspect;
  const sRev = SCENE_MAP.token_reveal;
  const sPunch = SCENE_MAP.punchline;
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090705" }}>
      <SceneDirectorEp51 />
      <Ep51Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep51Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep51_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep51_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep51_beep_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={inspectMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep51_keypad_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep51_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 30} durationInFrames={50}>
        <Audio src={staticFile("audio/ep51_breaker_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
