import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { REELS_SAFE_ZONE } from "../lib/safeZone";

export type BrandLogoOverlayProps = {
  /** Frame when the closing blackout begins so the badge fades out with the scene. */
  readonly fadeOutStartFrame?: number;
  /** Diameter of the circular brand badge in px (defaults to REELS_SAFE_ZONE.logoSize). */
  readonly size?: number;
};

/** Top-left circular brand badge for Harusnya Horror episodes (Konten-13+). */
export const BrandLogoOverlay: React.FC<BrandLogoOverlayProps> = ({
  fadeOutStartFrame,
  size = REELS_SAFE_ZONE.logoSize,
}) => {
  const frame = useCurrentFrame();

  const fadeIn = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fadeOut =
    fadeOutStartFrame !== undefined
      ? interpolate(frame, [fadeOutStartFrame, fadeOutStartFrame + 10], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const opacity = fadeIn * fadeOut;
  if (opacity <= 0) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: REELS_SAFE_ZONE.logoTop,
          left: REELS_SAFE_ZONE.logoLeft,
          width: size,
          height: size,
          borderRadius: "50%",
          backgroundColor: "#050505",
          overflow: "hidden",
          border: "3px solid rgba(220, 38, 38, 0.85)",
          boxShadow:
            "0 8px 24px rgba(0, 0, 0, 0.78), 0 0 18px rgba(220, 38, 38, 0.32)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity,
        }}
      >
        <Img
          src={staticFile("logo-harusnyahorror.jpeg")}
          style={{
            width: "86%",
            height: "86%",
            objectFit: "contain",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(5,5,5,0) 58%, rgba(5,5,5,0.92) 96%)",
            pointerEvents: "none",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
