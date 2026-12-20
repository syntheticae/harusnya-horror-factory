import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Ep08Overlays } from "./components/Ep08Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp08 } from "./three/SceneDirectorEp08";
import ep08Captions from "./data/ep08_captions.json";
import timeline from "./data/ep08_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp08Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp08: React.FC<DarkFinanceEp08Props> = () => {
  const sCut = SCENE_MAP.horror_cutaway;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;
  const stampStart = sFin.endFrame - 66;
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090c" }}>
      <SceneDirectorEp08 />
      <Ep08Overlays />
      <KaraokeCaptions captions={ep08Captions as WordToken[]} />

      {/* Master Narration & Velvet-Forge Drone BGM */}
      <Audio src={staticFile("audio/ep08_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep08_bgm.wav")} volume={0.28} />

      {/* 0.0s Magnetic Snap-Clack + Ring + Sub-Drop */}
      <Sequence from={0} durationInFrames={38}>
        <Audio src={staticFile("audio/ep08_hook_stinger.wav")} volume={0.64} />
      </Sequence>

      {/* Gold Foil Crack + Iron Grind + Forge Rumble */}
      <Sequence from={sCut.startFrame} durationInFrames={65}>
        <Audio src={staticFile("audio/ep08_cutaway_sfx.wav")} volume={0.62} />
      </Sequence>

      {/* Blister Split Crack + Magnetic Clank on Forensic Reveal */}
      <Sequence from={sRev.startFrame + 20} durationInFrames={53}>
        <Audio src={staticFile("audio/ep08_sfx_crack.wav")} volume={0.62} />
      </Sequence>

      {/* Stamp Slam Synced Exactly to Ep08Overlays */}
      <Sequence from={stampStart} durationInFrames={18}>
        <Audio src={staticFile("audio/sfx_stamp_slam.wav")} volume={0.70} />
      </Sequence>

      {/* Punchline Shadow Forge Sting + Final Blackout Boom */}
      <Sequence from={sPunch.startFrame + 4} durationInFrames={38}>
        <Audio src={staticFile("audio/ep08_hook_stinger.wav")} volume={0.44} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
