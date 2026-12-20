import React from "react";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { REELS_SAFE_ZONE } from "../lib/safeZone";
import timeline from "../data/ep15_timeline.json";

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

export const Ep15Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const sRev = SCENE_MAP.ledger_reveal;
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const blackoutStart = timeline.totalFrames - 28;
  const showHookPill = frame >= 6 && frame < 110;
  const hookOpacity = showHookPill
    ? interpolate(frame, [6, 18, 94, 110], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const showFinanceCard = frame >= sRev.startFrame + 10 && frame < revMid - 8;
  const cardPop = showFinanceCard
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
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 46%, rgba(8,5,3,0.72) 100%)",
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
              backgroundColor: "rgba(18, 12, 7, 0.90)",
              border: "2px solid #f59e0b",
              borderRadius: 16,
              padding: "13px 24px",
              fontFamily: monoFont,
              fontSize: 27,
              fontWeight: 700,
              color: "#fde68a",
              letterSpacing: 1.3,
              boxShadow: "0 0 24px rgba(245, 158, 11, 0.34)",
            }}
          >
            23:00 WIB • LELANG GUDANG LOT #09
          </div>
        </div>
      )}

      {showFinanceCard && (
        <div
          style={{
            position: "absolute",
            top: REELS_SAFE_ZONE.top,
            left: REELS_SAFE_ZONE.left,
            width: REELS_SAFE_ZONE.cardWidth,
            boxSizing: "border-box",
            scale: String(cardPop),
            backgroundColor: "rgba(18, 12, 8, 0.92)",
            border: "2px solid #d97706",
            borderRadius: 18,
            padding: "16px 24px",
            boxShadow: "0 16px 40px rgba(0,0,0,0.72)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 20,
              color: "#fbbf24",
              letterSpacing: 1.4,
              marginBottom: 10,
            }}
          >
            JEBAKAN AKTA LELANG • PASAL 9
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
                HARGA TEBUS LELANG
              </div>
              <div style={{ fontFamily: sansFont, fontSize: 32, fontWeight: 800, color: "#fde68a" }}>
                Rp 15 Juta
              </div>
            </div>
            <div style={{ flex: 1, textAlign: "right" }}>
              <div style={{ fontFamily: monoFont, fontSize: 18, color: "#fca5a5" }}>
                UTANG ALIHAN WAJIB
              </div>
              <div style={{ fontFamily: sansFont, fontSize: 32, fontWeight: 800, color: "#ef4444" }}>
                Rp 4,8 Miliar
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
