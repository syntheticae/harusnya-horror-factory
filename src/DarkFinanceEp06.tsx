import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Ep06Overlays } from "./components/Ep06Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp06 } from "./three/SceneDirectorEp06";
import ep06Captions from "./data/ep06_captions.json";
import timeline from "./data/ep06_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp06Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp06: React.FC<DarkFinanceEp06Props> = () => {
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090c" }}>
      <SceneDirectorEp06 />
      <Ep06Overlays />
      <KaraokeCaptions captions={ep06Captions as WordToken[]} />

      {/* Master Narration & 3 AM Digital Static Bed */}
      <Audio src={staticFile("audio/ep06_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep06_bgm.wav")} volume={0.28} />

      {/* 0.0s Uncanny Double WhatsApp Chime + Digital Glitch Drop */}
      <Sequence from={0} durationInFrames={38}>
        <Audio src={staticFile("audio/ep06_sfx_wa_glitch.wav")} volume={0.62} />
      </Sequence>

      {/* Rapid Phantom Screen Taps + Data Static Sweep */}
      <Sequence from={sCut.startFrame} durationInFrames={63}>
        <Audio src={staticFile("audio/ep06_sfx_ghost_taps.wav")} volume={0.60} />
      </Sequence>

      {/* Ominous Soft Install Click */}
      <Sequence from={sEsc.startFrame + 130} durationInFrames={26}>
        <Audio src={staticFile("audio/ep06_sfx_install_click.wav")} volume={0.58} />
      </Sequence>

      {/* Urgent Triple SMS OTP Ping + Deep Realization Drop */}
      <Sequence from={sRev.startFrame + 24} durationInFrames={57}>
        <Audio src={staticFile("audio/ep06_sfx_otp_drain.wav")} volume={0.62} />
      </Sequence>

      {/* Stamp Slam in Dark Finance Card */}
      <Sequence from={sFin.startFrame + 165} durationInFrames={18}>
        <Audio src={staticFile("audio/sfx_stamp_slam.wav")} volume={0.70} />
      </Sequence>

      {/* Punchline Puppet Lunge Sting + Final Blackout Boom */}
      <Sequence from={sPunch.startFrame + 4} durationInFrames={38}>
        <Audio src={staticFile("audio/ep06_sfx_wa_glitch.wav")} volume={0.44} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
