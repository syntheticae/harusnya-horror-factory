import React from "react";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { REELS_SAFE_ZONE } from "../lib/safeZone";
import timeline from "../data/ep04_timeline.json";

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

export const Ep04Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const sCut = SCENE_MAP.horror_cutaway;
  const sEsc = SCENE_MAP.escalation;
  const sRev = SCENE_MAP.forensic_reveal;
  const sFin = SCENE_MAP.dark_finance;
  const sPunch = SCENE_MAP.punchline;

  const blackoutStart = timeline.totalFrames - 28;

  // 1. Opening Hook Alert Banner (4..122)
  const showHookPill = frame >= 4 && frame < 122;
  const hookPulse = 0.85 + Math.sin(frame * 0.4) * 0.15;

  // 2. Crimson Horror Flash on Shadow Reflection Hook & Punchline Lunge
  const isHorrorFlash =
    (frame >= 22 && frame <= 26) ||
    (frame >= sPunch.startFrame + 4 && frame < sPunch.startFrame + 14);

  // 3. Bank Block & Pinjol Alert Card (Scene 4)
  const showBlockBadge = frame >= sRev.startFrame + 58 && frame < sFin.startFrame - 6;
  const blockPop = showBlockBadge
    ? interpolate(frame, [sRev.startFrame + 58, sRev.startFrame + 72], [0.9, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })
    : 1;

  // 4. Dark Finance Pinjol Illegal Scam Card (Scene 5)
  const showScamCard = frame >= sFin.startFrame + 14 && frame < sPunch.startFrame - 8;
  const scamOpacity = showScamCard
    ? interpolate(
        frame,
        [sFin.startFrame + 14, sFin.startFrame + 26, sPunch.startFrame - 18, sPunch.startFrame - 8],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 0;
  const showProfit = frame >= sFin.startFrame + 112;
  const stampStart = sFin.startFrame + 188;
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

      {/* Crimson Doorway Horror Vignette & Scanline Tint */}
      {frame >= sCut.startFrame && frame < sEsc.startFrame && (
        <AbsoluteFill
          style={{
            backgroundColor: "rgba(56, 10, 16, 0.16)",
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 2px, transparent 2px, transparent 5px)",
          }}
        />
      )}
      {isHorrorFlash && (
        <AbsoluteFill style={{ backgroundColor: "rgba(255, 59, 77, 0.20)" }} />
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
            01:17 WIB // SALDO +50 JT?!
          </div>
        </div>
      )}

      {/* SCENE 4: BANK BLOCKED & PINJOL ALERT CARD */}
      {showBlockBadge && (
        <div
          style={{
            position: "absolute",
            top: REELS_SAFE_ZONE.top,
            left: REELS_SAFE_ZONE.left,
            width: REELS_SAFE_ZONE.cardWidth,
            boxSizing: "border-box",
            scale: String(blockPop),
            backgroundColor: "rgba(28, 8, 14, 0.92)",
            border: "2px solid #ff4757",
            borderRadius: 20,
            padding: "18px 26px",
            boxShadow: "0 0 36px rgba(255, 59, 77, 0.35)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 22,
              color: "#fda4af",
              letterSpacing: 2.2,
              marginBottom: 8,
            }}
          >
            NOTIFIKASI BANK // DATA KTP DICURI
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: sansFont,
              fontSize: 31,
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            <span>PINJOL ILEGAL</span>
            <span
              style={{
                fontFamily: monoFont,
                fontSize: 32,
                color: "#ff5c7a",
                backgroundColor: "rgba(255, 59, 77, 0.16)",
                border: "2px solid #ff4757",
                padding: "6px 16px",
                borderRadius: 10,
              }}
            >
              UTANG Rp72,5 JT
            </span>
          </div>
        </div>
      )}

      {/* SCENE 5: DARK FINANCE SALAH TRANSFER SCAM BREAKDOWN */}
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
              letterSpacing: 2.2,
              color: "#ff6b81",
              borderBottom: "1px dashed rgba(255,255,255,0.2)",
              paddingBottom: 10,
              marginBottom: 12,
            }}
          >
            MODUS SALAH TRANSFER // 01:17 WIB
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: sansFont,
              fontSize: 31,
              fontWeight: 700,
              color: "#e2e8f0",
              marginBottom: 10,
            }}
          >
            <span>DANA PINJOL CAIR</span>
            <span style={{ fontFamily: monoFont }}>Rp50.000.000</span>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: sansFont,
              fontSize: 31,
              fontWeight: 700,
              color: "#ffd54a",
              marginBottom: 12,
            }}
          >
            <span>TRANSFER KE PENIPU</span>
            <span style={{ fontFamily: monoFont }}>-Rp50.000.000</span>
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
                fontSize: 33,
                fontWeight: 800,
                color: "#38bdf8",
              }}
            >
              <span>UTANG KORBAN</span>
              <span style={{ fontFamily: monoFont, fontSize: 40, color: "#ff4757" }}>
                Rp72,5 JUTA
              </span>
            </div>
          )}

          {showStamp && (
            <div
              style={{
                position: "absolute",
                left: 205,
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
              REKENING DIBLOKIR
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
