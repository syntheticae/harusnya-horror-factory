import React from "react";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import timeline from "../data/timeline.json";

const { fontFamily: monoFont } = loadMono("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export const AtmosphereOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const sTrap = SCENE_MAP.trap;
  const sRev = SCENE_MAP.reveal;
  const sPunch = SCENE_MAP.punchline;

  const cctvStart = sTrap.startFrame + 178;
  const cctvEnd = sRev.startFrame + 148;
  const isCctv = frame >= cctvStart && frame < cctvEnd;

  const recBlink = Math.floor((frame - cctvStart) / 12) % 2 === 0;
  const elapsedSec = Math.max(0, Math.floor((frame - cctvStart) / 30));
  const secVal = (8 + elapsedSec).toString().padStart(2, "0");

  // Hard cinematic blackout at very end
  const blackoutOpacity =
    frame >= 1304
      ? interpolate(frame, [1304, 1309], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Brief tension flash cut on dramatic Boss reveal (frame 747)
  const revealFlash =
    frame >= cctvEnd && frame <= cctvEnd + 6
      ? interpolate(frame, [cctvEnd, cctvEnd + 6], [0.45, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Cinematic Dark Edge Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 46%, rgba(4,8,10,0.72) 100%)",
        }}
      />

      {/* CCTV Night-Vision Tint, Scanlines & HUD during Surveillance Shot */}
      {isCctv && (
        <AbsoluteFill>
          <AbsoluteFill
            style={{
              backgroundColor: "rgba(18, 64, 44, 0.24)",
              mixBlendMode: "screen",
            }}
          />
          <AbsoluteFill
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 6px)",
              opacity: 0.45,
            }}
          />
          {/* Corner Brackets (100% inside Reels/Shorts safe zone) */}
          <div
            style={{
              position: "absolute",
              inset: "262px 195px 440px 76px",
              border: "1px solid rgba(132, 245, 185, 0.28)",
              boxShadow: "inset 0 0 40px rgba(0, 0, 0, 0.45)",
            }}
          >
            {/* Top-Left REC Indicator */}
            <div
              style={{
                position: "absolute",
                top: 20,
                left: 24,
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontFamily: monoFont,
                fontSize: 24,
                fontWeight: 700,
                color: "#e6fff2",
                letterSpacing: 2,
                textShadow: "0 2px 10px rgba(0,0,0,0.85)",
              }}
            >
              <span
                style={{
                  width: 15,
                  height: 15,
                  borderRadius: "50%",
                  backgroundColor: recBlink ? "#ff3b4d" : "#551118",
                  boxShadow: recBlink ? "0 0 14px #ff3b4d" : "none",
                }}
              />
              REC
            </div>

            {/* Top-Right Timestamp */}
            <div
              style={{
                position: "absolute",
                top: 20,
                right: 24,
                fontFamily: monoFont,
                fontSize: 22,
                fontWeight: 600,
                color: "#9ef7c8",
                letterSpacing: 1.5,
                textShadow: "0 2px 10px rgba(0,0,0,0.85)",
              }}
            >
              02:14:{secVal} WIB
            </div>

            {/* Top-Left Camera Label right under REC (never collides with captions) */}
            <div
              style={{
                position: "absolute",
                top: 56,
                left: 24,
                fontFamily: monoFont,
                fontSize: 20,
                fontWeight: 600,
                color: "rgba(182, 247, 214, 0.85)",
                letterSpacing: 1.8,
              }}
            >
              CAM-01 // LACI KASIR
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Boss Reveal Transition Flash */}
      {revealFlash > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(255, 226, 175, ${revealFlash})`,
          }}
        />
      )}

      {/* Subtle Final Fade/Cut to Black */}
      {frame >= sPunch.startFrame && blackoutOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(0, 0, 0, ${blackoutOpacity})`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
