import React from "react";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { REELS_SAFE_ZONE } from "../lib/safeZone";
import timeline from "../data/ep08_timeline.json";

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

export const Ep08Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;

  const blackoutStart = timeline.totalFrames - 28;

  // 1. Hook Pattern-Interrupt Alert Pill
  const showHookPill = frame >= 4 && frame < 118;
  const hookPulse = 0.85 + Math.sin(frame * 0.42) * 0.15;

  // 2. Crimson Horror Flash on Magnetic Snap Hook & Punchline Forge Flash
  const isHorrorFlash =
    (frame >= 22 && frame <= 26) ||
    (frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14);

  // 3. Forensic Alert Badge (Scene 4)
  const showGoldBadge = frame >= sRev.startFrame + 24 && frame < sFin.startFrame - 6;
  const badgePop = showGoldBadge
    ? interpolate(frame, [sRev.startFrame + 24, sRev.startFrame + 38], [0.9, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })
    : 1;

  // 4. Dark Finance Fake Gold Breakdown Card (Scene 5)
  const showScamCard = frame >= sFin.startFrame + 14 && frame < sPunch.startFrame - 8;
  const scamOpacity = showScamCard
    ? interpolate(
        frame,
        [sFin.startFrame + 14, sFin.startFrame + 26, sPunch.startFrame - 18, sPunch.startFrame - 8],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 0;
  const showLoss = frame >= sFin.startFrame + 76;
  const stampStart = sFin.endFrame - 66;
  const showStamp = frame >= stampStart;
  const stampScale = showStamp
    ? interpolate(frame, [stampStart, stampStart + 11], [2.2, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })
    : 2.2;

  // 5. Dynamic Final Blackout
  const blackout =
    frame >= blackoutStart
      ? interpolate(frame, [blackoutStart, blackoutStart + 5], [0, 1], {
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

      {/* Crimson Cutaway Scanline Tint */}
      {frame >= sCut.startFrame && frame < sEsc.startFrame && (
        <AbsoluteFill
          style={{
            backgroundColor: "rgba(56, 10, 16, 0.16)",
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 2px, transparent 2px, transparent 5px)",
          }}
        />
      )}

      {/* Crimson Flash */}
      {isHorrorFlash && (
        <AbsoluteFill style={{ backgroundColor: "rgba(255, 59, 77, 0.20)" }} />
      )}

      {/* SCENE 1: HOOK BADGE */}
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
              padding: "14px 24px",
              fontFamily: monoFont,
              fontSize: 27,
              fontWeight: 700,
              color: "#ff4757",
              letterSpacing: 1.4,
              boxShadow: "0 0 28px rgba(255, 59, 77, 0.42)",
            }}
          >
            23:08 WIB • EMAS 25g MENEMPEL MAGNET
          </div>
        </div>
      )}

      {/* SCENE 4: FAKE DOMAIN & IRON CORE ALERT CARD */}
      {showGoldBadge && (
        <div
          style={{
            position: "absolute",
            top: REELS_SAFE_ZONE.top,
            left: REELS_SAFE_ZONE.left,
            width: REELS_SAFE_ZONE.cardWidth,
            boxSizing: "border-box",
            scale: String(badgePop),
            backgroundColor: "rgba(28, 8, 14, 0.92)",
            border: "2px solid #ff4757",
            borderRadius: 20,
            padding: "16px 24px",
            boxShadow: "0 0 36px rgba(255, 59, 77, 0.35)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 21,
              color: "#fda4af",
              letterSpacing: 1.6,
              marginBottom: 8,
            }}
          >
            QR DOMAIN PALSU • INTI BESI MAGNETIK
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: sansFont,
              fontSize: 28,
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            <span>25g BESI LAPIS TIPIS</span>
            <span
              style={{
                fontFamily: monoFont,
                fontSize: 29,
                color: "#ff5c7a",
                backgroundColor: "rgba(255, 59, 77, 0.16)",
                border: "2px solid #ff4757",
                padding: "6px 14px",
                borderRadius: 10,
              }}
            >
              -Rp42 JT
            </span>
          </div>
        </div>
      )}

      {/* SCENE 5: DARK FINANCE FAKE GOLD MATH CARD */}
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
            padding: "16px 26px 86px 26px",
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.72)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 20,
              letterSpacing: 2.0,
              color: "#ff6b81",
              borderBottom: "1px dashed rgba(255,255,255,0.2)",
              paddingBottom: 8,
              marginBottom: 10,
            }}
          >
            MODUS EMAS BATANGAN PALSU
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: sansFont,
              fontSize: 27,
              fontWeight: 700,
              color: "#e2e8f0",
              marginBottom: 7,
            }}
          >
            <span>Harga Pasar 25g</span>
            <span style={{ fontFamily: monoFont }}>Rp 52.000.000</span>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: sansFont,
              fontSize: 27,
              fontWeight: 700,
              color: "#ffd54a",
              marginBottom: 7,
            }}
          >
            <span>Harga &quot;Butuh Uang&quot;</span>
            <span style={{ fontFamily: monoFont }}>Rp 42.000.000</span>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: sansFont,
              fontSize: 27,
              fontWeight: 700,
              color: "#94a3b8",
              marginBottom: 10,
            }}
          >
            <span>Nilai Asli Inti Besi</span>
            <span style={{ fontFamily: monoFont }}>Rp 15.000</span>
          </div>

          {showLoss && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "2px solid rgba(255,255,255,0.2)",
                paddingTop: 8,
                fontFamily: sansFont,
                fontSize: 30,
                fontWeight: 800,
                color: "#38bdf8",
              }}
            >
              <span>Tabungan Hangus</span>
              <span style={{ fontFamily: monoFont, fontSize: 34, color: "#ff4757" }}>
                -Rp 42.000.000
              </span>
            </div>
          )}

          {showStamp && (
            <div
              style={{
                position: "absolute",
                right: 24,
                bottom: 14,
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
              EMAS PALSU
            </div>
          )}
        </div>
      )}

      {/* FINAL BLACKOUT */}
      {blackout > 0 && (
        <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${blackout})` }} />
      )}
    </AbsoluteFill>
  );
};
