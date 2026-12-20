import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Ep12Overlays } from "./components/Ep12Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp12 } from "./three/SceneDirectorEp12";
import ep12Captions from "./data/ep12_captions.json";
import timeline from "./data/ep12_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp12Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp12: React.FC<DarkFinanceEp12Props> = () => {
  const sSearch = SCENE_MAP.forest_search;
  const sWhisp = SCENE_MAP.whisper_twist;
  const vaultCreakFrame = sSearch.startFrame + Math.round(sSearch.durationFrames * 0.52);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070d18" }}>
      <SceneDirectorEp12 />
      <Ep12Overlays />
      <KaraokeCaptions captions={ep12Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep12_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep12_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={64}>
        <Audio src={staticFile("audio/ep12_kentongan_sfx.wav")} volume={0.68} />
      </Sequence>

      <Sequence from={vaultCreakFrame} durationInFrames={44}>
        <Audio src={staticFile("audio/ep12_vault_creak_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sWhisp.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep12_whisper_swell_sfx.wav")} volume={0.6} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
