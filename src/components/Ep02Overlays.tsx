import React from "react";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { REELS_SAFE_ZONE } from "../lib/safeZone";
import timeline from "../data/ep02_timeline.json";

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

export const Ep02Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const sHook = SCENE_MAP.hook;
  const sTuyul = SCENE_MAP.tuyul_cutaway;
  const sUv = SCENE_MAP.uv_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;

  // 1. Opening Hook Alert Banner (0..120)
  const showHookPill = frame >= 4 && frame < 122;
  const hookPulse = 0.85 + Math.sin(frame * 0.4) * 0.15;

  // 2. Horror Glitch Flash on Tuyul Hook (frames 22..28) and Punchline Flash (frames 1150..1158)
  const isHorrorFlash =
    (frame >= 22 && frame <= 26) ||
    (frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14);

  // 3. UV Serial Match Alert Card (when scanner reveals XKA 882419)
  const showUvBadge = frame >= sUv.startFrame + 72 && frame < sFin.startFrame - 6;
  const uvPop = showUvBadge
    ? interpolate(frame, [sUv.startFrame + 72, sUv.startFrame + 86], [0.9, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })
    : 1;

  // 4. Dark Finance Scam Breakdown Card (Scene 5)
  const showScamCard = frame >= sFin.startFrame + 14 && frame < sPunch.startFrame - 8;
  const scamOpacity = showScamCard
    ? interpolate(
        frame,
        [sFin.startFrame + 14, sFin.startFrame + 26, sPunch.startFrame - 18, sPunch.startFrame - 8],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 0;
  const showProfit = frame >= sFin.startFrame + 125;
  const showStamp = frame >= sFin.startFrame + 215;
  const stampScale = showStamp
    ? interpolate(frame, [sFin.startFrame + 215, sFin.startFrame + 226], [2.2, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })
    : 2.2;

  // 5. Final Hard Blackout (frame >= 1310)
  const blackout =
    frame >= 1310
      ? interpolate(frame, [1310, 1315], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 44%, rgba(3,6,9,0.74) 100%)",
        }}
      />

      {/* Tuyul Horror Vignette & Flash Tint */}
      {(frame >= sTuyul.startFrame && frame < SCENE_MAP.escalation.startFrame) && (
        <AbsoluteFill
          style={{
            backgroundColor: "rgba(12, 48, 42, 0.16)",
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 2px, transparent 2px, transparent 5px)",
          }}
        />
      )}
      {isHorrorFlash && (
        <AbsoluteFill style={{ backgroundColor: "rgba(165, 243, 252, 0.16)" }} />
      )}

      {/* SCENE 1: HOOK PATTERN-INTERRUPT BADGE */}
      {showHookPill && (
        <div
          style={{
            position: "absolute",
            top: REELS_SAFE_ZONE.top,
            left: REELS_SAFE_ZONE.left,
            width: REELS_SAFE_ZONE.cardWidth,
            display: "flex",
            justifyContent: "center",
            opacity: hookPulse,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(15, 7, 10, 0.88)",
              border: "2px solid #ff3b4d",
              borderRadius: 16,
              padding: "14px 28px",
              fontFamily: monoFont,
              fontSize: 30,
              fontWeight: 700,
              color: "#ff4757",
              letterSpacing: 2,
              boxShadow: "0 0 28px rgba(255, 59, 77, 0.42)",
            }}
          >
            JAM 03:00 WIB // JANGAN TERIMA!
          </div>
        </div>
      )}

      {/* SCENE 4: UV SERIAL MATCH CARD */}
      {showUvBadge && (
        <div
          style={{
            position: "absolute",
            top: REELS_SAFE_ZONE.top,
            left: REELS_SAFE_ZONE.left,
            width: REELS_SAFE_ZONE.cardWidth,
            boxSizing: "border-box",
            scale: String(uvPop),
            backgroundColor: "rgba(22, 10, 38, 0.90)",
            border: "2px solid #c084fc",
            borderRadius: 20,
            padding: "18px 26px",
            boxShadow: "0 0 36px rgba(168, 85, 247, 0.35)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 22,
              color: "#d8b4fe",
              letterSpacing: 2.5,
              marginBottom: 8,
            }}
          >
            CEK SINAR UV // 3 LEMBAR IDENTIK
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: sansFont,
              fontSize: 32,
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            <span>NOMOR SERI SAMA</span>
            <span
              style={{
                fontFamily: monoFont,
                fontSize: 38,
                color: "#ff5c7a",
                backgroundColor: "rgba(255, 59, 77, 0.16)",
                border: "2px solid #ff4757",
                padding: "6px 16px",
                borderRadius: 10,
              }}
            >
              XKA 882419
            </span>
          </div>
        </div>
      )}

      {/* SCENE 5: DARK FINANCE SCAM BREAKDOWN */}
      {showScamCard && (
        <div
          style={{
            position: "absolute",
            top: REELS_SAFE_ZONE.top,
            left: REELS_SAFE_ZONE.left,
            width: REELS_SAFE_ZONE.cardWidth,
            boxSizing: "border-box",
            opacity: scamOpacity,
            backgroundColor: "rgba(11, 15, 20, 0.92)",
            border: "2px solid rgba(255, 255, 255, 0.16)",
            borderRadius: 20,
            padding: "18px 26px 76px 26px",
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.72)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 21,
              letterSpacing: 2.5,
              color: "#ff6b81",
              borderBottom: "1px dashed rgba(255,255,255,0.2)",
              paddingBottom: 10,
              marginBottom: 12,
            }}
          >
            MODUS UANG PALSU // 03:00 WIB
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: sansFont,
              fontSize: 32,
              fontWeight: 700,
              color: "#e2e8f0",
              marginBottom: 10,
            }}
          >
            <span>MODAL CETAK PALSU</span>
            <span style={{ fontFamily: monoFont }}>Rp5.000</span>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: sansFont,
              fontSize: 32,
              fontWeight: 700,
              color: "#ffd54a",
              marginBottom: 12,
            }}
          >
            <span>KEMBALIAN ASLI</span>
            <span style={{ fontFamily: monoFont }}>+Rp75.000</span>
          </div>

          {showProfit && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "2px solid rgba(255,255,255,0.2)",
                paddingTop: 10,
                fontFamily: sansFont,
                fontSize: 34,
                fontWeight: 800,
                color: "#38bdf8",
              }}
            >
              <span>UNTUNG PENIPU</span>
              <span style={{ fontFamily: monoFont, fontSize: 42, color: "#ff4757" }}>
                +Rp70.000
              </span>
            </div>
          )}

          {showStamp && (
            <div
              style={{
                position: "absolute",
                left: 220,
                bottom: 12,
                rotate: "-8deg",
                scale: String(stampScale),
                border: "4px solid #ff3b4d",
                color: "#ff3b4d",
                backgroundColor: "rgba(35, 8, 12, 0.92)",
                padding: "6px 16px",
                fontFamily: monoFont,
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: 1.5,
                borderRadius: 8,
                boxShadow: "0 0 24px rgba(255, 59, 77, 0.45)",
              }}
            >
              KASIR RUGI 100RB
            </div>
          )}
        </div>
      )}

      {/* FINAL BLACKOUT */}
      {frame >= sHook.startFrame && blackout > 0 && (
        <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${blackout})` }} />
      )}
    </AbsoluteFill>
  );
};
