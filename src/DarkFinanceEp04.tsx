import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Ep04Overlays } from "./components/Ep04Overlays";
import { KaraokeCaptions, WordToken } from "./components/KaraokeCaptions";
import { SceneDirectorEp04 } from "./three/SceneDirectorEp04";
import ep04Captions from "./data/ep04_captions.json";
import timeline from "./data/ep04_timeline.json";

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export type DarkFinanceEp04Props = {
  readonly episodeCode: string;
  readonly title: string;
};

export const DarkFinanceEp04: React.FC<DarkFinanceEp04Props> = () => {
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;
  const twistBoomFrame = timeline.totalFrames - 59;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090c" }}>
      <SceneDirectorEp04 />
      <Ep04Overlays />
      <KaraokeCaptions captions={ep04Captions as WordToken[]} />

      {/* Master Narration & Digital-Thriller Heartbeat Bed */}
      <Audio src={staticFile("audio/ep04_narration.wav")} volume={1.0} />
      <Audio src={staticFile("audio/ep04_bgm.wav")} volume={0.28} />

      {/* 0.0s Phone Vibrate + Notification Sting */}
      <Sequence from={0} durationInFrames={36}>
        <Audio src={staticFile("audio/ep04_sfx_phone_sting.wav")} volume={0.62} />
      </Sequence>

      {/* 3 Heavy Hollow Door Knocks + Cold Phone Whisper */}
      <Sequence from={sCut.startFrame} durationInFrames={69}>
        <Audio src={staticFile("audio/ep04_sfx_door_knocks.wav")} volume={0.60} />
      </Sequence>

      {/* Ominous Transfer Send Click-Chime */}
      <Sequence from={sEsc.startFrame + 132} durationInFrames={24}>
        <Audio src={staticFile("audio/ep04_sfx_transfer_send.wav")} volume={0.58} />
      </Sequence>

      {/* Bank Block Digital Alarm + Deep Realization Boom */}
      <Sequence from={sRev.startFrame + 28} durationInFrames={57}>
        <Audio src={staticFile("audio/ep04_sfx_block_alarm.wav")} volume={0.60} />
      </Sequence>

      {/* Stamp Slam in Dark Finance Card */}
      <Sequence from={sFin.startFrame + 188} durationInFrames={18}>
        <Audio src={staticFile("audio/sfx_stamp_slam.wav")} volume={0.70} />
      </Sequence>

      {/* Final Shadow Lunge + Blackout Sub-Boom */}
      <Sequence from={sPunch.startFrame + 2} durationInFrames={36}>
        <Audio src={staticFile("audio/ep04_sfx_phone_sting.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={twistBoomFrame} durationInFrames={59}>
        <Audio src={staticFile("audio/sfx_twist_boom.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
