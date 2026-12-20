import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Ep02Overlays } from "./components/Ep02Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp02 } from "./three/SceneDirectorEp02";
import ep02Captions from "./data/ep02_captions.json";
import timeline from "./data/ep02_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp02Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp02: React.FC<DarkFinanceEp02Props> = () => {
  const sTuyul = SCENE_MAP.tuyul_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sUv = SCENE_MAP.uv_reveal;
  const sPunch = SCENE_MAP.punchline;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090c" }}>
      <SceneDirectorEp02 />
      <Ep02Overlays />
      <KaraokeCaptions captions={ep02Captions as WordToken[]} />

      {/* Master Narration & Horror/Thriller Music Bed */}
      <Audio src={staticFile("audio/ep02_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep02_bgm.wav")} volume={0.28} />

      {/* 0.0s Hook Horror Sting */}
      <Sequence from={0} durationInFrames={33}>
        <Audio src={staticFile("audio/ep02_sfx_hook_sting.wav")} volume={0.62} />
      </Sequence>

      {/* Tuyul Cutaway Whisper + Creepy Chime */}
      <Sequence from={sTuyul.startFrame} durationInFrames={66}>
        <Audio src={staticFile("audio/ep02_sfx_tuyul_whisper.wav")} volume={0.55} />
      </Sequence>

      {/* Banknote Slide across 24H Counter */}
      <Sequence from={sEsc.startFrame + 92} durationInFrames={20}>
        <Audio src={staticFile("audio/ep02_sfx_bill_slide.wav")} volume={0.58} />
      </Sequence>

      {/* UV Scanner Switch + Sweeping Violet Hum */}
      <Sequence from={sUv.startFrame + 38} durationInFrames={54}>
        <Audio src={staticFile("audio/ep02_sfx_uv_hum.wav")} volume={0.60} />
      </Sequence>

      {/* Serial Match Alert Sub-Boom on XKA 882419 Reveal */}
      <Sequence from={sUv.startFrame + 44} durationInFrames={57}>
        <Audio src={staticFile("audio/ep02_sfx_alert_boom.wav")} volume={0.58} />
      </Sequence>

      {/* Stamp Slam in Dark Finance Card */}
      <Sequence from={SCENE_MAP.dark_finance.startFrame + 215} durationInFrames={18}>
        <Audio src={staticFile("audio/sfx_stamp_slam.wav")} volume={0.70} />
      </Sequence>

      {/* Final Tuyul Flash + Blackout Sub-Boom */}
      <Sequence from={sPunch.startFrame + 2} durationInFrames={33}>
        <Audio src={staticFile("audio/ep02_sfx_hook_sting.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={1278} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
