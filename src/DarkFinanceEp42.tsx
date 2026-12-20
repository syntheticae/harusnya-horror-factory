import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BrandLogoOverlay } from "./components/BrandLogoOverlay";
import { Ep42Overlays } from "./components/Ep42Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp42 } from "./three/SceneDirectorEp42";
import ep42Captions from "./data/ep42_captions.json";
import timeline from "./data/ep42_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp42Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp42: React.FC<DarkFinanceEp42Props> = () => {
  const sMill = SCENE_MAP.mill_inspect;
  const sRev = SCENE_MAP.voucher_reveal;
  const sPunch = SCENE_MAP.punchline;
  const millMid = sMill.startFrame + Math.round(sMill.durationFrames * 0.5);
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040d0c" }}>
      <SceneDirectorEp42 />
      <Ep42Overlays />
      <BrandLogoOverlay fadeOutStartFrame={timeline.totalFrames - 28} />
      <KaraokeCaptions captions={ep42Captions as WordToken[]} />

      <Audio src={staticFile("audio/ep42_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep42_bgm.wav")} volume={0.3} />

      <Sequence from={0} durationInFrames={51}>
        <Audio src={staticFile("audio/ep42_neon_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={millMid - 8} durationInFrames={48}>
        <Audio src={staticFile("audio/ep42_mill_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={sRev.startFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/ep42_reveal_sfx.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={sPunch.startFrame + 38} durationInFrames={50}>
        <Audio src={staticFile("audio/ep42_shutter_sfx.wav")} volume={0.64} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
