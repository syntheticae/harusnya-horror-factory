import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep58Overlays } from "./components/Ep58Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp58 } from "./three/SceneDirectorEp58";
import ep58Captions from "./data/ep58_captions.json";
import timeline from "./data/ep58_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp58Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp58: React.FC<DarkFinanceEp58Props> = () => {
  const sInsp = SCENE_MAP.radio_inspect;
  const sRev = SCENE_MAP.note_reveal;
  const sGhost = SCENE_MAP.ghost_voice;
  const inspectMid = sInsp.startFrame + Math.round(sInsp.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#120b06" }}>
      <SceneDirectorEp58 />
      <Ep58Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep58Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep58_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep58_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep58_tune_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={inspectMid - 10} durationInFrames={48}>
        <Audio src={staticFile("audio/ep58_lid_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep58_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sGhost.startFrame} durationInFrames={50}>
        <Audio src={staticFile("audio/ep58_chime_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
