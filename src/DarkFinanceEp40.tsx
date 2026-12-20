import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep40Overlays } from "./components/Ep40Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp40 } from "./three/SceneDirectorEp40";
import ep40Captions from "./data/ep40_captions.json";
import timeline from "./data/ep40_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp40Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp40: React.FC<DarkFinanceEp40Props> = () => {
  const sReel = SCENE_MAP.reel_inspect;
  const sRev = SCENE_MAP.ticket_reveal;
  const sPunch = SCENE_MAP.punchline;
  const reelMid = sReel.startFrame + Math.round(sReel.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040912" }}>
      <SceneDirectorEp40 />
      <Ep40Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep40Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep40_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep40_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep40_projector_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={reelMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep40_reel_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep40_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep40_snap_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
