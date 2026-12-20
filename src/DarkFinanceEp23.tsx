import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep23Overlays } from "./components/Ep23Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp23 } from "./three/SceneDirectorEp23";
import ep23Captions from "./data/ep23_captions.json";
import timeline from "./data/ep23_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp23Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp23: React.FC<DarkFinanceEp23Props> = () => {
  const sDisp = SCENE_MAP.dispenser_inspect;
  const sRev = SCENE_MAP.ticket_reveal;
  const sPunch = SCENE_MAP.punchline;
  const dispMid = sDisp.startFrame + Math.round(sDisp.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040d0c" }}>
      <SceneDirectorEp23 />
      <Ep23Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep23Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep23_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep23_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep23_neon_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={dispMid + 12} durationInFrames={48}>
        <Audio src={staticFile("audio/ep23_gate_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep23_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep23_printer_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
