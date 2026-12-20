import React from "react";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { REELS_SAFE_ZONE } from "../lib/safeZone";
import timeline from "../data/ep12_timeline.json";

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

export const Ep12Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const sVault = SCENE_MAP.vault_reveal;
  const sWhisp = SCENE_MAP.whisper_twist;

  const blackoutStart = timeline.totalFrames - 28;
  const showHookPill = frame >= 6 && frame < 110;
  const hookOpacity = showHookPill
    ? interpolate(frame, [6, 18, 94, 110], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const vaultMacroEnd = sVault.startFrame + Math.round(sVault.durationFrames * 0.56);
  const showLogBadge = frame >= sVault.startFrame + 14 && frame < vaultMacroEnd - 8;
  const logPop = showLogBadge
    ? interpolate(frame, [sVault.startFrame + 14, sVault.startFrame + 28], [0.92, 1], {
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

  // Subtle moonlight frost tint during whisper scene (never a harsh strobe)
  const inWhisp = frame >= sWhisp.startFrame && frame < SCENE_MAP.punchline.startFrame;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(4,8,16,0.74) 100%)",
        }}
      />

      {inWhisp && (
        <AbsoluteFill style={{ backgroundColor: "rgba(125, 211, 252, 0.06)" }} />
      )}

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
              backgroundColor: "rgba(7, 13, 24, 0.88)",
              border: "2px solid #7dd3fc",
              borderRadius: 16,
              padding: "13px 24px",
              fontFamily: monoFont,
              fontSize: 27,
              fontWeight: 700,
              color: "#e0f2fe",
              letterSpacing: 1.4,
              boxShadow: "0 0 24px rgba(125, 211, 252, 0.32)",
            }}
          >
            02:00 WIB • POS RONDA UJUNG HUTAN
          </div>
        </div>
      )}

      {showLogBadge && (
        <div
          style={{
            position: "absolute",
            top: REELS_SAFE_ZONE.top,
            left: REELS_SAFE_ZONE.left,
            width: REELS_SAFE_ZONE.cardWidth,
            boxSizing: "border-box",
            scale: String(logPop),
            backgroundColor: "rgba(9, 15, 28, 0.9)",
            border: "2px solid #7dd3fc",
            borderRadius: 18,
            padding: "16px 24px",
            boxShadow: "0 16px 40px rgba(0,0,0,0.68)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 20,
              color: "#7dd3fc",
              letterSpacing: 1.5,
              marginBottom: 6,
            }}
          >
            BUKU RONDA • 02/12 – MALAM INI
          </div>
          <div
            style={{
              fontFamily: sansFont,
              fontSize: 28,
              fontWeight: 800,
              color: "#f8fafc",
            }}
          >
            PENJAGA TERCATAT: DAMAR (TULISAN SENDIRI)
          </div>
        </div>
      )}

      {blackout > 0 && (
        <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${blackout})` }} />
      )}
    </AbsoluteFill>
  );
};
