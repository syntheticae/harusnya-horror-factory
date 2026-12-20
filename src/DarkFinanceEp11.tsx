import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Ep11Overlays } from "./components/Ep11Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp11 } from "./three/SceneDirectorEp11";
import ep11Captions from "./data/ep11_captions.json";
import timeline from "./data/ep11_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp11Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp11: React.FC<DarkFinanceEp11Props> = () => {
  const sRev = SCENE_MAP.evidence_reveal;
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090705" }}>
      <SceneDirectorEp11 />
      <Ep11Overlays />
      <KaraokeCaptions captions={ep11Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep11_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep11_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={42}>
        <Audio src={staticFile("audio/ep11_hook_stinger.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={50}>
        <Audio src={staticFile("audio/ep11_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
