import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep19Overlays } from "./components/Ep19Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp19 } from "./three/SceneDirectorEp19";
import ep19Captions from "./data/ep19_captions.json";
import timeline from "./data/ep19_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp19Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp19: React.FC<DarkFinanceEp19Props> = () => {
  const sBowl = SCENE_MAP.bowl_serve;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const bowlMid = sBowl.startFrame + Math.round(sBowl.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#161224" }}>
      <SceneDirectorEp19 />
      <Ep19Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep19Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep19_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep19_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep19_dusk_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={bowlMid} durationInFrames={45}>
        <Audio src={staticFile("audio/ep19_spoon_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep19_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 36} durationInFrames={51}>
        <Audio src={staticFile("audio/ep19_vanish_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
