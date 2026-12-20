import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep48Overlays } from "./components/Ep48Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp48 } from "./three/SceneDirectorEp48";
import ep48Captions from "./data/ep48_captions.json";
import timeline from "./data/ep48_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp48Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp48: React.FC<DarkFinanceEp48Props> = () => {
  const sCam = SCENE_MAP.camera_inspect;
  const sRev = SCENE_MAP.receipt_reveal;
  const sPunch = SCENE_MAP.punchline;
  const camMid = sCam.startFrame + Math.round(sCam.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0e0a06" }}>
      <SceneDirectorEp48 />
      <Ep48Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep48Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep48_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep48_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep48_alley_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={camMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep48_camera_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep48_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep48_drop_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
