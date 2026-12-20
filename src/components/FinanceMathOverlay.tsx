import React from "react";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import timeline from "../data/timeline.json";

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

export const FinanceMathOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const sEsc = SCENE_MAP.escalation;
  const sTwist = SCENE_MAP.twist;
  const sPunch = SCENE_MAP.punchline;

  // SCENE 2A: 30 x Rp50.000 = -Rp1.500.000
  const showEscCard = frame >= sEsc.startFrame + 6 && frame < sEsc.startFrame + 124;
  const escOpacity = showEscCard
    ? interpolate(
        frame,
        [sEsc.startFrame + 6, sEsc.startFrame + 18, sEsc.startFrame + 114, sEsc.startFrame + 124],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 0;
  const escScale = showEscCard
    ? interpolate(frame, [sEsc.startFrame + 6, sEsc.startFrame + 20], [0.92, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })
    : 1;
  const escTotalReveal = frame >= sEsc.startFrame + 52;
  const escTotalScale = escTotalReveal
    ? interpolate(frame, [sEsc.startFrame + 52, sEsc.startFrame + 64], [1.18, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      })
    : 0.9;

  // SCENE 5: Payslip Breakdown + DIPOTONG GAJI Stamp
  const showTwistCard = frame >= sTwist.startFrame + 16 && frame < sPunch.startFrame - 6;
  const twistOpacity = showTwistCard
    ? interpolate(
        frame,
        [sTwist.startFrame + 16, sTwist.startFrame + 28, sPunch.startFrame - 16, sPunch.startFrame - 6],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 0;

  const showDeduction = frame >= sTwist.startFrame + 130;
  const showZero = frame >= sTwist.startFrame + 215;
  const showStamp = frame >= sTwist.startFrame + 235;
  const stampScale = showStamp
    ? interpolate(frame, [sTwist.startFrame + 235, sTwist.startFrame + 245], [2.4, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })
    : 2.4;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* SCENE 2A MATH TICKER CARD */}
      {showEscCard && (
        <div
          style={{
            position: "absolute",
            top: 262,
            left: 78,
            width: 804,
            boxSizing: "border-box",
            opacity: escOpacity,
            scale: String(escScale),
            backgroundColor: "rgba(10, 14, 17, 0.86)",
            border: "2px solid rgba(255, 213, 74, 0.35)",
            borderRadius: 22,
            padding: "20px 28px",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.65)",
            backdropFilter: "blur(8px)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 22,
              letterSpacing: 3,
              color: "#ffd54a",
              marginBottom: 8,
            }}
          >
            HITUNGAN SELISIH KAS
          </div>
          <div
            style={{
              fontFamily: sansFont,
              fontSize: 36,
              fontWeight: 700,
              color: "#e8ecef",
              marginBottom: 6,
            }}
          >
            30 HARI × Rp50.000
          </div>
          {escTotalReveal && (
            <div
              style={{
                fontFamily: monoFont,
                fontSize: 56,
                fontWeight: 700,
                color: "#ff4757",
                scale: String(escTotalScale),
                transformOrigin: "left center",
                textShadow: "0 4px 20px rgba(255, 71, 87, 0.45)",
              }}
            >
              -Rp1.500.000
            </div>
          )}
        </div>
      )}

      {/* SCENE 5 DARK FINANCE PAYSLIP CARD */}
      {showTwistCard && (
        <div
          style={{
            position: "absolute",
            top: 262,
            left: 78,
            width: 804,
            boxSizing: "border-box",
            opacity: twistOpacity,
            backgroundColor: "rgba(13, 17, 21, 0.90)",
            border: "2px solid rgba(255, 255, 255, 0.16)",
            borderRadius: 20,
            padding: "20px 28px",
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.72)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 21,
              letterSpacing: 3,
              color: "#9aa8b4",
              borderBottom: "1px dashed rgba(255,255,255,0.2)",
              paddingBottom: 10,
              marginBottom: 12,
            }}
          >
            SLIP GAJI KASIR // BIMA
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: sansFont,
              fontSize: 32,
              fontWeight: 700,
              color: "#f1f5f9",
              marginBottom: 10,
            }}
          >
            <span>GAJI BULANAN</span>
            <span style={{ fontFamily: monoFont }}>Rp1.500.000</span>
          </div>

          {showDeduction && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: sansFont,
                fontSize: 32,
                fontWeight: 700,
                color: "#ff5c6a",
                marginBottom: 12,
              }}
            >
              <span>POTONGAN LACI</span>
              <span style={{ fontFamily: monoFont }}>-Rp1.500.000</span>
            </div>
          )}

          {showZero && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "2px solid rgba(255,255,255,0.2)",
                paddingTop: 10,
                fontFamily: sansFont,
                fontSize: 36,
                fontWeight: 800,
                color: "#ffd54a",
              }}
            >
              <span>DITERIMA</span>
              <span style={{ fontFamily: monoFont, fontSize: 46, color: "#ff4757" }}>
                Rp0
              </span>
            </div>
          )}

          {/* SLAMMED CRIMSON STAMP (cleanly seated bottom-center between DITERIMA and Rp0) */}
          {showStamp && (
            <div
              style={{
                position: "absolute",
                left: 242,
                bottom: 14,
                rotate: "-8deg",
                scale: String(stampScale),
                border: "4px solid #ff3b4d",
                color: "#ff3b4d",
                backgroundColor: "rgba(35, 8, 12, 0.92)",
                padding: "6px 18px",
                fontFamily: monoFont,
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: 2,
                borderRadius: 8,
                boxShadow: "0 0 24px rgba(255, 59, 77, 0.45)",
              }}
            >
              DIPOTONG GAJI
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
