import React from "react";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { REELS_SAFE_ZONE } from "../lib/safeZone";
import timeline from "../data/ep47_timeline.json";

const { fontFamily: sansFont } = loadSans("normal", { weights: ["700", "800"], subsets: ["latin"] });
const { fontFamily: monoFont } = loadMono("normal", { weights: ["700"], subsets: ["latin"] });

const SCENE_MAP = Object.fromEntries(
  timeline.scenes.map((s) => [s.id, s])
) as Record<string, (typeof timeline.scenes)[number]>;

export const Ep47Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const sRev = SCENE_MAP.receipt_reveal;
  const revMid = sRev.startFrame + Math.round(sRev.durationFrames * 0.52);

  const blackoutStart = timeline.totalFrames - 28;
  const showHookPill = frame >= 6 && frame < 110;
  const hookOpacity = showHookPill
    ? interpolate(frame, [6, 18, 94, 110], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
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
          background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 46%, rgba(6,14,18,0.78) 100%)",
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
              backgroundColor: "rgba(6, 22, 25, 0.90)",
              border: "2px solid #14b8a6",
              borderRadius: 16,
              padding: "13px 24px",
              fontFamily: monoFont,
              fontSize: 24,
              fontWeight: 700,
              color: "#ccfbf1",
              letterSpacing: 1.1,
              boxShadow: "0 0 24px rgba(20, 184, 166, 0.32)",
            }}
          >
            00:30 WIB • STEMPEL KILAT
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
            backgroundColor: "rgba(6, 22, 25, 0.92)",
            border: "2px solid #14b8a6",
            borderRadius: 18,
            padding: "16px 24px",
            boxShadow: "0 16px 40px rgba(0,0,0,0.72)",
          }}
        >
          <div style={{ fontFamily: monoFont, fontSize: 20, color: "#2dd4bf", letterSpacing: 1.4, marginBottom: 10 }}>
            AKTA PELUNASAN ARWAH
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: monoFont, fontSize: 18, color: "#cbd5e1" }}>BIAYA CAP</div>
              <div style={{ fontFamily: sansFont, fontSize: 29, fontWeight: 800, color: "#ccfbf1" }}>
                Rp 5.000
              </div>
            </div>
            <div style={{ flex: 1, textAlign: "right" }}>
              <div style={{ fontFamily: monoFont, fontSize: 18, color: "#fca5a5" }}>BEBAS UTANG</div>
              <div style={{ fontFamily: sansFont, fontSize: 29, fontWeight: 800, color: "#ef4444" }}>
                Rp 60.000.000
              </div>
            </div>
          </div>
        </div>
      )}

      {blackout > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${blackout})` }} />}
    </AbsoluteFill>
  );
};
