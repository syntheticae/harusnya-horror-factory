import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep38Overlays } from "./components/Ep38Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp38 } from "./three/SceneDirectorEp38";
import ep38Captions from "./data/ep38_captions.json";
import timeline from "./data/ep38_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp38Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp38: React.FC<DarkFinanceEp38Props> = () => {
  const sGrind = SCENE_MAP.grinder_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const grindMid = sGrind.startFrame + Math.round(sGrind.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0c0804" }}>
      <SceneDirectorEp38 />
      <Ep38Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep38Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep38_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep38_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep38_jingle_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={grindMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep38_grind_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep38_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep38_lock_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
