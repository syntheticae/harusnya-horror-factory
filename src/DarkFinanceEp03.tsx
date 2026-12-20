import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Ep03Overlays } from "./components/Ep03Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp03 } from "./three/SceneDirectorEp03";
import ep03Captions from "./data/ep03_captions.json";
import timeline from "./data/ep03_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp03Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp03: React.FC<DarkFinanceEp03Props> = () => {
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090c" }}>
      <SceneDirectorEp03 />
      <Ep03Overlays />
      <KaraokeCaptions captions={ep03Captions as WordToken[]} />

      {/* Master Narration & Pelog-Horror / Thriller Bed */}
      <Audio src={staticFile("audio/ep03_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep03_bgm.wav")} volume={0.28} />

      {/* 0.0s Hook Horror Sting */}
      <Sequence from={0} durationInFrames={35}>
        <Audio src={staticFile("audio/ep03_sfx_hook_sting.wav")} volume={0.62} />
      </Sequence>

      {/* Haunted Balcony Ghost Wail & Cold Wind */}
      <Sequence from={sCut.startFrame} durationInFrames={72}>
        <Audio src={staticFile("audio/ep03_sfx_ghost_wail.wav")} volume={0.56} />
      </Sequence>

      {/* SHM Folder Slide + Urgent Transfer Ping */}
      <Sequence from={sEsc.startFrame + 104} durationInFrames={24}>
        <Audio src={staticFile("audio/ep03_sfx_folder_slide.wav")} volume={0.58} />
      </Sequence>

      {/* BPN Forensic Scanner Alert + Sub Boom */}
      <Sequence from={sRev.startFrame + 36} durationInFrames={57}>
        <Audio src={staticFile("audio/ep03_sfx_bpn_alert.wav")} volume={0.60} />
      </Sequence>

      {/* Stamp Slam in Dark Finance Card */}
      <Sequence from={sFin.startFrame + 195} durationInFrames={18}>
        <Audio src={staticFile("audio/sfx_stamp_slam.wav")} volume={0.70} />
      </Sequence>

      {/* Final Ghost Flash + Blackout Sub-Boom */}
      <Sequence from={sPunch.startFrame + 2} durationInFrames={35}>
        <Audio src={staticFile("audio/ep03_sfx_hook_sting.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
