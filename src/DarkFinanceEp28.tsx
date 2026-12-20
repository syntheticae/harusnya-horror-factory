import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep28Overlays } from "./components/Ep28Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp28 } from "./three/SceneDirectorEp28";
import ep28Captions from "./data/ep28_captions.json";
import timeline from "./data/ep28_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp28Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp28: React.FC<DarkFinanceEp28Props> = () => {
  const sLock = SCENE_MAP.locker_inspect;
  const sRev = SCENE_MAP.ticket_reveal;
  const sPunch = SCENE_MAP.punchline;
  const lockMid = sLock.startFrame + Math.round(sLock.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040d0c" }}>
      <SceneDirectorEp28 />
      <Ep28Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep28Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep28_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep28_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep28_hum_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={lockMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep28_locker_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep28_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep28_slam_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
