import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep15Overlays } from "./components/Ep15Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp15 } from "./three/SceneDirectorEp15";
import ep15Captions from "./data/ep15_captions.json";
import timeline from "./data/ep15_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp15Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp15: React.FC<DarkFinanceEp15Props> = () => {
  const sOpen = SCENE_MAP.vault_open;
  const sRev = SCENE_MAP.ledger_reveal;
  const sPunch = SCENE_MAP.punchline;
  const vaultMid = sOpen.startFrame + Math.round(sOpen.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f0a06" }}>
      <SceneDirectorEp15 />
      <Ep15Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep15Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep15_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep15_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={45}>
        <Audio src={staticFile("audio/ep15_gavel_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={vaultMid} durationInFrames={48}>
        <Audio src={staticFile("audio/ep15_vault_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={50}>
        <Audio src={staticFile("audio/ep15_reveal_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 48} durationInFrames={60}>
        <Audio src={staticFile("audio/ep15_shutter_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
