import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep39Overlays } from "./components/Ep39Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp39 } from "./three/SceneDirectorEp39";
import ep39Captions from "./data/ep39_captions.json";
import timeline from "./data/ep39_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp39Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp39: React.FC<DarkFinanceEp39Props> = () => {
  const sReel = SCENE_MAP.reel_inspect;
  const sRev = SCENE_MAP.coupon_reveal;
  const sPunch = SCENE_MAP.punchline;
  const reelMid = sReel.startFrame + Math.round(sReel.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#080510" }}>
      <SceneDirectorEp39 />
      <Ep39Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep39Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep39_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep39_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep39_splash_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={reelMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep39_reel_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep39_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep39_plunge_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
