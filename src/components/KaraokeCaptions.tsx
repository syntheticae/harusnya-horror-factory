import React, { useMemo } from "react";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { REELS_SAFE_ZONE } from "../lib/safeZone";
import captionsData from "../data/captions.json";

const { fontFamily } = loadFont("normal", {
  weights: ["800"],
  subsets: ["latin"],
});

export type WordToken = {
  text: string;
  clean: string;
  sceneId: string;
  speaker?: string;
  startMs: number;
  endMs: number;
  highlight: "default" | "gold" | "crimson";
};

type CaptionChunk = {
  words: WordToken[];
  startMs: number;
  endMs: number;
};

function groupWordsIntoChunks(words: WordToken[]): CaptionChunk[] {
  const chunks: CaptionChunk[] = [];
  let current: WordToken[] = [];
  let charCount = 0;

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = current[current.length - 1];

    const sceneChanged = prev && prev.sceneId !== w.sceneId;
    const longPause = prev && w.startMs - prev.endMs > 280;
    const prevEndsSentence = prev && /[.?!]$/.test(prev.text);
    const wouldOverflow = current.length >= 3 || charCount + w.text.length > 22;

    if (current.length > 0 && (sceneChanged || longPause || prevEndsSentence || wouldOverflow)) {
      chunks.push({
        words: current,
        startMs: current[0].startMs,
        endMs: current[current.length - 1].endMs,
      });
      current = [];
      charCount = 0;
    }

    current.push(w);
    charCount += w.text.length + 1;
  }

  if (current.length > 0) {
    chunks.push({
      words: current,
      startMs: current[0].startMs,
      endMs: current[current.length - 1].endMs,
    });
  }

  return chunks;
}

export const KaraokeCaptions: React.FC<{ captions?: WordToken[] }> = ({
  captions,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeMs = (frame / fps) * 1000;

  const chunks = useMemo(
    () => groupWordsIntoChunks(captions ?? (captionsData as WordToken[])),
    [captions]
  );

  // Keep chunk visible briefly between words inside a scene, hide cleanly on long scene gaps
  const activeChunk = chunks.find(
    (c, idx) => {
      const nextStart = chunks[idx + 1]?.startMs ?? c.endMs + 700;
      const holdUntil = Math.min(c.endMs + 280, nextStart - 10);
      return timeMs >= c.startMs - 50 && timeMs <= holdUntil;
    }
  );

  if (!activeChunk) return null;

  const chunkAgeMs = Math.max(0, timeMs - (activeChunk.startMs - 50));
  const popScale = interpolate(chunkAgeMs, [0, 90], [0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          bottom: REELS_SAFE_ZONE.bottomCaptions,
          left: REELS_SAFE_ZONE.left,
          width: REELS_SAFE_ZONE.cardWidth,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          columnGap: 22,
          rowGap: 10,
          scale: String(popScale),
        }}
      >
        {activeChunk.words.map((word, idx) => {
          const isActive = timeMs >= word.startMs - 25 && timeMs <= word.endMs + 45;
          const isSpoken = timeMs >= word.startMs - 25;
          const isDialogue = Boolean(word.speaker && word.speaker !== "narrator");

          let color = isDialogue ? "#dbeafe" : "#f8fafc";
          if (isActive) {
            color = word.highlight === "crimson" ? "#ff4757" : "#ffd54a";
          } else if (isSpoken && word.highlight === "crimson") {
            color = "#ff707d";
          } else if (isSpoken && word.highlight === "gold") {
            color = "#ffe48a";
          }

          const wordScale = isActive
            ? interpolate(
                timeMs,
                [word.startMs - 25, word.startMs + 55],
                [1.0, 1.07],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              )
            : 1.0;

          return (
            <span
              key={`${word.startMs}_${idx}`}
              style={{
                display: "inline-block",
                padding: "0 4px",
                fontFamily,
                fontStyle: isDialogue ? "italic" : "normal",
                fontSize: 52,
                fontWeight: 800,
                lineHeight: 1.16,
                letterSpacing: -0.5,
                color,
                scale: String(wordScale),
                WebkitTextStroke: "3px #090c0f",
                paintOrder: "stroke fill",
                textShadow: isActive
                  ? "0 6px 24px rgba(0,0,0,0.95), 0 0 18px rgba(255, 213, 74, 0.28)"
                  : "0 6px 20px rgba(0,0,0,0.95)",
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
