import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep31Overlays } from "./components/Ep31Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp31 } from "./three/SceneDirectorEp31";
import ep31Captions from "./data/ep31_captions.json";
import timeline from "./data/ep31_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp31Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp31: React.FC<DarkFinanceEp31Props> = () => {
  const sBooth = SCENE_MAP.booth_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const boothMid = sBooth.startFrame + Math.round(sBooth.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090705" }}>
      <SceneDirectorEp31 />
      <Ep31Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep31Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep31_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep31_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep31_rain_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={boothMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep31_printer_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep31_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep31_static_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
