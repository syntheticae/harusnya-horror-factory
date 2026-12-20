import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { AtmosphereOverlay } from "./components/AtmosphereOverlay";
import { FinanceMathOverlay } from "./components/FinanceMathOverlay";
import { KaraokeCaptions } from "./components/KaraokeCaptions";
import { SceneDirector } from "./three/SceneDirector";
import timeline from "./data/timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp01Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp01: React.FC<DarkFinanceEp01Props> = () => {
  const sTrap = SCENE_MAP.trap;
  const sRev = SCENE_MAP.reveal;
  const sTwist = SCENE_MAP.twist;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090c" }}>
      {/* Master 3D Diorama Layer */}
      <SceneDirector />

      {/* 2D Vignette, CCTV Night-Vision HUD & Blackout */}
      <AtmosphereOverlay />

      {/* Dark Finance Math & Payslip Breakdown Cards */}
      <FinanceMathOverlay />

      {/* Word-by-Word Karaoke Subtitles (Safe-Zone Positioned) */}
      <KaraokeCaptions />

      {/* Master Narration Track */}
      <Audio src={staticFile("audio/narration.wav")} volume={1.0} />

      {/* Dark Thriller Music Bed */}
      <Audio src={staticFile("audio/bgm_dark_thriller.wav")} volume={0.28} />

      {/* Frame-Synchronized Procedural Sound Effects */}
      <Sequence from={0} durationInFrames={120}>
        <Audio src={staticFile("audio/sfx_fluorescent_buzz.wav")} volume={0.14} />
      </Sequence>

      <Sequence from={4} durationInFrames={23}>
        <Audio src={staticFile("audio/sfx_cash_clink.wav")} volume={0.42} />
      </Sequence>

      <Sequence from={sTrap.startFrame + 109} durationInFrames={17}>
        <Audio src={staticFile("audio/sfx_camera_click.wav")} volume={0.58} />
      </Sequence>

      <Sequence from={sRev.startFrame + 11} durationInFrames={44}>
        <Audio src={staticFile("audio/sfx_door_creak.wav")} volume={0.54} />
      </Sequence>

      <Sequence from={sRev.startFrame + 113} durationInFrames={23}>
        <Audio src={staticFile("audio/sfx_cash_clink.wav")} volume={0.45} />
      </Sequence>

      {/* Riser + Sub-Boom peaking cleanly on frame 747 (Boss low-angle reveal) */}
      <Sequence from={sRev.startFrame + 114} durationInFrames={66}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.62} />
      </Sequence>

      {/* Payslip Stamp Slam at frame 1068 */}
      <Sequence from={sTwist.startFrame + 235} durationInFrames={18}>
        <Audio src={staticFile("audio/sfx_stamp_slam.wav")} volume={0.70} />
      </Sequence>

      {/* Final Fluorescent Flicker + Blackout Sub-Boom */}
      <Sequence from={1225} durationInFrames={79}>
        <Audio src={staticFile("audio/sfx_fluorescent_buzz.wav")} volume={0.22} />
      </Sequence>
      <Sequence from={1270} durationInFrames={62}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
