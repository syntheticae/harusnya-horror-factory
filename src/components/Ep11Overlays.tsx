import React from "react";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { REELS_SAFE_ZONE } from "../lib/safeZone";
import timeline from "../data/ep11_timeline.json";

const { fontFamily: sansFont } = loadSans("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

const { fontFamily: monoFont } = loadMono("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export const Ep11Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const sRev = SCENE_MAP.evidence_reveal;
  const sPunch = SCENE_MAP.punchline;

  const blackoutStart = timeline.totalFrames - 28;
  const showHookPill = frame >= 6 && frame < 112;
  const hookOpacity = showHookPill
    ? interpolate(frame, [6, 18, 96, 112], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const revMacroStart = sRev.startFrame + Math.round(sRev.durationFrames * 0.42);
  const showCaseBadge = frame >= revMacroStart + 12 && frame < sPunch.startFrame - 8;
  const casePop = showCaseBadge
    ? interpolate(frame, [revMacroStart + 12, revMacroStart + 26], [0.92, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })
    : 1;

  const blackout =
    frame >= blackoutStart
      ? interpolate(frame, [blackoutStart, blackoutStart + 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Soft Nocturnal Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 46%, rgba(4,6,10,0.72) 100%)",
        }}
      />

      {/* SCENE 1: Location & Time Hook Pill (Safe-Zone Top) */}
      {showHookPill && (
        <div
          style={{
            position: "absolute",
            top: REELS_SAFE_ZONE.top,
            left: REELS_SAFE_ZONE.left,
            width: REELS_SAFE_ZONE.cardWidth,
            boxSizing: "border-box",
            display: "flex",
            justifyContent: "center",
            opacity: hookOpacity,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(15, 11, 6, 0.88)",
              border: "2px solid #f59e0b",
              borderRadius: 16,
              padding: "13px 24px",
              fontFamily: monoFont,
              fontSize: 27,
              fontWeight: 700,
              color: "#fde68a",
              letterSpacing: 1.4,
              boxShadow: "0 0 24px rgba(245, 158, 11, 0.35)",
            }}
          >
            23:14 WIB • HALTE KILOMETER 19
          </div>
        </div>
      )}

      {/* SCENE 5B: Clean Archival Evidence Stamp (No Math Card) */}
      {showCaseBadge && (
        <div
          style={{
            position: "absolute",
            top: REELS_SAFE_ZONE.top,
            left: REELS_SAFE_ZONE.left,
            width: REELS_SAFE_ZONE.cardWidth,
            boxSizing: "border-box",
            scale: String(casePop),
            backgroundColor: "rgba(22, 16, 12, 0.9)",
            border: "2px solid #d97706",
            borderRadius: 18,
            padding: "16px 24px",
            boxShadow: "0 16px 40px rgba(0,0,0,0.68)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 20,
              color: "#fbbf24",
              letterSpacing: 1.5,
              marginBottom: 6,
            }}
          >
            ARSIP LONGSOR KM 19 • 14 NOV 2018
          </div>
          <div
            style={{
              fontFamily: sansFont,
              fontSize: 28,
              fontWeight: 800,
              color: "#f8fafc",
            }}
          >
            KORBAN: RATNA SARI — HILANG 8 TAHUN LALU
          </div>
        </div>
      )}

      {/* Smooth Final Blackout */}
      {blackout > 0 && (
        <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${blackout})` }} />
      )}
    </AbsoluteFill>
  );
};
