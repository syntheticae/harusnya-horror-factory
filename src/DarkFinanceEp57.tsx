import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep57Overlays } from "./components/Ep57Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp57 } from "./three/SceneDirectorEp57";
import ep57Captions from "./data/ep57_captions.json";
import timeline from "./data/ep57_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp57Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp57: React.FC<DarkFinanceEp57Props> = () => {
  const sInsp = SCENE_MAP.kiosk_inspect;
  const sRev = SCENE_MAP.card_reveal;
  const sPunch = SCENE_MAP.punchline;
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040d0c" }}>
      <SceneDirectorEp57 />
      <Ep57Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep57Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep57_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep57_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep57_ding_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={inspectMid - 10} durationInFrames={48}>
        <Audio src={staticFile("audio/ep57_ticket_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep57_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 30} durationInFrames={50}>
        <Audio src={staticFile("audio/ep57_flicker_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
