import React from "react";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { REELS_SAFE_ZONE } from "../lib/safeZone";
import timeline from "../data/ep13_timeline.json";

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

export const Ep13Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const sRev = SCENE_MAP.ticket_reveal;
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const blackoutStart = timeline.totalFrames - 28;
  const showHookPill = frame >= 6 && frame < 110;
  const hookOpacity = showHookPill
    ? interpolate(frame, [6, 18, 94, 110], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const showTicketBadge = frame >= sRev.startFrame + 12 && frame < revMid - 8;
  const badgePop = showTicketBadge
    ? interpolate(frame, [sRev.startFrame + 12, sRev.startFrame + 26], [0.92, 1], {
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
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 46%, rgba(3,10,10,0.74) 100%)",
        }}
      />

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
              backgroundColor: "rgba(4, 15, 14, 0.88)",
              border: "2px solid #5eead4",
              borderRadius: 16,
              padding: "13px 24px",
              fontFamily: monoFont,
              fontSize: 27,
              fontWeight: 700,
              color: "#ccfbf1",
              letterSpacing: 1.4,
              boxShadow: "0 0 24px rgba(94, 234, 212, 0.32)",
            }}
          >
            23:48 WIB • PERON STASIUN AKHIR
          </div>
        </div>
      )}

      {showTicketBadge && (
        <div
          style={{
            position: "absolute",
            top: REELS_SAFE_ZONE.top,
            left: REELS_SAFE_ZONE.left,
            width: REELS_SAFE_ZONE.cardWidth,
            boxSizing: "border-box",
            scale: String(badgePop),
            backgroundColor: "rgba(6, 18, 17, 0.9)",
            border: "2px solid #14b8a6",
            borderRadius: 18,
            padding: "16px 24px",
            boxShadow: "0 16px 40px rgba(0,0,0,0.68)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 20,
              color: "#5eead4",
              letterSpacing: 1.5,
              marginBottom: 6,
            }}
          >
            ARSIP ANJLOK • 11 DES 2014
          </div>
          <div
            style={{
              fontFamily: sansFont,
              fontSize: 28,
              fontWeight: 800,
              color: "#f8fafc",
            }}
          >
            GERBONG 04 — TIDAK BEROPERASI 12 TAHUN
          </div>
        </div>
      )}

      {blackout > 0 && (
        <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${blackout})` }} />
      )}
    </AbsoluteFill>
  );
};
