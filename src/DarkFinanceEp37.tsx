import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep37Overlays } from "./components/Ep37Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp37 } from "./three/SceneDirectorEp37";
import ep37Captions from "./data/ep37_captions.json";
import timeline from "./data/ep37_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp37Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp37: React.FC<DarkFinanceEp37Props> = () => {
  const sDrum = SCENE_MAP.drum_inspect;
  const sRev = SCENE_MAP.ticket_reveal;
  const sPunch = SCENE_MAP.punchline;
  const drumMid = sDrum.startFrame + Math.round(sDrum.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040d0c" }}>
      <SceneDirectorEp37 />
      <Ep37Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep37Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep37_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep37_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep37_neon_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={drumMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep37_spin_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep37_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep37_short_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
