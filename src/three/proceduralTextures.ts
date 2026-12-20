import * as THREE from "three";

const textureCache = new Map<string, THREE.CanvasTexture>();

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not acquire 2D canvas context");
  }
  return [canvas, ctx];
}

export function getWoodPlankTexture(repeatX = 3, repeatY = 3): THREE.CanvasTexture {
  const key = `wood_${repeatX}_${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(1042);

  ctx.fillStyle = "#3c2516";
  ctx.fillRect(0, 0, 512, 512);

  const plankCount = 6;
  const plankH = 512 / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const shade = Math.floor((rand() - 0.5) * 14);
    ctx.fillStyle = `rgb(${62 + shade}, ${38 + Math.floor(shade * 0.6)}, ${22 + Math.floor(shade * 0.4)})`;
    ctx.fillRect(0, y0, 512, plankH - 3);

    for (let g = 0; g < 38; g++) {
      const gy = y0 + rand() * (plankH - 5);
      const alpha = 0.06 + rand() * 0.1;
      ctx.strokeStyle = rand() > 0.45 ? `rgba(24, 12, 6, ${alpha})` : `rgba(112, 74, 44, ${alpha * 0.8})`;
      ctx.lineWidth = 1 + rand() * 1.8;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + (rand() - 0.5) * 8, 340, gy + (rand() - 0.5) * 8, 512, gy);
      ctx.stroke();
    }

    ctx.fillStyle = "#190e08";
    ctx.fillRect(0, y0 + plankH - 3, 512, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getAgedWallTexture(): THREE.CanvasTexture {
  const key = "aged_wall";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(2087);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#1d2a29");
  grad.addColorStop(0.55, "#243230");
  grad.addColorStop(1, "#161f1e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 45; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 24 + rand() * 75;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const dark = rand() > 0.35;
    g.addColorStop(0, dark ? "rgba(10, 16, 15, 0.18)" : "rgba(74, 98, 90, 0.08)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 1400; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.06)";
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getClayBumpTexture(): THREE.CanvasTexture {
  const key = "clay_bump";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(128, 128);
  const rand = mulberry32(9901);

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 128, 128);

  for (let i = 0; i < 420; i++) {
    const x = rand() * 128;
    const y = rand() * 128;
    const r = 1.5 + rand() * 4;
    const val = Math.floor(110 + rand() * 36);
    ctx.fillStyle = `rgba(${val},${val},${val},0.35)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = "rgba(150,150,150,0.12)";
  ctx.lineWidth = 1;
  for (let r = 8; r < 64; r += 5) {
    ctx.beginPath();
    ctx.arc(64, 64, r, 0.2, Math.PI * 1.4);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getBanknoteTexture(variant: "50k" | "100k"): THREE.CanvasTexture {
  const key = `banknote_${variant}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 128);
  const is50 = variant === "50k";

  const bgGrad = ctx.createLinearGradient(0, 0, 256, 128);
  if (is50) {
    bgGrad.addColorStop(0, "#1d5d88");
    bgGrad.addColorStop(0.55, "#2b77a8");
    bgGrad.addColorStop(1, "#1b4e73");
  } else {
    bgGrad.addColorStop(0, "#8f2732");
    bgGrad.addColorStop(0.55, "#b33845");
    bgGrad.addColorStop(1, "#7c212b");
  }

  ctx.fillStyle = "#e8e3d5";
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(8, 8, 240, 112);

  ctx.fillStyle = is50 ? "#7bc3eb" : "#f0b467";
  ctx.fillRect(166, 8, 9, 112);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 228, 100);

  ctx.fillStyle = "rgba(255, 248, 230, 0.2)";
  ctx.beginPath();
  ctx.ellipse(92, 64, 34, 40, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f7f3e8";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(is50 ? "50000" : "100000", 16, 40);
  ctx.font = "bold 14px sans-serif";
  ctx.fillStyle = "rgba(255,248,230,0.85)";
  ctx.fillText("RUPIAH", 174, 102);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getFrostedGlassTexture(): THREE.CanvasTexture {
  const key = "frosted_glass";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 512);
  const rand = mulberry32(4111);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#466575");
  grad.addColorStop(0.5, "#597c8c");
  grad.addColorStop(1, "#354c59");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 650; i++) {
    const x = rand() * 256;
    const y = rand() * 512;
    const w = 1 + rand() * 3;
    const h = 4 + rand() * 22;
    ctx.fillStyle = rand() > 0.5 ? "rgba(210, 235, 245, 0.08)" : "rgba(18, 30, 38, 0.09)";
    ctx.fillRect(x, y, w, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getClockFaceTexture(): THREE.CanvasTexture {
  const key = "clock_face";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#dfd9c8";
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#222428";
  ctx.lineWidth = 6;
  ctx.stroke();

  for (let h = 0; h < 12; h++) {
    const angle = (h / 12) * Math.PI * 2 - Math.PI / 2;
    const r1 = h % 3 === 0 ? 90 : 98;
    const r2 = 112;
    ctx.strokeStyle = "#1c1e22";
    ctx.lineWidth = h % 3 === 0 ? 5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(angle) * r1, 128 + Math.sin(angle) * r1);
    ctx.lineTo(128 + Math.cos(angle) * r2, 128 + Math.sin(angle) * r2);
    ctx.stroke();
  }

  const hourAngle = ((2 + 14 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#1a1c20";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + Math.cos(hourAngle) * 62, 128 + Math.sin(hourAngle) * 62);
  ctx.stroke();

  const minAngle = (14 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + Math.cos(minAngle) * 90, 128 + Math.sin(minAngle) * 90);
  ctx.stroke();

  ctx.strokeStyle = "#b8292f";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + Math.cos(0.4) * 94, 128 + Math.sin(0.4) * 94);
  ctx.stroke();

  ctx.fillStyle = "#1a1c20";
  ctx.beginPath();
  ctx.arc(128, 128, 7, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getCounterfeit100kTexture(
  serial = "XKA 882419",
  uvMode = false
): THREE.CanvasTexture {
  const key = `counterfeit_100k_${serial}_${uvMode ? "uv" : "normal"}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 256);

  ctx.fillStyle = uvMode ? "#2d1f47" : "#efe8d8";
  ctx.fillRect(0, 0, 512, 256);

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  if (uvMode) {
    grad.addColorStop(0, "#3b1e54");
    grad.addColorStop(0.55, "#59286e");
    grad.addColorStop(1, "#2a163d");
  } else {
    grad.addColorStop(0, "#992431");
    grad.addColorStop(0.55, "#c13745");
    grad.addColorStop(1, "#7d1c27");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(14, 14, 484, 228);

  ctx.strokeStyle = uvMode ? "rgba(180, 120, 255, 0.35)" : "rgba(255, 244, 224, 0.42)";
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, 468, 212);

  ctx.fillStyle = uvMode ? "rgba(95, 70, 130, 0.55)" : "#eab364";
  ctx.fillRect(326, 14, 14, 228);

  ctx.fillStyle = uvMode ? "rgba(15, 8, 28, 0.55)" : "rgba(255, 240, 220, 0.20)";
  ctx.beginPath();
  ctx.ellipse(158, 128, 56, 68, 0, 0, Math.PI * 2);
  ctx.fill();

  if (uvMode) {
    ctx.fillStyle = "rgba(18, 6, 30, 0.45)";
    ctx.beginPath();
    ctx.arc(240, 140, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(410, 88, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = uvMode ? "#d8b4fe" : "#fff7e8";
  ctx.font = "bold 46px sans-serif";
  ctx.fillText("100000", 30, 74);

  ctx.font = "bold 20px sans-serif";
  ctx.fillStyle = uvMode ? "#c084fc" : "rgba(255,244,224,0.88)";
  ctx.fillText("SERATUS RIBU RUPIAH", 30, 220);

  ctx.fillStyle = uvMode ? "rgba(20, 8, 36, 0.85)" : "rgba(32, 10, 14, 0.55)";
  ctx.fillRect(298, 174, 180, 44);
  ctx.fillStyle = uvMode ? "#ff6b8b" : "#ffe082";
  ctx.font = "bold 25px monospace";
  ctx.fillText(serial, 308, 205);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getNeonSignTexture(): THREE.CanvasTexture {
  const key = "neon_buka_24_jam";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = "#080b10";
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 8;
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 18;
  ctx.strokeRect(18, 18, 476, 220);

  ctx.textAlign = "center";
  ctx.font = "bold 62px sans-serif";
  ctx.fillStyle = "#ff4d79";
  ctx.shadowColor = "#ff2e63";
  ctx.shadowBlur = 24;
  ctx.fillText("BUKA", 256, 108);

  ctx.font = "bold 70px sans-serif";
  ctx.fillStyle = "#7dd3fc";
  ctx.shadowColor = "#0ea5e9";
  ctx.shadowBlur = 22;
  ctx.fillText("24 JAM", 256, 198);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getRainyNightWindowTexture(): THREE.CanvasTexture {
  const key = "rainy_night_window";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(8321);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#07101c");
  grad.addColorStop(0.55, "#0d2036");
  grad.addColorStop(1, "#08131f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (const [bx, by, br, col] of [
    [120, 210, 46, "rgba(255, 182, 92, 0.24)"],
    [360, 175, 55, "rgba(56, 189, 248, 0.22)"],
    [255, 290, 38, "rgba(255, 77, 121, 0.18)"],
  ] as const) {
    const g = ctx.createRadialGradient(bx, by, 2, bx, by, br);
    g.addColorStop(0, col);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 220; i++) {
    const rx = rand() * 512;
    const ry = rand() * 512;
    const len = 14 + rand() * 34;
    ctx.strokeStyle = `rgba(186, 230, 253, ${0.08 + rand() * 0.16})`;
    ctx.lineWidth = 1 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - len * 0.18, ry + len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getLeafTexture(): THREE.CanvasTexture {
  const key = "dry_leaf";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = "#5c3a1e";
  ctx.fillRect(0, 0, 128, 128);

  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, "#704825");
  grad.addColorStop(0.5, "#4c2f17");
  grad.addColorStop(1, "#331e0e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = "#29180a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, 64);
  ctx.lineTo(116, 64);
  ctx.stroke();

  ctx.lineWidth = 1.5;
  for (let vx = 28; vx < 108; vx += 18) {
    ctx.beginPath();
    ctx.moveTo(vx, 64);
    ctx.lineTo(vx + 14, 24);
    ctx.moveTo(vx, 64);
    ctx.lineTo(vx + 14, 104);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getForSaleSignTexture(): THREE.CanvasTexture {
  const key = "for_sale_sign";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 256);
  const rand = mulberry32(3197);

  ctx.fillStyle = "#171416";
  ctx.fillRect(0, 0, 512, 256);

  // Red banner top strip
  ctx.fillStyle = "#9e1c28";
  ctx.fillRect(14, 14, 484, 74);

  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.textAlign = "center";
  ctx.fillStyle = "#fff8eb";
  ctx.font = "bold 46px sans-serif";
  ctx.fillText("DIJUAL CEPAT", 256, 68);

  ctx.fillStyle = "#fde047";
  ctx.font = "bold 76px sans-serif";
  ctx.fillText("Rp 300 JT", 256, 170);

  ctx.fillStyle = "#ff6b7a";
  ctx.font = "bold 28px monospace";
  ctx.fillText("BUTUH UANG // NEGO!", 256, 220);

  // Subtle midnight dirt/rain specks
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.06)";
    ctx.fillRect(rand() * 512, rand() * 256, 2 + rand() * 4, 2 + rand() * 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getShmCertificateTexture(forensicMode = false): THREE.CanvasTexture {
  const key = `shm_cert_${forensicMode ? "forensic" : "normal"}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 320);

  ctx.fillStyle = forensicMode ? "#211018" : "#153d2e";
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = forensicMode ? "#f43f5e" : "#eab308";
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 292);
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 464, 272);

  // Emblem circle crest
  ctx.fillStyle = forensicMode ? "#f43f5e" : "#eab308";
  ctx.beginPath();
  ctx.arc(256, 74, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = forensicMode ? "#211018" : "#153d2e";
  ctx.beginPath();
  ctx.arc(256, 74, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = "center";
  ctx.fillStyle = forensicMode ? "#fecdd3" : "#fef08a";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("SERTIFIKAT HAK MILIK", 256, 136);

  ctx.fillStyle = forensicMode ? "#fda4af" : "#d9f99d";
  ctx.font = "bold 22px monospace";
  ctx.fillText("NIB 09.04.8821", 256, 174);

  // Fake blurred stamp smudge
  ctx.fillStyle = forensicMode ? "rgba(255, 59, 77, 0.42)" : "rgba(234, 179, 8, 0.25)";
  ctx.beginPath();
  ctx.arc(135, 242, 34, 0, Math.PI * 2);
  ctx.fill();

  if (forensicMode) {
    ctx.fillStyle = "rgba(18, 6, 10, 0.92)";
    ctx.fillRect(46, 206, 420, 68);
    ctx.strokeStyle = "#ff3b4d";
    ctx.lineWidth = 4;
    ctx.strokeRect(46, 206, 420, 68);
    ctx.fillStyle = "#ff4757";
    ctx.font = "bold 28px monospace";
    ctx.fillText("PALSU // TIDAK TERDAFTAR", 256, 250);
  } else {
    ctx.fillStyle = "rgba(255, 248, 220, 0.72)";
    ctx.fillRect(195, 224, 230, 8);
    ctx.fillRect(195, 248, 190, 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getCheckeredTileTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
  const key = `checkered_tile_${repeatX}_${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(6271);
  const cell = 128;

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const dark = (r + c) % 2 === 0;
      ctx.fillStyle = dark ? "#1d2326" : "#aba394";
      ctx.fillRect(c * cell, r * cell, cell, cell);
    }
  }

  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.05)";
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }

  ctx.strokeStyle = "#101417";
  ctx.lineWidth = 4;
  for (let k = 0; k <= 512; k += cell) {
    ctx.beginPath();
    ctx.moveTo(k, 0);
    ctx.lineTo(k, 512);
    ctx.moveTo(0, k);
    ctx.lineTo(512, k);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getPhoneScreenTexture(
  variant: "transfer50m" | "blocked72m" | "dueNow"
): THREE.CanvasTexture {
  const key = `phone_screen_${variant}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 1024);
  const isBlocked = variant === "blocked72m";
  const isDue = variant === "dueNow";

  const bg = ctx.createLinearGradient(0, 0, 0, 1024);
  if (isBlocked || isDue) {
    bg.addColorStop(0, "#1c080d");
    bg.addColorStop(0.5, "#110609");
    bg.addColorStop(1, "#070305");
  } else {
    bg.addColorStop(0, "#081820");
    bg.addColorStop(0.55, "#061118");
    bg.addColorStop(1, "#04090d");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  // Status clock
  ctx.textAlign = "center";
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 46px monospace";
  ctx.fillText(isBlocked || isDue ? "03:40" : "01:17", 256, 118);

  // Main notification card
  ctx.fillStyle = isBlocked || isDue ? "#2d0b14" : "#0b2924";
  ctx.fillRect(28, 210, 456, 560);
  ctx.strokeStyle = isBlocked || isDue ? "#ff3b4d" : "#22c55e";
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 210, 456, 560);

  ctx.fillStyle = isBlocked || isDue ? "#ff4757" : "#4ade80";
  ctx.font = "bold 32px monospace";
  ctx.fillText(
    isDue ? "TAGIHAN JATUH TEMPO" : isBlocked ? "REKENING DIBLOKIR" : "TRANSFER MASUK",
    256,
    305
  );

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 56px sans-serif";
  ctx.fillText(isBlocked || isDue ? "Rp 72.500.000" : "+Rp 50.000.000", 256, 445);

  ctx.fillStyle = isBlocked || isDue ? "#fda4af" : "#bae6fd";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText(
    isDue
      ? "SEGERA LUNASI SEKARANG"
      : isBlocked
        ? "PINJOL ILEGAL // DATA KTP"
        : "DARI: TIDAK DIKENAL",
    256,
    560
  );

  // Bottom action pill (high-contrast deeper fill so white text never blooms under emissive glow)
  ctx.fillStyle = isBlocked || isDue ? "#b91c1c" : "#15803d";
  ctx.fillRect(72, 645, 368, 76);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 28px monospace";
  ctx.fillText(
    isDue ? "TERLAMBAT 00:01" : isBlocked ? "AKSES TERKUNCI" : "KEMBALIKAN SEGERA!",
    256,
    693
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getAtmCardTexture(): THREE.CanvasTexture {
  const key = "atm_card_charcoal";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 320);

  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, "#1a202c");
  grad.addColorStop(0.55, "#2d3748");
  grad.addColorStop(1, "#11161f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = "rgba(234, 179, 8, 0.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 300);

  // Gold EMV chip
  ctx.fillStyle = "#eab308";
  ctx.fillRect(46, 118, 74, 56);
  ctx.strokeStyle = "#713f12";
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 126, 58, 40);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("BANK NUSANTARA", 46, 64);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 32px monospace";
  ctx.fillText("4821  ****  ****  9014", 46, 232);

  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 20px monospace";
  ctx.fillText("DEBIT // DIBLOKIR", 46, 280);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getAtmScreenTexture(mode: "swallowed" | "drained38m"): THREE.CanvasTexture {
  const key = `atm_screen_${mode}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(640, 480);
  const isDrained = mode === "drained38m";

  const grad = ctx.createLinearGradient(0, 0, 0, 480);
  grad.addColorStop(0, isDrained ? "#1a080c" : "#0c2340");
  grad.addColorStop(1, isDrained ? "#0e0406" : "#071528");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 480);

  // Top header bar
  ctx.fillStyle = isDrained ? "#2c0d14" : "#102f54";
  ctx.fillRect(0, 0, 640, 74);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "left";
  ctx.fillText("ATM BANK NUSANTARA", 28, 46);
  ctx.textAlign = "right";
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isDrained ? "02:18 WIB" : "02:14 WIB", 612, 46);

  ctx.textAlign = "center";
  if (isDrained) {
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("TRANSAKSI BERHASIL", 320, 146);

    ctx.fillStyle = "#ef4444";
    ctx.font = "bold 56px monospace";
    ctx.fillText("-Rp 38.000.000", 320, 238);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 26px monospace";
    ctx.fillText("SALDO AKHIR: Rp 45.000", 320, 310);

    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(110, 368, 420, 68);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px monospace";
    ctx.fillText("PENARIKAN / TRANSFER SUKSES", 320, 411);
  } else {
    // Crimson warning bar
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(48, 118, 544, 92);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 42px sans-serif";
    ctx.fillText("KARTU TERTELAN", 320, 178);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("SISTEM ERROR // SLOT TERKUNCI", 320, 272);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 22px monospace";
    ctx.fillText("JANGAN TINGGALKAN MESIN", 320, 322);

    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(96, 368, 448, 68);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 25px monospace";
    ctx.fillText("HUBUNGI CALL CENTER", 320, 411);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getFakeStickerTexture(): THREE.CanvasTexture {
  const key = "fake_call_center_sticker";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 256);

  ctx.fillStyle = "#eab308";
  ctx.fillRect(0, 0, 512, 256);

  // Dark warning trim
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 240);

  ctx.fillStyle = "#b91c1c";
  ctx.fillRect(16, 16, 480, 58);

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("CALL CENTER 24 JAM", 256, 56);

  ctx.fillStyle = "#111827";
  ctx.font = "bold 44px monospace";
  ctx.fillText("0812-9941-XXXX", 256, 146);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("LAPOR KARTU TERTELAN", 256, 208);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getApkPhoneTexture(
  mode: "inviteApk" | "hijackedOtp" | "drained64m"
): THREE.CanvasTexture {
  const key = `apk_phone_${mode}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 820);
  const isInvite = mode === "inviteApk";
  const isOtp = mode === "hijackedOtp";

  ctx.fillStyle = isInvite ? "#0b141a" : isOtp ? "#16070b" : "#12080c";
  ctx.fillRect(0, 0, 512, 820);

  // Header status bar
  ctx.fillStyle = isInvite ? "#14232d" : "#2b0d14";
  ctx.fillRect(0, 0, 512, 88);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "left";
  ctx.fillText(isInvite ? "PESAN MASUK" : isOtp ? "AKSES SISTEM" : "M-BANKING", 28, 54);
  ctx.textAlign = "right";
  ctx.fillStyle = isInvite ? "#94a3b8" : "#fca5a5";
  ctx.fillText(isInvite ? "03:07" : isOtp ? "03:09" : "03:11 WIB", 484, 54);

  ctx.textAlign = "center";
  if (isInvite) {
    // Incoming chat bubble
    ctx.fillStyle = "#1f2c34";
    ctx.fillRect(36, 138, 440, 128);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("Bapak/Ibu diundang hadir...", 256, 192);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "22px sans-serif";
    ctx.fillText("Silakan buka file undangan", 256, 236);

    // .APK attachment card
    ctx.fillStyle = "#18242b";
    ctx.fillRect(36, 298, 440, 210);
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 298, 440, 210);

    ctx.fillStyle = "#991b1b";
    ctx.fillRect(196, 326, 120, 48);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px monospace";
    ctx.fillText(".APK", 256, 358);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 26px monospace";
    ctx.fillText("Undangan_Nikah.apk", 256, 422);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "22px monospace";
    ctx.fillText("4.2 MB • APLIKASI", 256, 468);

    // High-contrast deep green button
    ctx.fillStyle = "#15803d";
    ctx.fillRect(56, 598, 400, 86);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px monospace";
    ctx.fillText("PASANG / INSTALL", 256, 651);
  } else if (isOtp) {
    ctx.fillStyle = "#ef4444";
    ctx.font = "bold 32px monospace";
    ctx.fillText("AKSES SMS: AKTIF", 256, 190);

    ctx.fillStyle = "#2b0d14";
    ctx.fillRect(46, 238, 420, 220);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 4;
    ctx.strokeRect(46, 238, 420, 220);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 26px monospace";
    ctx.fillText("KODE RAHASIA BANK", 256, 296);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 54px monospace";
    ctx.fillText("OTP: 849201", 256, 386);

    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(46, 560, 420, 92);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px monospace";
    ctx.fillText("DITERUSKAN OTOMATIS", 256, 616);
  } else {
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("M-BANKING KELUAR", 256, 184);

    ctx.fillStyle = "#ef4444";
    ctx.font = "bold 44px monospace";
    ctx.fillText("-Rp 64.500.000", 256, 300);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 26px monospace";
    ctx.fillText("SALDO: Rp 12.400", 256, 396);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "22px monospace";
    ctx.fillText("03:11 WIB // TRANSFER SUKSES", 256, 456);

    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(36, 584, 440, 88);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px monospace";
    ctx.fillText("DIKENDALIKAN JARAK JAUH", 256, 637);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getLaptopWorkTexture(): THREE.CanvasTexture {
  const key = "laptop_night_work_screen";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 320);

  ctx.fillStyle = "#0d1520";
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = "#162334";
  ctx.fillRect(0, 0, 512, 34);
  ctx.fillStyle = "#64748b";
  ctx.font = "bold 16px monospace";
  ctx.fillText("LAPORAN_KEUANGAN_FINAL.XLSX", 18, 22);

  // Subtle spreadsheet grid lines
  ctx.strokeStyle = "#1e2e42";
  ctx.lineWidth = 2;
  for (let y = 58; y < 290; y += 34) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(488, y);
    ctx.stroke();
  }
  for (const x of [150, 290, 410]) {
    ctx.beginPath();
    ctx.moveTo(x, 48);
    ctx.lineTo(x, 290);
    ctx.stroke();
  }

  ctx.fillStyle = "#334155";
  ctx.fillRect(28, 70, 96, 14);
  ctx.fillRect(164, 70, 102, 14);
  ctx.fillRect(304, 104, 88, 14);
  ctx.fillRect(164, 138, 92, 14);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

function drawFinderSquare(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  dark: string,
  light: string
) {
  ctx.fillStyle = dark;
  ctx.fillRect(x, y, size, size);
  const pad1 = Math.round(size * 0.16);
  ctx.fillStyle = light;
  ctx.fillRect(x + pad1, y + pad1, size - pad1 * 2, size - pad1 * 2);
  const pad2 = Math.round(size * 0.32);
  ctx.fillStyle = dark;
  ctx.fillRect(x + pad2, y + pad2, size - pad2 * 2, size - pad2 * 2);
}

export function getQrisStickerTexture(
  variant: "realApotek" | "fakeOverlay"
): THREE.CanvasTexture {
  const key = `qris_sticker_${variant}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 680);
  const isFake = variant === "fakeOverlay";

  // Clean matte paper/vinyl base (off-white so it doesn't blow out under key lights)
  ctx.fillStyle = isFake ? "#f4f1ee" : "#edeff2";
  ctx.fillRect(0, 0, 512, 680);

  // Outer card frame & subtle dashed sticker edge on fake overlay
  ctx.strokeStyle = isFake ? "#991b1b" : "#0f766e";
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 484, 652);

  // Red & white QRIS header band
  ctx.fillStyle = "#b91c1c";
  ctx.fillRect(18, 18, 476, 86);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "900 44px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("QRIS", 42, 74);
  ctx.font = "bold 18px monospace";
  ctx.textAlign = "right";
  ctx.fillStyle = "#fee2e2";
  ctx.fillText("QR CODE STANDAR INDONESIA", 472, 66);

  // Merchant identity banner
  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "900 32px sans-serif";
  ctx.fillText(isFake ? "TOKO ABADI 99" : "APOTEK TARA 24J", 256, 154);

  ctx.fillStyle = isFake ? "#b91c1c" : "#0f766e";
  ctx.font = "bold 20px monospace";
  ctx.fillText(
    isFake ? "NMID: ID102998817264" : "NMID: ID102400551908",
    256,
    188
  );

  // Deterministic 17x17 QR Matrix inside 360x360 box
  const qrX = 76;
  const qrY = 216;
  const qrSize = 360;
  const cell = qrSize / 17;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(qrX - 12, qrY - 12, qrSize + 24, qrSize + 24);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 3;
  ctx.strokeRect(qrX - 12, qrY - 12, qrSize + 24, qrSize + 24);

  drawFinderSquare(ctx, qrX, qrY, cell * 5, "#0f172a", "#ffffff");
  drawFinderSquare(ctx, qrX + cell * 12, qrY, cell * 5, "#0f172a", "#ffffff");
  drawFinderSquare(ctx, qrX, qrY + cell * 12, cell * 5, "#0f172a", "#ffffff");

  let seed = isFake ? 9183 : 4271;
  ctx.fillStyle = "#0f172a";
  for (let r = 0; r < 17; r++) {
    for (let c = 0; c < 17; c++) {
      const inTL = r < 6 && c < 6;
      const inTR = r < 6 && c > 10;
      const inBL = r > 10 && c < 6;
      if (inTL || inTR || inBL) continue;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      if ((seed & 0xff) > 122) {
        ctx.fillRect(qrX + c * cell + 1, qrY + r * cell + 1, cell - 2, cell - 2);
      }
    }
  }

  // Footer warning / verification strip
  ctx.fillStyle = isFake ? "#7f1d1d" : "#115e59";
  ctx.fillRect(36, 600, 440, 48);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 20px monospace";
  ctx.fillText(
    isFake ? "STIKER TEMPEL • REK ASING" : "QRIS ASLI • APOTEK RESMI",
    256,
    631
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getQrisPhoneTexture(
  variant: "zeroBalance" | "mutasiDrain"
): THREE.CanvasTexture {
  const key = `qris_phone_${variant}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 900);
  const isDrain = variant === "mutasiDrain";

  // Dark Merchant Dashboard UI
  ctx.fillStyle = "#091017";
  ctx.fillRect(0, 0, 512, 900);

  // Header status bar
  ctx.fillStyle = "#0f1e26";
  ctx.fillRect(0, 0, 512, 118);
  ctx.fillStyle = "#5eead4";
  ctx.font = "bold 22px monospace";
  ctx.textAlign = "left";
  ctx.fillText("23:42 WIB", 28, 46);
  ctx.textAlign = "right";
  ctx.fillText("KASIR MERCHANT", 484, 46);

  ctx.textAlign = "left";
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "900 30px sans-serif";
  ctx.fillText("APOTEK TARA 24J", 28, 94);

  // Scan activity chip
  ctx.fillStyle = "#115e59";
  ctx.fillRect(28, 146, 456, 56);
  ctx.fillStyle = "#f0fdfa";
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "center";
  ctx.fillText("42 SCAN QRIS HARI INI", 256, 182);

  // Main balance readout box
  ctx.fillStyle = isDrain ? "#1c1014" : "#0e1922";
  ctx.fillRect(28, 228, 456, 250);
  ctx.strokeStyle = isDrain ? "#b91c1c" : "#334155";
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 228, 456, 250);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(isDrain ? "OMZET TERCATAT PEMBELI" : "SALDO MASUK HARI INI", 256, 282);

  ctx.fillStyle = isDrain ? "#f8fafc" : "#ef4444";
  ctx.font = "900 54px monospace";
  ctx.fillText(isDrain ? "Rp 14.800.000" : "Rp 0", 256, 358);

  ctx.fillStyle = isDrain ? "#fca5a5" : "#fca5a5";
  ctx.font = "bold 24px monospace";
  ctx.fillText(
    isDrain ? "SALDO APOTEK: Rp 0" : "NOTIFIKASI: 42 TRANSAKSI",
    256,
    432
  );

  // Bottom forensic alert panel
  ctx.fillStyle = isDrain ? "#7f1d1d" : "#17212b";
  ctx.fillRect(28, 514, 456, 236);
  ctx.strokeStyle = isDrain ? "#ef4444" : "#475569";
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 514, 456, 236);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "900 26px sans-serif";
  ctx.fillText(
    isDrain ? "TERALIHKAN KE REKENING:" : "MUTASI QRIS KASIR",
    256,
    572
  );

  ctx.fillStyle = isDrain ? "#fde68a" : "#94a3b8";
  ctx.font = "900 32px monospace";
  ctx.fillText(isDrain ? "TOKO ABADI 99" : "TIDAK ADA DANA MASUK", 256, 634);

  // Dark saturated CTA button so emissive never blooms
  ctx.fillStyle = isDrain ? "#b91c1c" : "#15803d";
  ctx.fillRect(48, 790, 416, 72);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "900 26px sans-serif";
  ctx.fillText(
    isDrain ? "-Rp 14.800.000 HILANG" : "CEK STIKER KASIR",
    256,
    836
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getGoldCertiTexture(
  variant: "sealedFront" | "peeledFake"
): THREE.CanvasTexture {
  const key = `gold_certi_${variant}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 768);
  const isPeeled = variant === "peeledFake";

  // Dark navy/obsidian CertiCard packaging border
  ctx.fillStyle = "#0e1522";
  ctx.fillRect(0, 0, 512, 768);
  ctx.strokeStyle = "#b48a28";
  ctx.lineWidth = 12;
  ctx.strokeRect(18, 18, 476, 732);

  // Header badge
  ctx.fillStyle = "#172133";
  ctx.fillRect(36, 40, 440, 108);
  ctx.fillStyle = "#e6c365";
  ctx.textAlign = "center";
  ctx.font = "900 34px sans-serif";
  ctx.fillText("LOGAM MULIA", 256, 92);
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 22px monospace";
  ctx.fillText("FINE GOLD 999.9 • 25 GRAM", 256, 130);

  // Center ingot blister cutout window
  const barX = 96;
  const barY = 178;
  const barW = 320;
  const barH = 380;
  const goldGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY + barH);
  goldGrad.addColorStop(0, "#d9a938");
  goldGrad.addColorStop(0.5, "#f5d77f");
  goldGrad.addColorStop(1, "#a67919");
  ctx.fillStyle = goldGrad;
  ctx.fillRect(barX, barY, barW, barH);
  ctx.strokeStyle = "#fef08a";
  ctx.lineWidth = 5;
  ctx.strokeRect(barX, barY, barW, barH);

  // Ingot stamped typography
  ctx.fillStyle = "#422b04";
  ctx.font = "900 48px sans-serif";
  ctx.fillText("25 g", 256, 326);
  ctx.font = "bold 26px monospace";
  ctx.fillText("999.9 FINE GOLD", 256, 374);
  ctx.font = "bold 20px monospace";
  ctx.fillText("SERI: LM-2588410", 256, 418);

  if (isPeeled) {
    // Exposed dark iron hatch triangle at bottom-right of bar
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(barX + 70, barY + barH);
    ctx.lineTo(barX + barW, barY + 135);
    ctx.lineTo(barX + barW, barY + barH);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = "#2b303a";
    ctx.fillRect(barX, barY, barW, barH);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 6;
    for (let i = -200; i < 600; i += 22) {
      ctx.beginPath();
      ctx.moveTo(barX + i, barY + barH);
      ctx.lineTo(barX + i + 260, barY);
      ctx.stroke();
    }
    ctx.restore();

    // Iron core text label + diagonal crimson QR CLONE stamp
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "900 24px monospace";
    ctx.fillText("INTI BESI", 316, 488);
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 20px monospace";
    ctx.fillText("MAGNETIK!", 316, 518);

    ctx.save();
    ctx.translate(256, 260);
    ctx.rotate(-0.24);
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(-170, -34, 340, 68);
    ctx.strokeStyle = "#fecaca";
    ctx.lineWidth = 4;
    ctx.strokeRect(-170, -34, 340, 68);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 32px sans-serif";
    ctx.fillText("QR CLONE • PALSU", 0, 11);
    ctx.restore();
  }

  // Bottom QR mini badge
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(54, 594, 116, 116);
  drawFinderSquare(ctx, 64, 604, 32, "#0f172a", "#e2e8f0");
  drawFinderSquare(ctx, 128, 604, 32, "#0f172a", "#e2e8f0");
  drawFinderSquare(ctx, 64, 668, 32, "#0f172a", "#e2e8f0");
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(108, 648, 22, 22);
  ctx.fillRect(136, 676, 22, 22);

  ctx.textAlign = "left";
  ctx.fillStyle = isPeeled ? "#fca5a5" : "#e6c365";
  ctx.font = "900 26px sans-serif";
  ctx.fillText(isPeeled ? "HASIL UJI MAGNET:" : "CERTICARD SEGEL", 192, 636);
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isPeeled ? "MENEMPEL KERAS" : "PINDAI QR SERTIFIKAT", 192, 674);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 18px monospace";
  ctx.fillText("25.00g / 999.9", 192, 706);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getGoldVerifyPhoneTexture(
  variant: "fakeSite" | "loss42m"
): THREE.CanvasTexture {
  const key = `gold_verify_${variant}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 900);
  const isLoss = variant === "loss42m";

  ctx.fillStyle = "#090d14";
  ctx.fillRect(0, 0, 512, 900);

  // Browser / App header
  ctx.fillStyle = "#171c26";
  ctx.fillRect(0, 0, 512, 118);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "left";
  ctx.fillText("23:12 WIB", 28, 42);
  ctx.fillStyle = isLoss ? "#fca5a5" : "#f87171";
  ctx.textAlign = "center";
  ctx.font = "bold 24px monospace";
  ctx.fillText(
    isLoss ? "REKAP TRANSAKSI EMAS" : "certi-emas-asli.xyz",
    256,
    92
  );

  // Warning shield / domain alert banner
  ctx.fillStyle = "#450a0a";
  ctx.fillRect(28, 150, 456, 178);
  ctx.strokeStyle = "#b91c1c";
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 150, 456, 178);

  ctx.fillStyle = "#fca5a5";
  ctx.font = "900 30px sans-serif";
  ctx.fillText(
    isLoss ? "BUKTI TRANSFER TERKIRIM" : "DOMAIN PALSU TERDETEKSI",
    256,
    218
  );
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 22px monospace";
  ctx.fillText(
    isLoss ? "EMAS 25G BATANGAN (COD)" : "TIDAK TERDAFTAR RESMI",
    256,
    264
  );

  // Value / Forensic Details panel
  ctx.fillStyle = "#111827";
  ctx.fillRect(28, 360, 456, 360);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 360, 456, 360);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(
    isLoss ? "UANG DIBAYAR KORBAN" : "STATUS QR KEMASAN 25G",
    256,
    420
  );

  ctx.fillStyle = isLoss ? "#ef4444" : "#f8fafc";
  ctx.font = "900 48px monospace";
  ctx.fillText(isLoss ? "-Rp 42.000.000" : "SITUS KLONING", 256, 492);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 24px monospace";
  ctx.fillText(
    isLoss ? "NILAI ASLI: Rp 15.000" : "UJI MAGNET: MENEMPEL",
    256,
    576
  );
  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 22px monospace";
  ctx.fillText(
    isLoss ? "BAHAN: BESI LAPIS KUNINGAN" : "HASIL: LOGAM FEROMAGNETIK",
    256,
    632
  );

  // Dark saturated bottom bar (no specular bloom)
  ctx.fillStyle = "#b91c1c";
  ctx.fillRect(48, 780, 416, 76);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "900 26px sans-serif";
  ctx.fillText(
    isLoss ? "EMAS PALSU • BESI MURAHAN" : "LAPORKAN PENIPUAN",
    256,
    828
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getApotekSignTexture(): THREE.CanvasTexture {
  const key = "apotek_sign_24j";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = "#091b1a";
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  // Emerald pharmacy cross
  ctx.fillStyle = "#059669";
  ctx.fillRect(48, 44, 34, 104);
  ctx.fillRect(24, 78, 82, 36);

  ctx.textAlign = "left";
  ctx.fillStyle = "#ecfdf5";
  ctx.font = "900 36px sans-serif";
  ctx.fillText("APOTEK TARA", 136, 92);
  ctx.fillStyle = "#34d399";
  ctx.font = "bold 26px monospace";
  ctx.fillText("BUKA 24 JAM • RESMI", 136, 138);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getPassbookTexture(
  variant: "old50k" | "vault32b"
): THREE.CanvasTexture {
  const key = `passbook_${variant}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 680);
  const isVault = variant === "vault32b";

  if (!isVault) {
    // Aged worn passbook cover/spread ending in Rp 50.000 + peeking folded slip
    ctx.fillStyle = "#e8dfc8";
    ctx.fillRect(0, 0, 512, 680);
    ctx.fillStyle = "#2b3a2e";
    ctx.fillRect(0, 0, 512, 118);
    ctx.strokeStyle = "#b49b6c";
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, 484, 652);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fef3c7";
    ctx.font = "900 32px sans-serif";
    ctx.fillText("BUKU TABUNGAN LAMA", 256, 66);
    ctx.fillStyle = "#a7f3d0";
    ctx.font = "bold 20px monospace";
    ctx.fillText("NO. REK: 041-8891-002", 256, 100);

    // Ledger rows
    ctx.textAlign = "left";
    ctx.fillStyle = "#57534e";
    ctx.font = "bold 20px monospace";
    ctx.fillText("TGL      MUTASI        SALDO", 38, 174);
    ctx.strokeStyle = "#a8a29e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, 190);
    ctx.lineTo(476, 190);
    ctx.stroke();

    const rows = [
      ["12/04  BUNGA     +450", "Rp 50.000"],
      ["19/08  ADM     -1.500", "Rp 50.000"],
      ["03/11  BUNGA     +450", "Rp 50.000"],
    ];
    rows.forEach(([leftT, rightT], idx) => {
      const y = 236 + idx * 46;
      ctx.fillStyle = "#44403c";
      ctx.font = "20px monospace";
      ctx.textAlign = "left";
      ctx.fillText(leftT, 38, y);
      ctx.textAlign = "right";
      ctx.fillText(rightT, 474, y);
    });

    // Final Balance Highlight Box
    ctx.fillStyle = "#1c1917";
    ctx.fillRect(34, 386, 444, 116);
    ctx.fillStyle = "#d6d3d1";
    ctx.textAlign = "center";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("SALDO AKHIR TERCATAT", 256, 424);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "900 44px monospace";
    ctx.fillText("Rp 50.000", 256, 478);

    // Folded Mystery Paper Slip Peeking At Bottom
    ctx.save();
    ctx.translate(256, 594);
    ctx.rotate(-0.04);
    ctx.fillStyle = "#fef9c3";
    ctx.fillRect(-195, -52, 390, 104);
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 4;
    ctx.strokeRect(-195, -52, 390, 104);
    ctx.fillStyle = "#78350f";
    ctx.font = "900 24px monospace";
    ctx.fillText("LAMPIRAN BRANKAS", 0, -6);
    ctx.font = "bold 19px monospace";
    ctx.fillText("SERAHKAN KE AHLI WARIS #2", 0, 28);
    ctx.restore();
  } else {
    // Vault #409 Private Banking Certificate — Rp 3.200.000.000
    ctx.fillStyle = "#081c17";
    ctx.fillRect(0, 0, 512, 680);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 10;
    ctx.strokeRect(16, 16, 480, 648);

    ctx.fillStyle = "#0f2e26";
    ctx.fillRect(32, 34, 448, 124);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fde68a";
    ctx.font = "900 28px sans-serif";
    ctx.fillText("PRIVATE VAULT ACCESS", 256, 86);
    ctx.fillStyle = "#6ee7b7";
    ctx.font = "bold 21px monospace";
    ctx.fillText("DEPOSITO & DIVIDEN • BRANKAS #409", 256, 130);

    ctx.fillStyle = "#111827";
    ctx.fillRect(32, 194, 448, 224);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 194, 448, 224);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("TOTAL NILAI BERSIH CAIR", 256, 250);
    ctx.fillStyle = "#34d399";
    ctx.font = "900 40px monospace";
    ctx.fillText("Rp 3.200.000.000", 256, 326);
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 22px monospace";
    ctx.fillText("BEBAS UTANG • 100% LIKUID", 256, 384);

    ctx.fillStyle = "#14532d";
    ctx.fillRect(48, 466, 416, 148);
    ctx.fillStyle = "#ecfdf5";
    ctx.font = "900 28px sans-serif";
    ctx.fillText("AHLI WARIS TUNGGAL", 256, 524);
    ctx.fillStyle = "#a7f3d0";
    ctx.font = "bold 22px monospace";
    ctx.fillText("KUNCI OTORISASI SAH: ADIK", 256, 574);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getWillDocumentTexture(
  variant: "house4b" | "debt47b"
): THREE.CanvasTexture {
  const key = `will_doc_${variant}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 680);
  const isDebt = variant === "debt47b";

  ctx.fillStyle = isDebt ? "#1f1215" : "#efe9d8";
  ctx.fillRect(0, 0, 512, 680);
  ctx.strokeStyle = isDebt ? "#b91c1c" : "#1e293b";
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 480, 648);

  ctx.fillStyle = isDebt ? "#7f1d1d" : "#1e293b";
  ctx.fillRect(28, 28, 456, 108);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f8fafc";
  ctx.font = "900 25px sans-serif";
  ctx.fillText(
    isDebt ? "HAK TANGGUNGAN BANK" : "AKTA SURAT WASIAT",
    256,
    76
  );
  ctx.fillStyle = isDebt ? "#fecaca" : "#cbd5e1";
  ctx.font = "bold 19px monospace";
  ctx.fillText(
    isDebt ? "JATUH TEMPO BULAN DEPAN" : "NOTARIS RESMI • TERSEGEL",
    256,
    114
  );

  if (!isDebt) {
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("ASET HIBAH UTAMA:", 256, 200);
    ctx.font = "900 32px sans-serif";
    ctx.fillText("RUMAH MEWAH", 256, 250);
    ctx.fillStyle = "#15803d";
    ctx.font = "900 36px monospace";
    ctx.fillText("Rp 4.000.000.000", 256, 314);
    ctx.fillStyle = "#334155";
    ctx.font = "bold 24px monospace";
    ctx.fillText("PENERIMA: -> KAKAK", 256, 376);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(46, 438, 420, 174);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 21px sans-serif";
    ctx.fillText("SISA WARISAN UNTUK ADIK:", 256, 492);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 24px monospace";
    ctx.fillText("1 BUKU TABUNGAN (Rp 50 RB)", 256, 542);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 19px monospace";
    ctx.fillText("+ 1 KERTAS TERLIPAT", 256, 582);
  } else {
    ctx.fillStyle = "#fecaca";
    ctx.font = "bold 23px sans-serif";
    ctx.fillText("NILAI RUMAH: Rp 4.000.000.000", 256, 198);
    ctx.fillStyle = "#ef4444";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("SISA POKOK & BUNGA UTANG:", 256, 254);
    ctx.font = "900 38px monospace";
    ctx.fillText("Rp 4.700.000.000", 256, 314);

    ctx.fillStyle = "#450a0a";
    ctx.fillRect(36, 356, 440, 128);
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 356, 440, 128);
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 22px monospace";
    ctx.fillText("EKUITAS BERSIH KAKAK:", 256, 404);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 38px monospace";
    ctx.fillText("-Rp 700.000.000", 256, 458);

    ctx.save();
    ctx.translate(256, 574);
    ctx.rotate(-0.10);
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(-195, -36, 390, 72);
    ctx.strokeStyle = "#fecaca";
    ctx.lineWidth = 4;
    ctx.strokeRect(-195, -36, 390, 72);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 28px sans-serif";
    ctx.fillText("TERANCAM SITA LELANG", 0, 10);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getReceiptScrollTexture(
  variant: "ghostPrint" | "laundry28b"
): THREE.CanvasTexture {
  const key = `receipt_${variant}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 900);
  const isLaundry = variant === "laundry28b";

  ctx.fillStyle = isLaundry ? "#171115" : "#e7e5e4";
  ctx.fillRect(0, 0, 512, 900);

  if (!isLaundry) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 34px sans-serif";
    ctx.fillText("MAISON NOIR", 256, 70);
    ctx.font = "bold 20px monospace";
    ctx.fillText("00:14 WIB • MEJA #00 (KOSONG)", 256, 114);

    ctx.strokeStyle = "#44403c";
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(32, 146);
    ctx.lineTo(480, 146);
    ctx.stroke();
    ctx.setLineDash([]);

    const items = [
      ["WAGYU A5 STEAK x4", "Rp 18.400.000"],
      ["DOM PERIGNON x2", "Rp 24.000.000"],
      ["TRUFFLE LOBSTER x6", "Rp 21.600.000"],
      ["CAVIAR ROYAL x5", "Rp 29.400.000"],
    ];
    items.forEach(([item, price], idx) => {
      const y = 216 + idx * 96;
      ctx.textAlign = "left";
      ctx.fillStyle = "#1c1917";
      ctx.font = "bold 23px monospace";
      ctx.fillText(item, 34, y);
      ctx.textAlign = "right";
      ctx.fillText(price, 478, y + 34);
    });

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(28, 624, 456, 134);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 22px monospace";
    ctx.fillText("STATUS: 420 STRUK TUNAI / MALAM", 256, 672);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "900 34px monospace";
    ctx.fillText("TUNAI LUNAS • 0 TAMU", 256, 728);

    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(48, 792, 416, 68);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 24px monospace";
    ctx.fillText("DICETAK OTOMATIS JAM 00:00", 256, 835);
  } else {
    ctx.strokeStyle = "#b91c1c";
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, 480, 868);

    ctx.fillStyle = "#7f1d1d";
    ctx.fillRect(24, 24, 464, 114);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f8fafc";
    ctx.font = "900 28px sans-serif";
    ctx.fillText("AUDIT KASIR MAISON NOIR", 256, 76);
    ctx.fillStyle = "#fecaca";
    ctx.font = "bold 21px monospace";
    ctx.fillText("REKAP BULANAN • FIKTIF", 256, 116);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(32, 174, 448, 126);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("PIRING KELUAR DAPUR", 256, 220);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "900 42px monospace";
    ctx.fillText("0 PIRING / BULAN", 256, 276);

    ctx.fillStyle = "#2b0c12";
    ctx.fillRect(32, 330, 448, 224);
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 330, 448, 224);
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("OMZET STRUK TUNAI TERCATAT", 256, 388);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 38px monospace";
    ctx.fillText("Rp 2.800.000.000", 256, 456);
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 21px monospace";
    ctx.fillText("GAJI & SEWA: -Rp 180.000.000", 256, 518);

    ctx.fillStyle = "#14532d";
    ctx.fillRect(32, 588, 448, 134);
    ctx.fillStyle = "#a7f3d0";
    ctx.font = "bold 21px monospace";
    ctx.fillText("SALDO BERSIH MASUK BANK:", 256, 636);
    ctx.fillStyle = "#34d399";
    ctx.font = "900 36px monospace";
    ctx.fillText("Rp 2.620.000.000", 256, 692);

    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(48, 766, 416, 78);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 28px sans-serif";
    ctx.fillText("PENCUCIAN UANG GELAP", 256, 816);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getPosMonitorTexture(): THREE.CanvasTexture {
  const key = "pos_monitor_maison";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = "#090d14";
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = "#1f1215";
  ctx.fillRect(0, 0, 512, 56);
  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "left";
  ctx.fillText("MAISON NOIR POS • 00:14 WIB", 20, 36);

  ctx.fillStyle = "#111827";
  ctx.fillRect(20, 74, 224, 108);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 74, 224, 108);
  ctx.textAlign = "center";
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("MEJA TERISI", 132, 112);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "900 36px monospace";
  ctx.fillText("0 / 24", 132, 160);

  ctx.fillStyle = "#2b0c12";
  ctx.fillRect(268, 74, 224, 108);
  ctx.strokeStyle = "#b91c1c";
  ctx.strokeRect(268, 74, 224, 108);
  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("STRUK MALAM INI", 380, 112);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "900 32px monospace";
  ctx.fillText("420 TUNAI", 380, 160);

  ctx.fillStyle = "#7f1d1d";
  ctx.fillRect(20, 204, 472, 92);
  ctx.fillStyle = "#fecaca";
  ctx.font = "bold 19px monospace";
  ctx.fillText("TOTAL OMZET FIKTIF MALAM INI", 256, 238);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 34px monospace";
  ctx.fillText("Rp 93.400.000", 256, 280);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getMaisonSignTexture(): THREE.CanvasTexture {
  const key = "maison_noir_sign";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = "#090a0e";
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = "#b48a28";
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 488, 168);

  ctx.textAlign = "center";
  ctx.fillStyle = "#fde68a";
  ctx.font = "900 42px sans-serif";
  ctx.fillText("MAISON NOIR", 256, 98);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 20px monospace";
  ctx.fillText("FINE DINING • PRIVATE", 256, 144);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getBankPhoneAlertTexture(): THREE.CanvasTexture {
  const key = "bank_phone_kakak_call";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 900);
  ctx.fillStyle = "#090b10";
  ctx.fillRect(0, 0, 512, 900);

  ctx.fillStyle = "#171c26";
  ctx.fillRect(0, 0, 512, 118);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 22px monospace";
  ctx.textAlign = "left";
  ctx.fillText("09:15 WIB", 28, 46);
  ctx.textAlign = "right";
  ctx.fillStyle = "#fca5a5";
  ctx.fillText("14 MISSED CALLS", 484, 46);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f8fafc";
  ctx.font = "900 32px sans-serif";
  ctx.fillText("PANGGILAN: KAKAK", 256, 98);

  // Crimson Bank Foreclosure Alert Bubble
  ctx.fillStyle = "#450a0a";
  ctx.fillRect(28, 148, 456, 224);
  ctx.strokeStyle = "#b91c1c";
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 148, 456, 224);
  ctx.fillStyle = "#fca5a5";
  ctx.font = "900 25px monospace";
  ctx.fillText("PESAN MASUK (KAKAK):", 256, 200);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("\"BANK MAU SITA RUMAHNYA!", 256, 260);
  ctx.fillText("TOLONG BAYAR CICILAN!\"", 256, 306);

  // Cold Gold Father's Quote Card Below
  ctx.fillStyle = "#121a16";
  ctx.fillRect(28, 416, 456, 304);
  ctx.strokeStyle = "#b48a28";
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 416, 456, 304);
  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 22px monospace";
  ctx.fillText("CATATAN TERAKHIR AYAH:", 256, 474);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "900 27px sans-serif";
  ctx.fillText("\"JANGAN KASIH EMAS", 256, 548);
  ctx.fillText("KE YANG CUMA DATANG", 256, 598);
  ctx.fillText("WAKTU KAMU MATI.\"", 256, 648);

  ctx.fillStyle = "#15803d";
  ctx.fillRect(48, 774, 416, 76);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 25px sans-serif";
  ctx.fillText("BRANKAS +Rp 3,2M AMAN", 256, 822);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}
