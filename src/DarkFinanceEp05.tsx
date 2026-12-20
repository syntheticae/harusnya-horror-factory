import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Ep05Overlays } from "./components/Ep05Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp05 } from "./three/SceneDirectorEp05";
import ep05Captions from "./data/ep05_captions.json";
import timeline from "./data/ep05_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp05Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp05: React.FC<DarkFinanceEp05Props> = () => {
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090e" }}>
      <SceneDirectorEp05 />
      <Ep05Overlays />
      <KaraokeCaptions captions={ep05Captions as WordToken[]} />

      {/* Master Narration & Cold ATM Booth Drone */}
      <Audio src={staticFile("audio/ep05_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep05_bgm.wav")} volume={0.28} />

      {/* 0.0s Card Jam Whir + Error Beep + Flicker Zap */}
      <Sequence from={0} durationInFrames={39}>
        <Audio src={staticFile("audio/ep05_sfx_atm_swallow.wav")} volume={0.62} />
      </Sequence>

      {/* 3 Cold Wet Glass Taps + Pinhole Camera Lens Whine */}
      <Sequence from={sCut.startFrame} durationInFrames={63}>
        <Audio src={staticFile("audio/ep05_sfx_glass_tap.wav")} volume={0.60} />
      </Sequence>

      {/* Rushed Keypad PIN Beeps & Call Drop */}
      <Sequence from={sEsc.startFrame + 142} durationInFrames={36}>
        <Audio src={staticFile("audio/ep05_sfx_keypad_beep.wav")} volume={0.56} />
      </Sequence>

      {/* Bank SMS Drain Alarm + Deep Realization Boom */}
      <Sequence from={sRev.startFrame + 24} durationInFrames={57}>
        <Audio src={staticFile("audio/ep05_sfx_drain_alarm.wav")} volume={0.62} />
      </Sequence>

      {/* Stamp Slam in Dark Finance Card */}
      <Sequence from={sFin.startFrame + 148} durationInFrames={18}>
        <Audio src={staticFile("audio/sfx_stamp_slam.wav")} volume={0.70} />
      </Sequence>

      {/* Punchline Ghost Flash Sting + Final Blackout Boom */}
      <Sequence from={sPunch.startFrame + 4} durationInFrames={39}>
        <Audio src={staticFile("audio/ep05_sfx_atm_swallow.wav")} volume={0.44} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
