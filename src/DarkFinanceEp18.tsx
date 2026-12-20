import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep18Overlays } from "./components/Ep18Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp18 } from "./three/SceneDirectorEp18";
import ep18Captions from "./data/ep18_captions.json";
import timeline from "./data/ep18_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp18Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp18: React.FC<DarkFinanceEp18Props> = () => {
  const sDock = SCENE_MAP.dock_inspect;
  const sRev = SCENE_MAP.manifest_reveal;
  const sPunch = SCENE_MAP.punchline;
  const inspMid = sDock.startFrame + Math.round(sDock.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040d0c" }}>
      <SceneDirectorEp18 />
      <Ep18Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep18Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep18_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep18_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep18_neon_sfx.wav")} volume={0.6} />
      </Sequence>

      <Sequence from={inspMid - 12} durationInFrames={45}>
        <Audio src={staticFile("audio/ep18_knock_sfx.wav")} volume={0.64} />
      </Sequence>

      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep18_reveal_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={sPunch.startFrame + 40} durationInFrames={52}>
        <Audio src={staticFile("audio/ep18_gate_sfx.wav")} volume={0.62} />
      </Sequence>

      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
