import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Ep07Overlays } from "./components/Ep07Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp07 } from "./three/SceneDirectorEp07";
import ep07Captions from "./data/ep07_captions.json";
import timeline from "./data/ep07_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp07Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp07: React.FC<DarkFinanceEp07Props> = () => {
  const sCut = SCENE_MAP.horror_cutaway;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;
  const stampStart = sFin.endFrame - 68;
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090c" }}>
      <SceneDirectorEp07 />
      <Ep07Overlays />
      <KaraokeCaptions captions={ep07Captions as WordToken[]} />

      {/* Master Narration & Midnight Pharmacy BGM */}
      <Audio src={staticFile("audio/ep07_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep07_bgm.wav")} volume={0.28} />

      {/* 0.0s Barcode/QR Scan Beep + Glitch Pitch Drop */}
      <Sequence from={0} durationInFrames={36}>
        <Audio src={staticFile("audio/ep07_hook_stinger.wav")} volume={0.64} />
      </Sequence>

      {/* Vinyl Peel Crackles + Siphon Vacuum Whoosh */}
      <Sequence from={sCut.startFrame} durationInFrames={65}>
        <Audio src={staticFile("audio/ep07_cutaway_sfx.wav")} volume={0.62} />
      </Sequence>

      {/* Double Error Chime + Static Drop on Forensic Reveal */}
      <Sequence from={sRev.startFrame + 20} durationInFrames={53}>
        <Audio src={staticFile("audio/ep07_sfx_scan_glitch.wav")} volume={0.62} />
      </Sequence>

      {/* Stamp Slam Synced Exactly to Ep07Overlays */}
      <Sequence from={stampStart} durationInFrames={18}>
        <Audio src={staticFile("audio/sfx_stamp_slam.wav")} volume={0.70} />
      </Sequence>

      {/* Punchline Void Flash Sting + Final Blackout Boom */}
      <Sequence from={sPunch.startFrame + 4} durationInFrames={36}>
        <Audio src={staticFile("audio/ep07_hook_stinger.wav")} volume={0.44} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
