import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep26Overlays } from "./components/Ep26Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp26 } from "./three/SceneDirectorEp26";
import ep26Captions from "./data/ep26_captions.json";
import timeline from "./data/ep26_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp26Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp26: React.FC<DarkFinanceEp26Props> = () => {
  const sStand = SCENE_MAP.stand_inspect;
  const sRev = SCENE_MAP.note_reveal;
  const sPunch = SCENE_MAP.punchline;
  const standMid = sStand.startFrame + Math.round(sStand.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090705" }}>
      <SceneDirectorEp26 />
      <Ep26Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep26Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep26_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep26_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep26_rain_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={standMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep26_cash_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep26_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep26_thunder_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
