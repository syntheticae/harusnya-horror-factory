import React from "react";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { REELS_SAFE_ZONE } from "../lib/safeZone";
import timeline from "../data/ep16_timeline.json";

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

export const Ep16Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const sRev = SCENE_MAP.deed_reveal;
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const blackoutStart = timeline.totalFrames - 28;
  const showHookPill = frame >= 6 && frame < 110;
  const hookOpacity = showHookPill
    ? interpolate(frame, [6, 18, 94, 110], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const showAnomalyCard = frame >= sRev.startFrame + 10 && frame < revMid - 8;
  const cardPop = showAnomalyCard
    ? interpolate(frame, [sRev.startFrame + 10, sRev.startFrame + 24], [0.92, 1], {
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
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 46%, rgba(4,9,18,0.74) 100%)",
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
              backgroundColor: "rgba(7, 13, 24, 0.90)",
              border: "2px solid #7dd3fc",
              borderRadius: 16,
              padding: "13px 24px",
              fontFamily: monoFont,
              fontSize: 27,
              fontWeight: 700,
              color: "#e0f2fe",
              letterSpacing: 1.3,
              boxShadow: "0 0 24px rgba(125, 211, 252, 0.32)",
            }}
          >
            KAVLING 1.000 M² • RP 40 JUTA
          </div>
        </div>
      )}

      {showAnomalyCard && (
        <div
          style={{
            position: "absolute",
            top: REELS_SAFE_ZONE.top,
            left: REELS_SAFE_ZONE.left,
            width: REELS_SAFE_ZONE.cardWidth,
            boxSizing: "border-box",
            scale: String(cardPop),
            backgroundColor: "rgba(9, 16, 29, 0.92)",
            border: "2px solid #38bdf8",
            borderRadius: 18,
            padding: "16px 24px",
            boxShadow: "0 16px 40px rgba(0,0,0,0.72)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 20,
              color: "#7dd3fc",
              letterSpacing: 1.4,
              marginBottom: 10,
            }}
          >
            ANOMALI HARGA PASAR • DISKON 98%
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: monoFont, fontSize: 18, color: "#cbd5e1" }}>
                PASAR SEKITAR
              </div>
              <div style={{ fontFamily: sansFont, fontSize: 32, fontWeight: 800, color: "#bae6fd" }}>
                Rp 2 Miliar
              </div>
            </div>
            <div style={{ flex: 1, textAlign: "right" }}>
              <div style={{ fontFamily: monoFont, fontSize: 18, color: "#fca5a5" }}>
                TERJUAL 6X / HARI KE-7
              </div>
              <div style={{ fontFamily: sansFont, fontSize: 32, fontWeight: 800, color: "#ef4444" }}>
                Rp 40 Juta
              </div>
            </div>
          </div>
        </div>
      )}

      {blackout > 0 && (
        <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${blackout})` }} />
      )}
    </AbsoluteFill>
  );
};
