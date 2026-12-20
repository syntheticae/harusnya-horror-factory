import * as THREE from "three";

const outdoorTextureCache = new Map<string, THREE.CanvasTexture>();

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

export function getWetAsphaltTexture(repeatX = 2, repeatY = 6): THREE.CanvasTexture {
  const key = `wet_asphalt_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(1101);

  ctx.fillStyle = "#12151b";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle wet puddle patches
  for (let i = 0; i < 36; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 28 + rand() * 72;
    const ry = 18 + rand() * 56;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(42, 54, 72, 0.34)");
    g.addColorStop(1, "rgba(18, 21, 27, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Asphalt aggregate speckle
  for (let i = 0; i < 4800; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.16)";
    ctx.fillRect(x, y, 2, 2);
  }

  // Dashed weathered yellow-white lane center line
  ctx.fillStyle = "rgba(226, 194, 117, 0.72)";
  ctx.fillRect(247, 24, 18, 180);
  ctx.fillRect(247, 280, 18, 180);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getSoftFogTexture(): THREE.CanvasTexture {
  const key = "soft_fog_cloud";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.clearRect(0, 0, 512, 256);

  const blobs = [
    [130, 130, 120, 0.42],
    [260, 118, 145, 0.52],
    [385, 136, 115, 0.38],
    [220, 155, 110, 0.32],
  ] as const;

  for (const [bx, by, br, alpha] of blobs) {
    const g = ctx.createRadialGradient(bx, by, 8, bx, by, br);
    g.addColorStop(0, `rgba(226, 238, 255, ${alpha})`);
    g.addColorStop(0.55, `rgba(200, 220, 245, ${alpha * 0.4})`);
    g.addColorStop(1, "rgba(200, 220, 245, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getBusStopSignTexture(): THREE.CanvasTexture {
  const key = "halte_km19_sign";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = "#17202b";
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 488, 232);

  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(24, 24, 464, 58);

  ctx.fillStyle = "#111827";
  ctx.font = "bold 36px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("HALTE KILOMETER 19", 256, 66);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 32px monospace";
  ctx.fillText("BUS TERAKHIR : 21.00 WIB", 256, 146);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("JALUR LAMA - RAWAN LONGSOR", 256, 206);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getBridgeWarningSignTexture(): THREE.CanvasTexture {
  const key = "bridge_warning_km19";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(0, 0, 512, 256);

  // Diagonal hazard stripes top & bottom
  ctx.fillStyle = "#111317";
  for (let x = -40; x < 560; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 24, 0);
    ctx.lineTo(x + 6, 40);
    ctx.lineTo(x - 18, 40);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, 216);
    ctx.lineTo(x + 24, 216);
    ctx.lineTo(x + 6, 256);
    ctx.lineTo(x - 18, 256);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = "#111317";
  ctx.font = "bold 40px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("AWAS! JALAN PUTUS", 256, 108);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 30px monospace";
  ctx.fillText("JEMBATAN KM 19 RUNTUH", 256, 152);

  ctx.fillStyle = "#1f2937";
  ctx.font = "bold 24px monospace";
  ctx.fillText("DITUTUP SEJAK NOV 2018", 256, 190);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getKm19LetterTexture(): THREE.CanvasTexture {
  const key = "km19_archival_letter";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(1914);

  ctx.fillStyle = "#dfd2b5";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(92, 68, 42, 0.08)" : "rgba(255, 248, 232, 0.08)";
    ctx.fillRect(rand() * 512, rand() * 640, 3, 3);
  }

  ctx.strokeStyle = "#5c4328";
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 464, 592);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 28px monospace";
  ctx.textAlign = "center";
  ctx.fillText("ARSIP KEJADIAN KHUSUS", 256, 76);

  ctx.fillStyle = "#1f1812";
  ctx.font = "bold 25px sans-serif";
  ctx.fillText("LONGSOR JEMBATAN KM 19", 256, 120);

  ctx.strokeStyle = "#8c6d46";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 142);
  ctx.lineTo(464, 142);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#2b2118";
  ctx.font = "bold 23px monospace";
  const lines = [
    "TANGGAL  : 14 NOV 2018",
    "WAKTU    : 23.15 WIB",
    "LOKASI   : HALTE KM 19",
    "STATUS   : BUS TERJATUH",
  ];
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 52, 195 + idx * 46);
  });

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(46, 376, 420, 128);
  ctx.strokeStyle = "#991b1b";
  ctx.strokeRect(46, 376, 420, 128);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 24px monospace";
  ctx.fillText("NAMA KORBAN HILANG:", 66, 420);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("RATNA SARI (24 THN)", 66, 468);

  ctx.fillStyle = "#4b3828";
  ctx.font = "italic 21px sans-serif";
  ctx.fillText("Menunggu bus menuju rumah...", 54, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getRondaScheduleSignTexture(): THREE.CanvasTexture {
  const key = "pos_ronda_sign";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = "#2d1f14";
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = "#a16207";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 232);

  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 33px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("POS RONDA UJUNG HUTAN", 256, 66);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 24px monospace";
  ctx.fillText("JAGA MALAM : 00.00 - 04.00", 256, 124);

  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 23px sans-serif";
  ctx.fillText("LARANGAN: JIKA 3 KETUKAN HUTAN,", 256, 174);
  ctx.fillText("JANGAN KELUAR POS!", 256, 208);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getRondaLogbookTexture(): THREE.CanvasTexture {
  const key = "pos_ronda_logbook";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(1202);

  ctx.fillStyle = "#e6dec8";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(70, 55, 40, 0.06)" : "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(rand() * 512, rand() * 640, 2, 2);
  }

  // Notebook ruling
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 28px serif";
  ctx.textAlign = "center";
  ctx.fillText("BUKU CATATAN RONDA", 256, 64);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 20px monospace";
  ctx.fillText("POS UJUNG HUTAN • SHIFT 02:00 WIB", 256, 98);

  const rows = [
    ["02/12", "DAMAR", "Aman - 3x ketuk"],
    ["04/12", "DAMAR", "Hutan berkabut"],
    ["06/12", "DAMAR", "Kotak terbuka"],
    ["08/12", "DAMAR", "Suara dari timur"],
    ["MALAM INI", "DAMAR", "02:00 WIB (SAH)"],
  ];

  ctx.textAlign = "left";
  rows.forEach((row, idx) => {
    const y = 166 + idx * 82;
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, y + 36);
    ctx.lineTo(476, y + 36);
    ctx.stroke();

    const isLast = idx === rows.length - 1;
    ctx.fillStyle = isLast ? "#991b1b" : "#334155";
    ctx.font = "bold 20px monospace";
    ctx.fillText(row[0], 42, y - 6);

    ctx.fillStyle = isLast ? "#b91c1c" : "#0f172a";
    ctx.font = "italic bold 30px serif";
    ctx.fillText(row[1], 178, y - 4);

    ctx.fillStyle = isLast ? "#7f1d1d" : "#475569";
    ctx.font = "19px monospace";
    ctx.fillText(row[2], 178, y + 24);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getStationTileTexture(repeatX = 2, repeatY = 6): THREE.CanvasTexture {
  const key = `station_tile_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(1301);

  ctx.fillStyle = "#0e1918";
  ctx.fillRect(0, 0, 512, 512);

  // Tile grid lines
  ctx.strokeStyle = "rgba(4, 13, 12, 0.72)";
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  for (let i = 0; i < 3200; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(153,246,228,0.035)" : "rgba(0,0,0,0.18)";
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }

  // Worn yellow tactile platform safety line along left track edge
  ctx.fillStyle = "rgba(217, 119, 6, 0.76)";
  ctx.fillRect(14, 0, 34, 512);
  ctx.fillStyle = "#78350f";
  for (let y = 12; y < 512; y += 28) {
    ctx.fillRect(20, y, 22, 12);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getStationBoardTexture(mode: "normal" | "twist"): THREE.CanvasTexture {
  const key = `station_board_${mode}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(640, 280);
  ctx.fillStyle = "#061110";
  ctx.fillRect(0, 0, 640, 280);

  const isTwist = mode === "twist";
  ctx.strokeStyle = isTwist ? "#b91c1c" : "#0f766e";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 620, 260);

  ctx.fillStyle = isTwist ? "#7f1d1d" : "#0d3b37";
  ctx.fillRect(22, 22, 596, 56);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fecaca" : "#99f6e4";
  ctx.font = "bold 28px monospace";
  ctx.fillText(
    isTwist ? "PERINGATAN JADWAL MALAM" : "STASIUN AKHIR • 23:48 WIB",
    320,
    60
  );

  ctx.textAlign = "left";
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 25px monospace";
  ctx.fillText("KERETA MALAM : 3 GERBONG (01-03)", 36, 128);
  ctx.fillText("STATUS PERON : TUTUP 22:00 WIB", 36, 168);

  ctx.fillStyle = isTwist ? "rgba(185, 28, 28, 0.25)" : "rgba(15, 118, 110, 0.22)";
  ctx.fillRect(30, 192, 580, 62);
  ctx.strokeStyle = isTwist ? "#ef4444" : "#14b8a6";
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 192, 580, 62);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#5eead4";
  ctx.font = "bold 26px monospace";
  ctx.fillText(
    isTwist ? "> GERBONG 04 : MENUNGGU 1 PENUMPANG" : "> PERON 04   : TIDAK AKTIF",
    46,
    232
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getCarriage04PlateTexture(): THREE.CanvasTexture {
  const key = "carriage_04_plate";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = "#0f1c1c";
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = "#5eead4";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.textAlign = "center";
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 54px monospace";
  ctx.fillText("GERBONG 04", 256, 84);
  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 24px monospace";
  ctx.fillText("KHUSUS PENUMPANG MALAM", 256, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getTrainTicket13Texture(): THREE.CanvasTexture {
  const key = "train_ticket_ep13";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(1304);

  ctx.fillStyle = "#ded5bf";
  ctx.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(60, 48, 34, 0.08)" : "rgba(255, 255, 240, 0.08)";
    ctx.fillRect(rand() * 512, rand() * 640, 3, 3);
  }

  ctx.strokeStyle = "#1f2937";
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, 464, 592);

  ctx.fillStyle = "#111827";
  ctx.font = "bold 26px monospace";
  ctx.textAlign = "center";
  ctx.fillText("KARCIS KERETA MALAM", 256, 76);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 36px monospace";
  ctx.fillText("GERBONG 04", 256, 124);

  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 148);
  ctx.lineTo(466, 148);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 23px monospace";
  const rows = [
    "TANGGAL : 11 DES 2014",
    "WAKTU   : 23:48 WIB",
    "KURSI   : 04-B (TERAKHIR)",
    "RIWAYAT : ANJLOK KM 14",
  ];
  rows.forEach((r, idx) => {
    ctx.fillText(r, 48, 200 + idx * 46);
  });

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(46, 340, 420, 114);
  ctx.strokeStyle = "#991b1b";
  ctx.strokeRect(46, 340, 420, 114);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 27px monospace";
  ctx.textAlign = "center";
  ctx.fillText("STATUS: TIDAK BERLAKU", 256, 390);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("KECELAKAAN 12 TAHUN LALU", 256, 430);

  ctx.textAlign = "left";
  ctx.fillStyle = "#334155";
  ctx.font = "italic 20px sans-serif";
  ctx.fillText("Jangan duduk ke belakang...", 50, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getPorchTileTexture(repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  const key = `porch_tile_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(1402);

  ctx.fillStyle = "#2b1d1b";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "rgba(12, 10, 14, 0.72)";
  ctx.lineWidth = 5;
  for (let i = 0; i <= 512; i += 85) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  for (let i = 0; i < 2800; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(251,146,60,0.04)" : "rgba(0,0,0,0.16)";
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getCrateWaybill14Texture(): THREE.CanvasTexture {
  const key = "crate_waybill_ep14";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(1408);

  ctx.fillStyle = "#e2d6bc";
  ctx.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(75, 55, 35, 0.08)" : "rgba(255, 250, 238, 0.08)";
    ctx.fillRect(rand() * 512, rand() * 640, 3, 3);
  }

  ctx.strokeStyle = "#4b3828";
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, 464, 592);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 26px monospace";
  ctx.textAlign = "center";
  ctx.fillText("RESI PAKET KHUSUS", 256, 76);

  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 24px monospace";
  ctx.fillText("TANPA KURIR • MAGHRIB", 256, 118);

  ctx.strokeStyle = "#785c3a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 142);
  ctx.lineTo(466, 142);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#292524";
  ctx.font = "bold 23px monospace";
  const rows = [
    "PENERIMA : NADIA (RUMAH 14)",
    "TANGGAL  : HARI INI, 18:04",
    "ISI      : KUNCI PAGAR DEPAN",
    "STATUS   : SUDAH DITERIMA",
  ];
  rows.forEach((r, idx) => {
    ctx.fillText(r, 48, 196 + idx * 46);
  });

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(46, 340, 420, 118);
  ctx.strokeStyle = "#991b1b";
  ctx.strokeRect(46, 340, 420, 118);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 22px monospace";
  ctx.textAlign = "center";
  ctx.fillText("CATATAN PENGIRIM:", 256, 382);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 29px sans-serif";
  ctx.fillText("AKU SUDAH DI DALAM", 256, 432);

  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 20px sans-serif";
  ctx.fillText("Jangan lupa kunci pintu...", 50, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getWarehouseFloorTexture(repeatX = 3, repeatY = 3): THREE.CanvasTexture {
  const key = `warehouse_floor_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(1501);

  ctx.fillStyle = "#1b1714";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 42; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rad = 24 + rand() * 64;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, "rgba(62, 50, 40, 0.28)");
    g.addColorStop(1, "rgba(27, 23, 20, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Concrete expansion slab joints
  ctx.strokeStyle = "rgba(8, 6, 5, 0.8)";
  ctx.lineWidth = 4;
  for (const pos of [0, 256]) {
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(512, pos);
    ctx.stroke();
  }

  for (let i = 0; i < 900; i++) {
    const shade = 24 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgba(${shade + 8}, ${shade + 2}, ${shade - 4}, 0.22)`;
    ctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 3, 2 + rand() * 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getAuctionLotBoard15Texture(isTwist: boolean): THREE.CanvasTexture {
  const key = `auction_board_ep15_${isTwist ? "twist" : "normal"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 256);
  ctx.fillStyle = isTwist ? "#220909" : "#16120f";
  ctx.fillRect(0, 0, 768, 256);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#b45309";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 744, 232);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#fcd34d";
  ctx.font = "bold 26px monospace";
  ctx.textAlign = "center";
  ctx.fillText(
    isTwist ? "STATUS LELANG BARU" : "LELANG GUDANG MALAM • 23:00",
    384,
    72
  );

  ctx.strokeStyle = isTwist ? "rgba(239,68,68,0.55)" : "rgba(251,191,36,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 96);
  ctx.lineTo(704, 96);
  ctx.stroke();

  ctx.fillStyle = isTwist ? "#fef2f2" : "#fef3c7";
  ctx.font = isTwist ? "bold 32px sans-serif" : "bold 36px sans-serif";
  ctx.fillText(
    isTwist ? "LOT #10 • MENUNGGU PEMENANG BARU" : "LOT #09 • BRANKAS SEGEL • RP 15 JT",
    384,
    172
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getDebtDeed15Texture(): THREE.CanvasTexture {
  const key = "debt_deed_ep15";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(1509);

  ctx.fillStyle = "#ece0c6";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = `rgba(110, 82, 48, ${0.03 + rand() * 0.05})`;
    ctx.fillRect(rand() * 512, rand() * 640, 3 + rand() * 6, 2 + rand() * 4);
  }

  ctx.strokeStyle = "#451a03";
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 472, 600);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(28, 28, 456, 584);

  ctx.fillStyle = "#451a03";
  ctx.font = "bold 28px serif";
  ctx.textAlign = "center";
  ctx.fillText("AKTA PENGALIHAN UTANG", 256, 80);

  ctx.fillStyle = "#78350f";
  ctx.font = "bold 18px monospace";
  ctx.fillText("LAMPIRAN LELANG GUDANG LOT #09", 256, 112);

  ctx.strokeStyle = "#785c3a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 134);
  ctx.lineTo(466, 134);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 22px monospace";
  const rows = [
    "MODAL LELANG : RP 15.000.000",
    "BEBAN UTANG  : RP 4.800.000.000",
    "TENOR IKAT   : 3 GENERASI",
    "STATUS AKTA  : SAH & MENGIKAT",
  ];
  rows.forEach((r, idx) => {
    ctx.fillText(r, 46, 186 + idx * 44);
  });

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(46, 344, 420, 118);
  ctx.strokeStyle = "#991b1b";
  ctx.strokeRect(46, 344, 420, 118);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("PASAL 9 • KETENTUAN FINAL:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 25px sans-serif";
  ctx.fillText("LUNAS LELANG = PENANGGUNG", 256, 430);

  // Keep bottom-right clear for LayeredDocumentProp's 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 19px sans-serif";
  ctx.fillText("Tidak dapat dibatalkan...", 48, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getMudPlotTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
  const key = `mud_plot_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(1601);

  ctx.fillStyle = "#10161b";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 48; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rad = 20 + rand() * 56;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, "rgba(24, 42, 36, 0.34)");
    g.addColorStop(1, "rgba(16, 22, 27, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  }

  for (let i = 0; i < 750; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(22, 46, 34, 0.32)" : "rgba(38, 34, 28, 0.25)";
    ctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 4, 3 + rand() * 7);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getKavlingSign16Texture(): THREE.CanvasTexture {
  const key = "kavling_sign_ep16";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(640, 400);
  const rand = mulberry32(1616);

  ctx.fillStyle = "#e2d8be";
  ctx.fillRect(0, 0, 640, 400);

  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = `rgba(72, 62, 44, ${0.04 + rand() * 0.06})`;
    ctx.fillRect(rand() * 640, rand() * 400, 14 + rand() * 34, 2);
  }

  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 10;
  ctx.strokeRect(16, 16, 608, 368);

  ctx.fillStyle = "#991b1b";
  ctx.fillRect(26, 26, 588, 92);

  ctx.fillStyle = "#fef2f2";
  ctx.font = "bold 46px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DIJUAL MURAH", 320, 88);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 36px monospace";
  ctx.fillText("KAVLING 1.000 M2", 320, 198);

  ctx.fillStyle = "#b91c1c";
  ctx.font = "bold 54px sans-serif";
  ctx.fillText("RP 40 JUTA", 320, 282);

  ctx.fillStyle = "#334155";
  ctx.font = "bold 24px monospace";
  ctx.fillText("BUTUH CEPAT • LANGSUNG BALIK NAMA", 320, 344);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getKavlingDeed16Texture(): THREE.CanvasTexture {
  const key = "kavling_deed_ep16";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(1640);

  ctx.fillStyle = "#e7dec9";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = `rgba(92, 76, 56, ${0.03 + rand() * 0.05})`;
    ctx.fillRect(rand() * 512, rand() * 640, 3 + rand() * 6, 2 + rand() * 4);
  }

  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 472, 600);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(28, 28, 456, 584);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 28px serif";
  ctx.textAlign = "center";
  ctx.fillText("RIWAYAT KAVLING #07", 256, 80);

  ctx.fillStyle = "#475569";
  ctx.font = "bold 18px monospace";
  ctx.fillText("CATATAN TRANSAKSI DESA UJUNG KABUT", 256, 112);

  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 134);
  ctx.lineTo(466, 134);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 22px monospace";
  const rows = [
    "PASAR SEKITAR : RP 2 MILIAR",
    "HARGA JUAL    : RP 40 JUTA",
    "TERJUAL       : 6X DALAM 1 THN",
    "CALON KE-7    : SARI (Malam Ini)",
  ];
  rows.forEach((r, idx) => {
    ctx.fillText(r, 46, 186 + idx * 44);
  });

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(46, 344, 420, 118);
  ctx.strokeStyle = "#991b1b";
  ctx.strokeRect(46, 344, 420, 118);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("POLA ANOMALI TERCATAT:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 25px sans-serif";
  ctx.fillText("DIJUAL KEMBALI HARI KE-7", 256, 430);

  // Keep bottom-right clear for LayeredDocumentProp's 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 19px sans-serif";
  ctx.fillText("Giliran berikutnya menunggu...", 48, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getGravestone16Texture(showSariName: boolean): THREE.CanvasTexture {
  const key = `gravestone_ep16_${showSariName ? "named" : "blank"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(384, 512);
  const rand = mulberry32(1699);

  ctx.fillStyle = "#3f4650";
  ctx.fillRect(0, 0, 384, 512);

  for (let i = 0; i < 42; i++) {
    const x = rand() * 384;
    const y = rand() * 512;
    const rad = 18 + rand() * 48;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, "rgba(24, 48, 38, 0.35)");
    g.addColorStop(1, "rgba(63, 70, 80, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 384, 512);
  }

  for (let i = 0; i < 550; i++) {
    ctx.fillStyle = `rgba(18, 22, 26, ${0.12 + rand() * 0.16})`;
    ctx.fillRect(rand() * 384, rand() * 512, 2 + rand() * 4, 2 + rand() * 3);
  }

  ctx.strokeStyle = showSariName ? "#991b1b" : "#272d35";
  ctx.lineWidth = 6;
  ctx.strokeRect(22, 22, 340, 468);

  if (showSariName) {
    ctx.fillStyle = "rgba(127, 29, 29, 0.25)";
    ctx.fillRect(42, 124, 300, 260);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 56px serif";
    ctx.fillText("S A R I", 192, 210);

    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(82, 236);
    ctx.lineTo(302, 236);
    ctx.stroke();

    ctx.fillStyle = "#fecaca";
    ctx.font = "bold 28px monospace";
    ctx.fillText("PEMILIK #07", 192, 290);
    ctx.fillStyle = "#f87171";
    ctx.font = "bold 32px monospace";
    ctx.fillText("HARI KE-1", 192, 344);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}



export function getPawnSign17Texture(isTwist: boolean): THREE.CanvasTexture {
  const key = `pawn_sign_ep17_${isTwist ? "twist" : "normal"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 256);
  ctx.fillStyle = isTwist ? "#240808" : "#181007";
  ctx.fillRect(0, 0, 768, 256);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 744, 232);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 26px monospace";
  ctx.textAlign = "center";
  ctx.fillText(
    isTwist ? "JATUH TEMPO MALAM INI" : "GADAI 24 JAM • BUNGA 0%",
    384,
    72
  );

  ctx.strokeStyle = isTwist ? "rgba(239,68,68,0.55)" : "rgba(245,158,11,0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 96);
  ctx.lineTo(704, 96);
  ctx.stroke();

  ctx.fillStyle = isTwist ? "#fef2f2" : "#fef3c7";
  ctx.font = isTwist ? "bold 31px sans-serif" : "bold 34px sans-serif";
  ctx.fillText(
    isTwist ? "SISA WAKTU HIDUP: 11 MENIT" : "CAIR RP 100 JUTA TANPA KTP",
    384,
    172
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getWatchDial17Texture(): THREE.CanvasTexture {
  const key = "watch_dial_ep17";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = "#171412";
  ctx.fillRect(0, 0, 512, 512);

  ctx.beginPath();
  ctx.arc(256, 256, 236, 0, Math.PI * 2);
  ctx.fillStyle = "#f2e7cf";
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#92400e";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(256, 256, 198, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#451a03";
  ctx.stroke();

  for (let i = 0; i < 60; i++) {
    const ang = (i / 60) * Math.PI * 2;
    const isMajor = i % 5 === 0;
    const r0 = isMajor ? 186 : 194;
    const r1 = 210;
    ctx.strokeStyle = isMajor ? "#1c1917" : "#785c3a";
    ctx.lineWidth = isMajor ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(ang) * r0, 256 + Math.sin(ang) * r0);
    ctx.lineTo(256 + Math.cos(ang) * r1, 256 + Math.sin(ang) * r1);
    ctx.stroke();
  }

  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 40px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("XII", 256, 108);
  ctx.fillText("III", 404, 258);
  ctx.fillText("VI", 256, 404);
  ctx.fillText("IX", 108, 258);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 22px monospace";
  ctx.fillText("BUNGA 0%", 256, 336);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getPawnDeed17Texture(): THREE.CanvasTexture {
  const key = "pawn_deed_ep17";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(1717);

  ctx.fillStyle = "#ece0c6";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 620; i++) {
    ctx.fillStyle = `rgba(110, 82, 48, ${0.03 + rand() * 0.05})`;
    ctx.fillRect(rand() * 512, rand() * 640, 3 + rand() * 6, 2 + rand() * 4);
  }

  ctx.strokeStyle = "#451a03";
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 472, 600);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(28, 28, 456, 584);

  ctx.fillStyle = "#451a03";
  ctx.font = "bold 28px serif";
  ctx.textAlign = "center";
  ctx.fillText("SURAT GADAI DARURAT", 256, 80);

  ctx.fillStyle = "#78350f";
  ctx.font = "bold 18px monospace";
  ctx.fillText("LOKET MALAM • SERI #17", 256, 112);

  ctx.strokeStyle = "#785c3a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 134);
  ctx.lineTo(466, 134);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 22px monospace";
  const rows = [
    "PINJAMAN   : RP 100.000.000",
    "BUNGA UANG : 0% PER BULAN",
    "JAMINAN    : JAM TANGAN PRIBADI",
    "JATUH TEMPO: 12 MENIT LAGI",
  ];
  rows.forEach((r, idx) => {
    ctx.fillText(r, 46, 186 + idx * 44);
  });

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(46, 344, 420, 118);
  ctx.strokeStyle = "#991b1b";
  ctx.strokeRect(46, 344, 420, 118);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("DENDA KETERLAMBATAN:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 25px sans-serif";
  ctx.fillText("1 HARI = 1 TAHUN USIA", 256, 430);

  // Keep bottom-right clear for LayeredDocumentProp's 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 19px sans-serif";
  ctx.fillText("Tidak bisa ditebus ulang...", 48, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getShiftBoard18Texture(isTwist: boolean): THREE.CanvasTexture {
  const key = `shift_board_ep18_${isTwist ? "twist" : "normal"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 256);
  ctx.fillStyle = isTwist ? "#22080a" : "#061715";
  ctx.fillRect(0, 0, 768, 256);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#14b8a6";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 744, 232);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#5eead4";
  ctx.font = "bold 26px monospace";
  ctx.textAlign = "center";
  ctx.fillText(
    isTwist ? "SHIFT AKTIF: NADIA" : "GUDANG LOGISTIK SEKTOR 18",
    384,
    72
  );

  ctx.strokeStyle = isTwist ? "rgba(239,68,68,0.55)" : "rgba(20,184,166,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 96);
  ctx.lineTo(704, 96);
  ctx.stroke();

  ctx.fillStyle = isTwist ? "#fef2f2" : "#ccfbf1";
  ctx.font = isTwist ? "bold 31px sans-serif" : "bold 34px sans-serif";
  ctx.fillText(
    isTwist ? "STATUS: KLAIM RP 3,5 M CAIR" : "GAJI JAGA: RP 25 JT / MINGGU",
    384,
    172
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getManifestDeed18Texture(): THREE.CanvasTexture {
  const key = "manifest_deed_ep18";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(1818);

  ctx.fillStyle = "#e6dfd0";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 620; i++) {
    ctx.fillStyle = `rgba(62, 82, 78, ${0.03 + rand() * 0.05})`;
    ctx.fillRect(rand() * 512, rand() * 640, 3 + rand() * 6, 2 + rand() * 4);
  }

  ctx.strokeStyle = "#134e4a";
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 472, 600);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(28, 28, 456, 584);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 28px serif";
  ctx.textAlign = "center";
  ctx.fillText("MANIFEST KARGO #18", 256, 80);

  ctx.fillStyle = "#0f766e";
  ctx.font = "bold 18px monospace";
  ctx.fillText("POLIS ASURANSI SHIFT MALAM", 256, 112);

  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 134);
  ctx.lineTo(466, 134);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 22px monospace";
  const rows = [
    "UPAH SHIFT : RP 25.000.000",
    "POLIS JIWA : RP 3.500.000.000",
    "MUATAN     : PENJAGA SEBELUMNYA",
    "SHIFT BARU : NADIA (02:00 WIB)",
  ];
  rows.forEach((r, idx) => {
    ctx.fillText(r, 46, 186 + idx * 44);
  });

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(46, 344, 420, 118);
  ctx.strokeStyle = "#991b1b";
  ctx.strokeRect(46, 344, 420, 118);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("STATUS KLAIM POLIS:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("KLAIM ASURANSI: AKTIF", 256, 430);

  // Keep bottom-right clear for LayeredDocumentProp's 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 19px sans-serif";
  ctx.fillText("Tertanda Mandor Sektor 18...", 48, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getContainerSteel18Texture(): THREE.CanvasTexture {
  const key = "container_steel_ep18";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = "#0e2221";
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x += 32) {
    ctx.fillStyle = "#163533";
    ctx.fillRect(x, 0, 14, 512);
    ctx.fillStyle = "#071413";
    ctx.fillRect(x + 14, 0, 18, 512);
  }

  ctx.fillStyle = "rgba(94, 234, 212, 0.18)";
  ctx.font = "bold 44px monospace";
  ctx.textAlign = "center";
  ctx.fillText("SEKTOR 18", 256, 260);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getWarungBanner19Texture(): THREE.CanvasTexture {
  const key = "warung_banner_ep19";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 256);
  ctx.fillStyle = "#ea580c";
  ctx.fillRect(0, 0, 768, 256);

  ctx.strokeStyle = "#fef3c7";
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 740, 228);

  ctx.fillStyle = "#7c2d12";
  ctx.fillRect(28, 28, 712, 64);

  ctx.fillStyle = "#fef3c7";
  ctx.font = "bold 36px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("WARUNG SOTO LINTAS", 384, 72);

  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText("BUKA MAGHRIB • CUMA RP 1.000", 384, 152);

  ctx.fillStyle = "#fff7ed";
  ctx.font = "bold 22px monospace";
  ctx.fillText("HANGAT • SEGAR • TEMANI MALAMMU", 384, 206);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getWarungReceipt19Texture(): THREE.CanvasTexture {
  const key = "warung_receipt_ep19";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(1919);
  ctx.fillStyle = "#e7d8a8";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(120, 82, 34, 0.10)" : "rgba(68, 42, 18, 0.08)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#57391e";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.fillStyle = "#57391e";
  ctx.font = "bold 30px monospace";
  ctx.textAlign = "center";
  ctx.fillText("NOTA WARUNG LINTAS", 256, 78);

  ctx.fillStyle = "#78350f";
  ctx.font = "bold 20px monospace";
  ctx.fillText("PESANAN MALAM JALUR HUTAN", 256, 114);

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 138);
  ctx.lineTo(464, 138);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#292524";
  ctx.font = "bold 24px monospace";
  ctx.fillText("1 PORSI SOTO HANGAT", 52, 198);
  ctx.fillText("HARGA SPANDUK : RP 1.000", 52, 240);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 26px monospace";
  ctx.fillText("TGL : 12 OKT 2016", 52, 304);

  ctx.fillStyle = "rgba(153, 27, 27, 0.11)";
  ctx.fillRect(42, 336, 428, 134);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 134);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("CATATAN PEMBAYARAN:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("BAYAR: TEMAN DUDUK", 256, 434);

  // Keep bottom-right clear for LayeredDocumentProp's 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 19px sans-serif";
  ctx.fillText("Sudah 10 tahun menunggu...", 48, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getLandslideSign19Texture(): THREE.CanvasTexture {
  const key = "landslide_sign_ep19";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 256);
  const rand = mulberry32(1909);
  ctx.fillStyle = "#2a1e16";
  ctx.fillRect(0, 0, 768, 256);

  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(0,0,0,0.18)" : "rgba(120,84,52,0.12)";
    ctx.fillRect(rand() * 768, rand() * 256, 12, 3);
  }

  ctx.strokeStyle = "#b91c1c";
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 740, 228);

  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 36px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("LOKASI LONGSOR", 384, 74);

  ctx.fillStyle = "#fef2f2";
  ctx.font = "bold 30px monospace";
  ctx.fillText("12 OKT 2016 • 7 KORBAN", 384, 144);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 24px monospace";
  ctx.fillText("DILARANG BERHENTI SAAT MAGHRIB", 384, 204);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getWellPlaque20Texture(isTwist: boolean): THREE.CanvasTexture {
  const key = `well_plaque_ep20_${isTwist ? "twist" : "normal"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 256);
  ctx.fillStyle = isTwist ? "#1f070a" : "#0b1420";
  ctx.fillRect(0, 0, 768, 256);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#60a5fa";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 744, 232);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#93c5fd";
  ctx.font = isTwist ? "bold 30px sans-serif" : "bold 27px monospace";
  ctx.textAlign = "center";
  ctx.fillText(
    isTwist ? "PENYEWA KE-4: RATNA" : "KONTRAKAN RP 300 RB/BLN",
    384,
    82
  );

  ctx.strokeStyle = isTwist ? "rgba(239,68,68,0.55)" : "rgba(147,197,253,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 108);
  ctx.lineTo(704, 108);
  ctx.stroke();

  ctx.fillStyle = isTwist ? "#fef2f2" : "#e0f2fe";
  ctx.font = isTwist ? "bold 32px sans-serif" : "bold 30px sans-serif";
  ctx.fillText(
    isTwist ? "SEWA LUNAS SELAMANYA" : "TUTUP SUMUR JAM 02.00",
    384,
    176
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getWellNote20Texture(): THREE.CanvasTexture {
  const key = "well_note_ep20";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(2020);
  ctx.fillStyle = "#cfd6d2";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(30, 41, 59, 0.12)" : "rgba(15, 23, 42, 0.08)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 30px monospace";
  ctx.textAlign = "center";
  ctx.fillText("PESAN PENYEWA NO. 3", 256, 82);

  ctx.fillStyle = "#334155";
  ctx.font = "bold 20px monospace";
  ctx.fillText("DITEMUKAN DI EMBER SUMUR", 256, 118);

  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 142);
  ctx.lineTo(464, 142);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 24px monospace";
  ctx.fillText("3 KUNCI TERTINGGAL", 52, 206);
  ctx.fillText("SEWA : RP 300 RIBU/BLN", 52, 248);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 27px monospace";
  ctx.fillText("JANGAN TENGOK SUMUR", 52, 310);

  ctx.fillStyle = "rgba(153, 27, 27, 0.11)";
  ctx.fillRect(42, 342, 428, 132);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 342, 428, 132);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("ATURAN PEMILIK LAMA:", 256, 388);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("IA MENUNGGU DI BAWAH", 256, 438);

  // Keep bottom-right clear for LayeredDocumentProp's 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 19px sans-serif";
  ctx.fillText("Kalau ember naik sendiri...", 48, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}


export function getCobbleStone20Texture(repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  const key = `cobblestone_ep20_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(2044);
  ctx.fillStyle = "#141a21";
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 6;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 34 + Math.floor(rand() * 24);
      const moss = rand() > 0.72;
      ctx.fillStyle = moss
        ? `rgb(${shade - 6}, ${shade + 12}, ${shade - 4})`
        : `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
      ctx.fillRect(c * cw + offset + 3, r * rh + 3, cw - 6, rh - 6);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getSpbuFascia21Texture(): THREE.CanvasTexture {
  const key = "spbu_fascia_ep21";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 256);
  const rand = mulberry32(2112);
  ctx.fillStyle = "#b91c1c";
  ctx.fillRect(0, 0, 768, 256);

  ctx.fillStyle = "#e7e5e4";
  ctx.fillRect(0, 96, 768, 132);

  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(0,0,0,0.16)" : "rgba(120,53,15,0.12)";
    ctx.fillRect(rand() * 768, rand() * 256, 10, 4);
  }

  ctx.strokeStyle = "#fef3c7";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 748, 236);

  ctx.fillStyle = "#fef2f2";
  ctx.font = "bold 36px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SPBU 34.112 • JALUR LINTAS", 384, 64);

  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 42px sans-serif";
  ctx.fillText("PREMIUM RP 4.500 / LITER", 384, 178);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getPumpDisplay21Texture(isTwist: boolean): THREE.CanvasTexture {
  const key = `pump_display_ep21_${isTwist ? "twist" : "normal"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = isTwist ? "#2b0608" : "#0b1f16";
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#34d399";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 232);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#fbbf24";
  ctx.font = "bold 34px monospace";
  ctx.textAlign = "center";
  ctx.fillText(
    isTwist ? "TGL: 14 MEI 2008" : "LITER : 12.40",
    256,
    92
  );

  ctx.strokeStyle = isTwist ? "rgba(239,68,68,0.45)" : "rgba(52,211,153,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 122);
  ctx.lineTo(470, 122);
  ctx.stroke();

  ctx.fillStyle = isTwist ? "#fef2f2" : "#6ee7b7";
  ctx.font = isTwist ? "bold 46px sans-serif" : "bold 40px monospace";
  ctx.fillText(
    isTwist ? "KEBAKARAN" : "RP 4.500 / L",
    256,
    194
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFuelReceipt21Texture(): THREE.CanvasTexture {
  const key = "fuel_receipt_ep21";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(2121);
  ctx.fillStyle = "#dfd6c5";
  ctx.fillRect(0, 0, 512, 640);

  // Subtle scorch edges
  const grad = ctx.createRadialGradient(256, 320, 120, 256, 320, 390);
  grad.addColorStop(0, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(28,18,10,0.42)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(60,40,20,0.10)" : "rgba(0,0,0,0.08)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#44403c";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 32px monospace";
  ctx.textAlign = "center";
  ctx.fillText("STRUK SPBU 34.112", 256, 82);

  ctx.fillStyle = "#57534e";
  ctx.font = "bold 20px monospace";
  ctx.fillText("JALUR HUTAN KM 24 • POMPA 02", 256, 118);

  ctx.strokeStyle = "#57534e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 142);
  ctx.lineTo(464, 142);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 25px monospace";
  ctx.fillText("PREMIUM RP 4.500 / L", 52, 206);
  ctx.fillText("TOTAL   : RP 55.800", 52, 248);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 28px monospace";
  ctx.fillText("TGL: 14 MEI 2008", 52, 312);

  ctx.fillStyle = "rgba(153, 27, 27, 0.12)";
  ctx.fillRect(42, 344, 428, 132);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 344, 428, 132);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("CATATAN PENGELUAR:", 256, 390);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("TIDAK PERNAH KELUAR", 256, 440);

  // Keep bottom-right clear for LayeredDocumentProp's 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 19px sans-serif";
  ctx.fillText("Status SPBU: Terbakar habis...", 48, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFireWarning21Texture(): THREE.CanvasTexture {
  const key = "fire_warning_ep21";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 256);
  const rand = mulberry32(2108);
  ctx.fillStyle = "#261712";
  ctx.fillRect(0, 0, 768, 256);

  for (let i = 0; i < 480; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(0,0,0,0.22)" : "rgba(140,65,30,0.12)";
    ctx.fillRect(rand() * 768, rand() * 256, 12, 4);
  }

  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 740, 228);

  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 36px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DITUTUP PERMANEN", 384, 72);

  ctx.fillStyle = "#fef2f2";
  ctx.font = "bold 30px monospace";
  ctx.fillText("BEKAS KEBAKARAN • 14 MEI 2008", 384, 144);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 24px monospace";
  ctx.fillText("DILARANG MASUK AREA SPBU", 384, 204);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getMarketSign22Texture(isTwist: boolean): THREE.CanvasTexture {
  const key = `market_sign_ep22_${isTwist ? "twist" : "normal"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 256);
  ctx.fillStyle = isTwist ? "#22070a" : "#271a11";
  ctx.fillRect(0, 0, 768, 256);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#d97706";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 744, 232);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = isTwist ? "bold 32px sans-serif" : "bold 28px monospace";
  ctx.textAlign = "center";
  ctx.fillText(
    isTwist ? "PEMILIK BARU: SARI" : "PASAR LOAK MALAM",
    384,
    82
  );

  ctx.strokeStyle = isTwist ? "rgba(239,68,68,0.55)" : "rgba(217,119,6,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 108);
  ctx.lineTo(704, 108);
  ctx.stroke();

  ctx.fillStyle = isTwist ? "#fef2f2" : "#fed7aa";
  ctx.font = isTwist ? "bold 32px sans-serif" : "bold 30px sans-serif";
  ctx.fillText(
    isTwist ? "PERTUKARAN SELESAI" : "CERMIN ANTIK RP 50.000",
    384,
    176
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getMirrorGlass22Texture(isGrinTwist: boolean): THREE.CanvasTexture {
  const key = `mirror_glass_ep22_${isGrinTwist ? "grin" : "dim"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 768);
  const rand = mulberry32(isGrinTwist ? 2299 : 2201);

  const bg = ctx.createRadialGradient(256, 360, 40, 256, 384, 420);
  bg.addColorStop(0, isGrinTwist ? "#333942" : "#444a52");
  bg.addColorStop(1, "#0d1117");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 768);

  // Antique foxing patina specks
  for (let i = 0; i < 480; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(210,190,150,0.06)" : "rgba(0,0,0,0.18)";
    ctx.fillRect(rand() * 512, rand() * 768, 4, 4);
  }

  // Diagonal mirror sheen streaks
  ctx.fillStyle = "rgba(226, 232, 240, 0.06)";
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.lineTo(140, 0);
  ctx.lineTo(400, 768);
  ctx.lineTo(300, 768);
  ctx.closePath();
  ctx.fill();

  if (!isGrinTwist) {
    // Subtle dark faint silhouette when glancing dimly
    ctx.fillStyle = "rgba(18, 20, 26, 0.55)";
    ctx.beginPath();
    ctx.arc(256, 290, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(166, 390, 180, 320);
  } else {
    // Unmistakable sinister pale grinning reflection staring dead-center
    ctx.fillStyle = "rgba(15, 16, 22, 0.88)";
    ctx.fillRect(156, 405, 200, 363);

    // Hair silhouette framing pale face
    ctx.fillStyle = "#08090c";
    ctx.beginPath();
    ctx.ellipse(256, 286, 122, 148, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pale eerie face
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.ellipse(256, 288, 92, 108, 0, 0, Math.PI * 2);
    ctx.fill();

    // Deep hollow eye sockets + piercing pinpoint glowing eyes
    ctx.fillStyle = "#090a0f";
    ctx.beginPath();
    ctx.ellipse(214, 268, 22, 17, -0.1, 0, Math.PI * 2);
    ctx.ellipse(298, 268, 22, 17, 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(214, 268, 5.5, 0, Math.PI * 2);
    ctx.arc(298, 268, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Wide unnaturally stretched dark crimson-black grin
    ctx.strokeStyle = "#7f1d1d";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(256, 314, 62, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();

    ctx.strokeStyle = "#090a0f";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(256, 314, 58, 0.20 * Math.PI, 0.80 * Math.PI);
    ctx.stroke();

    // Subtle glass crack radial from hand knock spot
    ctx.strokeStyle = "rgba(226, 232, 240, 0.38)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(356, 480);
    ctx.lineTo(310, 440);
    ctx.moveTo(356, 480);
    ctx.lineTo(395, 520);
    ctx.moveTo(356, 480);
    ctx.lineTo(342, 545);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getMirrorTag22Texture(): THREE.CanvasTexture {
  const key = "mirror_tag_ep22";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(2244);
  ctx.fillStyle = "#e6d49f";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(110, 75, 30, 0.10)" : "rgba(60, 40, 15, 0.08)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#5c3d1e";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.fillStyle = "#451a03";
  ctx.font = "bold 30px monospace";
  ctx.textAlign = "center";
  ctx.fillText("LABEL LELANG ANTIK", 256, 82);

  ctx.fillStyle = "#78350f";
  ctx.font = "bold 20px monospace";
  ctx.fillText("CERMIN JATI NO. 09 • PASAR MALAM", 256, 118);

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 142);
  ctx.lineTo(464, 142);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 24px monospace";
  ctx.fillText("PEMILIK LAMA : 4 ORANG", 52, 206);
  ctx.fillText("HARGA        : RP 50.000", 52, 248);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 25px monospace";
  ctx.fillText("SEMUA HILANG TATAP KACA", 52, 312);

  ctx.fillStyle = "rgba(153, 27, 27, 0.12)";
  ctx.fillRect(42, 344, 428, 132);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 344, 428, 132);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("CATATAN DI BALIK BINGKAI:", 256, 390);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("MENUNGGU BERTUKAR TEMPAT", 256, 440);

  // Keep bottom-right clear for LayeredDocumentProp's 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 19px sans-serif";
  ctx.fillText("Jangan berkaca lewat 00.00...", 48, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getParkingSign23Texture(isTwist: boolean): THREE.CanvasTexture {
  const key = `parking_sign_ep23_${isTwist ? "twist" : "normal"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 256);
  ctx.fillStyle = isTwist ? "#22070a" : "#071f1c";
  ctx.fillRect(0, 0, 768, 256);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#14b8a6";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 744, 232);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#99f6e4";
  ctx.font = isTwist ? "bold 32px sans-serif" : "bold 28px monospace";
  ctx.textAlign = "center";
  ctx.fillText(
    isTwist ? "GERBANG TERKUNCI" : "BASEMENT PARKIR B3",
    384,
    82
  );

  ctx.strokeStyle = isTwist ? "rgba(239,68,68,0.55)" : "rgba(20,184,166,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 108);
  ctx.lineTo(704, 108);
  ctx.stroke();

  ctx.fillStyle = isTwist ? "#fef2f2" : "#ccfbf1";
  ctx.font = isTwist ? "bold 34px sans-serif" : "bold 31px sans-serif";
  ctx.fillText(
    isTwist ? "LUNAS: DIMAS" : "PARKIR GRATIS 24 JAM",
    384,
    176
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getDispenserScreen23Texture(isTwist: boolean): THREE.CanvasTexture {
  const key = `dispenser_screen_ep23_${isTwist ? "twist" : "normal"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = isTwist ? "#1f080a" : "#041a16";
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#10b981";
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 292);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#6ee7b7";
  ctx.font = "bold 26px monospace";
  ctx.textAlign = "center";
  ctx.fillText(isTwist ? "LEWAT 00:00 WIB" : "TARIF PARKIR MASUK", 256, 78);

  ctx.fillStyle = isTwist ? "#ef4444" : "#34d399";
  ctx.font = "bold 54px monospace";
  ctx.fillText(isTwist ? "KUOTA: 0" : "RP 0 / JAM", 256, 168);

  ctx.fillStyle = isTwist ? "#fef2f2" : "#a7f3d0";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "BAYAR: 1 PENGEMUDI" : "TEKAN TOMBOL KARCIS", 256, 246);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getParkingTicket23Texture(): THREE.CanvasTexture {
  const key = "parking_ticket_ep23";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(2344);
  ctx.fillStyle = "#e6ece9";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(15, 75, 65, 0.08)" : "rgba(15, 23, 42, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 30px monospace";
  ctx.textAlign = "center";
  ctx.fillText("KARCIS PARKIR B3", 256, 82);

  ctx.fillStyle = "#0f766e";
  ctx.font = "bold 20px monospace";
  ctx.fillText("MASUK: 23:58 WIB • MENARA TUA", 256, 118);

  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 142);
  ctx.lineTo(464, 142);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 25px monospace";
  ctx.fillText("TARIF MASUK : RP 0 / JAM", 52, 206);
  ctx.fillText("TARIF KOTA  : RP 15.000", 52, 248);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 26px monospace";
  ctx.fillText("DENDA >00:00: 1 NYAWA", 52, 312);

  ctx.fillStyle = "rgba(153, 27, 27, 0.12)";
  ctx.fillRect(42, 344, 428, 132);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 344, 428, 132);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("STATUS GERBANG KELUAR:", 256, 390);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("SISA KUOTA KELUAR: NOL", 256, 440);

  // Keep bottom-right clear for LayeredDocumentProp's 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 19px sans-serif";
  ctx.fillText("3 mobil belum keluar...", 48, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getKoperasiSign24Texture(isTwist: boolean): THREE.CanvasTexture {
  const key = `koperasi_sign_ep24_${isTwist ? "twist" : "normal"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 256);
  ctx.fillStyle = isTwist ? "#22070a" : "#261614";
  ctx.fillRect(0, 0, 768, 256);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f97316";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 744, 232);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#fed7aa";
  ctx.font = isTwist ? "bold 32px sans-serif" : "bold 28px monospace";
  ctx.textAlign = "center";
  ctx.fillText(
    isTwist ? "AKAD SAH • JATUH TEMPO" : "KOPERASI KILAT SENJA",
    384,
    82
  );

  ctx.strokeStyle = isTwist ? "rgba(239,68,68,0.55)" : "rgba(249,115,22,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 108);
  ctx.lineTo(704, 108);
  ctx.stroke();

  ctx.fillStyle = isTwist ? "#fef2f2" : "#fde68a";
  ctx.font = isTwist ? "bold 34px sans-serif" : "bold 30px sans-serif";
  ctx.fillText(
    isTwist ? "SUBUH INI: RATNA" : "CAIR RP 20 JUTA • BUNGA 0%",
    384,
    176
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCashBundle24Texture(isTwist: boolean): THREE.CanvasTexture {
  const key = `cash_bundle_ep24_${isTwist ? "leaves" : "cash"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(isTwist ? 2499 : 2401);

  if (!isTwist) {
    // Crisp stack of Rp 100.000 pink-red banknotes + paper belly band
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = "#fca5a5";
    ctx.fillRect(22, 22, 468, 468);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(36, 36, 440, 440);
    ctx.fillStyle = "#fef2f2";
    ctx.fillRect(196, 10, 120, 492);
    ctx.fillStyle = "#991b1b";
    ctx.font = "bold 24px monospace";
    ctx.textAlign = "center";
    ctx.fillText("100.000", 112, 266);
    ctx.fillText("RP 20 JT", 256, 266);
    ctx.fillText("100.000", 400, 266);
  } else {
    // Withered cemetery soil and cracked dry dead leaves
    ctx.fillStyle = "#2b1d12";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 65; i++) {
      ctx.save();
      ctx.translate(rand() * 512, rand() * 512);
      ctx.rotate(rand() * Math.PI * 2);
      ctx.fillStyle = rand() > 0.45 ? "#451a03" : "#3f2e18";
      ctx.beginPath();
      ctx.ellipse(0, 0, 48 + rand() * 26, 20 + rand() * 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(42, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getLoanContract24Texture(): THREE.CanvasTexture {
  const key = "loan_contract_ep24";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(2444);
  ctx.fillStyle = "#e8d6b3";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(110, 75, 30, 0.10)" : "rgba(60, 40, 15, 0.08)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#7c2d12";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.fillStyle = "#431407";
  ctx.font = "bold 28px monospace";
  ctx.textAlign = "center";
  ctx.fillText("AKAD KOPERASI SENJA", 256, 82);

  ctx.fillStyle = "#9a3412";
  ctx.font = "bold 20px monospace";
  ctx.fillText("CAP JEMPOL • TIKUNGAN DESA", 256, 118);

  ctx.strokeStyle = "#9a3412";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 142);
  ctx.lineTo(464, 142);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 24px monospace";
  ctx.fillText("PINJAMAN CAIR: RP 20 JUTA", 52, 206);
  ctx.fillText("CICILAN/BUNGA: RP 0", 52, 248);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 25px monospace";
  ctx.fillText("PASAL JAMINAN: 1 KELUARGA", 52, 312);

  ctx.fillStyle = "rgba(153, 27, 27, 0.12)";
  ctx.fillRect(42, 344, 428, 132);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 344, 428, 132);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("WAKTU PENJEMPUTAN:", 256, 390);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 25px sans-serif";
  ctx.fillText("JATUH TEMPO BESOK SUBUH", 256, 440);

  // Keep bottom-right clear for LayeredDocumentProp's 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 19px sans-serif";
  ctx.fillText("Tidak menagih uang kembali...", 48, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getPierSign25Texture(isTwist: boolean): THREE.CanvasTexture {
  const key = `pier_sign_ep25_${isTwist ? "twist" : "normal"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 256);
  ctx.fillStyle = isTwist ? "#22070a" : "#0b172a";
  ctx.fillRect(0, 0, 768, 256);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#38bdf8";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 744, 232);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#bae6fd";
  ctx.font = isTwist ? "bold 32px sans-serif" : "bold 28px monospace";
  ctx.textAlign = "center";
  ctx.fillText(
    isTwist ? "DERMAGA TUTUP 2011" : "PERAHU SEBERANG",
    384,
    82
  );

  ctx.strokeStyle = isTwist ? "rgba(239,68,68,0.55)" : "rgba(56,189,248,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 108);
  ctx.lineTo(704, 108);
  ctx.stroke();

  ctx.fillStyle = isTwist ? "#fef2f2" : "#e0f2fe";
  ctx.font = isTwist ? "bold 34px sans-serif" : "bold 31px sans-serif";
  ctx.fillText(
    isTwist ? "PENUMPANG: BAGAS" : "ONGKOS RP 2.000",
    384,
    176
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFareBox25Texture(isTwist: boolean): THREE.CanvasTexture {
  const key = `fare_box_ep25_${isTwist ? "twist" : "normal"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1f080a" : "#0f172a";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#64748b";
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#bae6fd";
  ctx.font = "bold 26px monospace";
  ctx.textAlign = "center";
  ctx.fillText("KOTAK TARIF DERMAGA", 256, 76);

  // Brass slot highlight
  ctx.fillStyle = "#090d14";
  ctx.fillRect(96, 114, 320, 34);
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 3;
  ctx.strokeRect(96, 114, 320, 34);

  ctx.fillStyle = isTwist ? "#ef4444" : "#38bdf8";
  ctx.font = "bold 46px monospace";
  ctx.fillText(isTwist ? "UANG PAS: 1 ARAH" : "ONGKOS RP 2.000", 256, 232);

  ctx.fillStyle = isTwist ? "#fef2f2" : "#cbd5e1";
  ctx.font = "bold 23px monospace";
  ctx.fillText(isTwist ? "TIDAK ADA KEMBALIAN" : "DILARANG BAYAR PAS", 256, 308);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFerryLedger25Texture(): THREE.CanvasTexture {
  const key = "ferry_ledger_ep25";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(2544);
  ctx.fillStyle = "#dce4ec";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(30, 58, 95, 0.09)" : "rgba(15, 23, 42, 0.07)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#1e3a5f";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 29px monospace";
  ctx.textAlign = "center";
  ctx.fillText("BUKU DERMAGA SUNGAI", 256, 82);

  ctx.fillStyle = "#1e40af";
  ctx.font = "bold 20px monospace";
  ctx.fillText("DITUTUP: TRAGEDI KAPAL 2011", 256, 118);

  ctx.strokeStyle = "#1e3a5f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 142);
  ctx.lineTo(464, 142);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 24px monospace";
  ctx.fillText("ONGKOS PERAHU: RP 2.000", 52, 206);
  ctx.fillText("TOL JEMBATAN : RP 85.000", 52, 248);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 25px monospace";
  ctx.fillText("UANG PAS = TIKET 1 ARAH", 52, 312);

  ctx.fillStyle = "rgba(153, 27, 27, 0.12)";
  ctx.fillRect(42, 344, 428, 132);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 344, 428, 132);

  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("CATATAN PENYEBERANGAN:", 256, 390);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 25px sans-serif";
  ctx.fillText("MENYEBERANG SELAMANYA", 256, 440);

  // Keep bottom-right clear for LayeredDocumentProp's 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 19px sans-serif";
  ctx.fillText("Belum pernah kembali...", 48, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRiverWater25Texture(repeatX = 3, repeatY = 3): THREE.CanvasTexture {
  const key = `river_water_ep25_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(2511);

  ctx.fillStyle = "#061221";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 48; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 44 + rand() * 88;
    const ry = 8 + rand() * 16;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(125, 211, 252, 0.16)");
    g.addColorStop(1, "rgba(6, 18, 33, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = "rgba(186, 230, 253, 0.08)";
    ctx.fillRect(rand() * 512, rand() * 512, 22 + rand() * 44, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getMoneyBanner26Texture(isTwist = false): THREE.CanvasTexture {
  const key = `money_banner_ep26_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0707" : "#120c05";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "TRANSAKSI TUKAR NAMA" : "LAPAK TUKAR UANG BARU", 256, 60);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 36px monospace";
  ctx.fillText(isTwist ? "LUNAS: RAKA" : "RP 100RB -> 150RB", 256, 120);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "TIDAK BISA DIBATALKAN" : "KHUSUS PUKUL 23:00 WIB", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getStandSlate26Texture(isTwist = false): THREE.CanvasTexture {
  const key = `stand_slate_ep26_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1b0608" : "#140d05";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "STATUS KONTRAK" : "TARIF TUKAR MALAM", 256, 74);

  ctx.strokeStyle = isTwist ? "#991b1b" : "#b45309";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 102);
  ctx.lineTo(468, 102);
  ctx.stroke();

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 38px monospace";
  ctx.fillText(isTwist ? "CAP MERAH: LUNAS" : "100RB -> 150RB", 256, 184);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "SERI: TANGGAL LAHIR" : "BONUS CEPAT +RP 50RB", 256, 250);

  ctx.fillStyle = isTwist ? "#f87171" : "#94a3b8";
  ctx.font = "bold 18px monospace";
  ctx.fillText(isTwist ? "SELISIH DIAMBIL MALAM INI" : "SERAHKAN LEMBAR MERAH", 256, 316);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getExchangeNote26Texture(): THREE.CanvasTexture {
  const key = "exchange_note_ep26";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(2611);
  ctx.fillStyle = "#efe3d8";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(153, 27, 27, 0.08)" : "rgba(30, 41, 59, 0.07)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 26px monospace";
  ctx.fillText("LEMBAR TUKAR MALAM", 256, 80);

  ctx.fillStyle = "#b91c1c";
  ctx.font = "bold 46px monospace";
  ctx.fillText("RP 150.000", 256, 136);

  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 162);
  ctx.lineTo(466, 162);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("SERI  : TGL LAHIR RAKA", 46, 212);
  ctx.fillText("WAKTU : MALAM INI 23:00", 46, 252);
  ctx.fillText("MODAL : RP 100.000", 46, 292);

  ctx.fillStyle = "rgba(185, 28, 28, 0.14)";
  ctx.fillRect(42, 336, 428, 122);
  ctx.strokeStyle = "#b91c1c";
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 336, 428, 122);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 28px monospace";
  ctx.fillText("LUNAS TUKAR NAMA", 256, 392);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 19px monospace";
  ctx.fillText("SELISIH +50RB DITAGIH", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Kertas sedingin kain kafan...", 44, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getMarketCobble27Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `market_cobble_ep27_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(2703);

  ctx.fillStyle = "#1a140f";
  ctx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 8;
  const cw = 512 / cols;
  const ch = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 26 + Math.floor(rand() * 20);
      ctx.fillStyle = `rgb(${shade + 10}, ${shade + 4}, ${shade - 4})`;
      ctx.fillRect(c * cw + offset + 3, r * ch + 3, cw - 6, ch - 6);
    }
  }

  for (let i = 0; i < 42; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 24 + rand() * 60;
    const ry = 16 + rand() * 44;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(18, 12, 8, 0.42)");
    g.addColorStop(1, "rgba(26, 20, 15, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getMarketSign27Texture(isTwist = false): THREE.CanvasTexture {
  const key = `market_sign_ep27_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1f0807" : "#1c140c";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#d97706";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 23px monospace";
  ctx.fillText(isTwist ? "LOS BERAS PASAR SUBUH" : "KIOS BERAS PULEN SUBUH", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 27px monospace";
  ctx.fillText(isTwist ? "PELANGGAN TETAP: DAMAR" : "RP 2.000 / KILOGRAM", 256, 118);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "TUTUP SEJAK KEBAKARAN 1998" : "NORMAL RP 16.000 / KG", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRiceTag27Texture(isTwist = false): THREE.CanvasTexture {
  const key = `rice_tag_ep27_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1b0707" : "#24190e";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fef3c7";
  ctx.font = "bold 25px monospace";
  ctx.fillText(isTwist ? "TIMBANGAN PASAR 1998" : "BERAS PULEN SUBUH", 256, 76);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 42px monospace";
  ctx.fillText(isTwist ? "POTONG 7 TAHUN" : "RP 2.000 / KG", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "LUNAS DENGAN JATAH UMUR" : "5 KG CUMA RP 10.000", 256, 250);

  ctx.fillStyle = isTwist ? "#f87171" : "#cbd5e1";
  ctx.font = "bold 18px monospace";
  ctx.fillText(isTwist ? "BUKAN BERAS BIASA" : "KHUSUS PUKUL 03:00 WIB", 256, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getMarketReceipt27Texture(): THREE.CanvasTexture {
  const key = "market_receipt_ep27";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(2719);
  ctx.fillStyle = "#ebdec9";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 680; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(120, 53, 15, 0.09)" : "rgba(28, 25, 23, 0.08)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#451a03";
  ctx.font = "bold 28px monospace";
  ctx.fillText("NOTA PASAR SUBUH", 256, 80);

  ctx.fillStyle = "#92400e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("PASAR TERBAKAR TAHUN 1998", 256, 118);

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 22px monospace";
  ctx.fillText("5 KG BERAS : RP 10.000", 48, 204);
  ctx.fillText("HARGA WAJAR: RP 80.000", 48, 246);
  ctx.fillText("SELISIH    : RP 70.000", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 128);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 128);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 22px monospace";
  ctx.fillText("PELUNASAN SELISIH HARGA:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("POTONG 7 TAHUN UMUR", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Sisanya dipotong dari napas...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTerminalSign28Texture(isTwist = false): THREE.CanvasTexture {
  const key = `terminal_sign_ep28_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#041816";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#99f6e4";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "GERBANG PERON TERMINAL" : "LOKER PENITIPAN TERMINAL", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#5eead4";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "PENJAGA LOKER 13: ALDI" : "KOIN RP 1.000 / LOKER 13", 256, 118);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "TUGAS BARU DARI DALAM BESI" : "TITIP 5 JUTA CAIR 10 JUTA", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getLockerPanel28Texture(isTwist = false): THREE.CanvasTexture {
  const key = `locker_panel_ep28_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0609" : "#061917";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#99f6e4";
  ctx.font = "bold 26px monospace";
  ctx.fillText(isTwist ? "LOKER NO. 13 TERKUNCI" : "MESIN KOIN LOKER NO. 13", 256, 78);

  ctx.fillStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.font = "bold 40px monospace";
  ctx.fillText(isTwist ? "CAIR: RP 10.000.000" : "KOIN RP 1.000", 256, 180);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "PENGHUNI BARU DI DALAM" : "5 JUTA -> 10 JUTA PAGI", 256, 250);

  ctx.fillStyle = isTwist ? "#f87171" : "#94a3b8";
  ctx.font = "bold 18px monospace";
  ctx.fillText(isTwist ? "GILIRAN PENJAGA BERIKUTNYA" : "MASUKKAN AMPLOP & KOIN", 256, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getLockerTicket28Texture(): THREE.CanvasTexture {
  const key = "locker_ticket_ep28";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(2813);
  ctx.fillStyle = "#dbece9";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(15, 118, 110, 0.09)" : "rgba(15, 23, 42, 0.07)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 28px monospace";
  ctx.fillText("KARCIS LOKER NO. 13", 256, 80);

  ctx.fillStyle = "#0f766e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("TERMINAL LAMA • ARSIP 2009", 256, 118);

  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 22px monospace";
  ctx.fillText("TITIP : RP 5.000.000", 48, 204);
  ctx.fillText("CAIR  : RP 10.000.000", 48, 246);
  ctx.fillText("BUNGA : +100% INSTAN", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("SYARAT PELUNASAN 100%:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 23px sans-serif";
  ctx.fillText("GANTIKAN PENGHUNI LOKER", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Karcis masih basah dingin...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getHarborQuay29Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `harbor_quay_ep29_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(2901);

  ctx.fillStyle = "#181524";
  ctx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 4; col++) {
      const shade = 24 + Math.floor(rand() * 18);
      ctx.fillStyle = `rgb(${shade + 4}, ${shade + 2}, ${shade + 14})`;
      ctx.fillRect(col * 128 + 3, row * 85 + 3, 122, 79);
    }
  }

  for (let i = 0; i < 36; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 28 + rand() * 56;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(12, 10, 20, 0.36)");
    g.addColorStop(1, "rgba(24, 21, 36, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getHarborSign29Texture(isTwist = false): THREE.CanvasTexture {
  const key = `harbor_sign_ep29_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a070c" : "#181229";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#fb923c";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fed7aa";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "MANIFEST DERMAGA LAMA" : "LAPAK BELI EMAS DERMAGA", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fb923c";
  ctx.font = "bold 26px monospace";
  ctx.fillText(isTwist ? "MUATAN BARU: BIMA" : "10 GRAM = RP 30 JUTA", 256, 118);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "BERLAYAR MALAM INI" : "TERIMA EMAS TANPA SURAT", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getGoldTester29Texture(isTwist = false): THREE.CanvasTexture {
  const key = `gold_tester_ep29_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0709" : "#141021";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#fb923c";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fed7aa";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "STATUS TAKSIRAN" : "TIMBANGAN EMAS 24K", 256, 76);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fb923c";
  ctx.font = "bold 36px monospace";
  ctx.fillText(isTwist ? "EMAS HANGUS HITAM" : "BERAT: 10.00 GRAM", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "BAYARAN: TUBUH & NAMA" : "CAIR TUNAI RP 30 JUTA", 256, 250);

  ctx.fillStyle = isTwist ? "#f87171" : "#a5b4fc";
  ctx.font = "bold 18px monospace";
  ctx.fillText(isTwist ? "TIDAK MEMAKAI UANG HIDUP" : "TANPA SURAT DITERIMA", 256, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getGoldSlip29Texture(): THREE.CanvasTexture {
  const key = "gold_slip_ep29";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(2922);
  ctx.fillStyle = "#ece3dc";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 660; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(124, 45, 18, 0.08)" : "rgba(30, 27, 75, 0.07)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#7c2d12";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1e1b4b";
  ctx.font = "bold 27px monospace";
  ctx.fillText("KWITANSI PELABUHAN", 256, 80);

  ctx.fillStyle = "#9a3412";
  ctx.font = "bold 19px monospace";
  ctx.fillText("DERMAGA LAMA • MUATAN SENJA", 256, 118);

  ctx.strokeStyle = "#7c2d12";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 22px monospace";
  ctx.fillText("TOKO RESMI : RP 15 JUTA", 48, 204);
  ctx.fillText("BAYAR TUNAI: RP 30 JUTA", 48, 246);
  ctx.fillText("SELISIH    : +RP 15 JUTA", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("STATUS UANG MUKA:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 23px sans-serif";
  ctx.fillText("BELI TUBUH & NAMA PEMILIK", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Ikut berlayar malam ini...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getGravelYard30Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `gravel_yard_ep30_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(3005);

  ctx.fillStyle = "#0e1522";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4200; i++) {
    const c = 18 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgb(${c}, ${c + 6}, ${c + 16})`;
    ctx.fillRect(rand() * 512, rand() * 512, 3 + rand() * 3, 3 + rand() * 3);
  }

  for (let i = 0; i < 32; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 24 + rand() * 58;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(125, 211, 252, 0.12)");
    g.addColorStop(1, "rgba(14, 21, 34, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getYardSign30Texture(isTwist = false): THREE.CanvasTexture {
  const key = `yard_sign_ep30_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a070b" : "#0a1526";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#38bdf8";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#bae6fd";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "HASIL LELANG LOT 07" : "LELANG MOTOR TARIKAN", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#38bdf8";
  ctx.font = "bold 25px monospace";
  ctx.fillText(isTwist ? "PEMENANG LOT: HENDRA" : "LOT 07: RP 1,5 JUTA", 256, 118);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "BONCENGAN MALAM KM 42" : "HARGA PASAR RP 22 JUTA", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getAuctionBoard30Texture(isTwist = false): THREE.CanvasTexture {
  const key = `auction_board_ep30_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0709" : "#0b172a";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#38bdf8";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#bae6fd";
  ctx.font = "bold 25px monospace";
  ctx.fillText(isTwist ? "STATUS LOT NOMOR 07" : "MEJA KUNCI LOT 07", 256, 76);

  ctx.fillStyle = isTwist ? "#ef4444" : "#38bdf8";
  ctx.font = "bold 36px monospace";
  ctx.fillText(isTwist ? "MESIN MENYALA SENDIRI" : "TEBUS RP 1,5 JUTA", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "PENGEMUDI: BELUM TURUN" : "HEMAT RP 20,5 JUTA", 256, 250);

  ctx.fillStyle = isTwist ? "#f87171" : "#94a3b8";
  ctx.font = "bold 18px monospace";
  ctx.fillText(isTwist ? "SAH MILIK HENDRA" : "AMBIL KUNCI DI SINI", 256, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getAuctionDoc30Texture(): THREE.CanvasTexture {
  const key = "auction_doc_ep30";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(3017);
  ctx.fillStyle = "#dde5ee";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 660; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(30, 58, 138, 0.08)" : "rgba(15, 23, 42, 0.07)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#1e3a5f";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 27px monospace";
  ctx.fillText("BERITA ACARA LOT 07", 256, 80);

  ctx.fillStyle = "#1e40af";
  ctx.font = "bold 19px monospace";
  ctx.fillText("BARANG BUKTI • KM 42", 256, 118);

  ctx.strokeStyle = "#1e3a5f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("LELANG: RP 1.500.000", 48, 204);
  ctx.fillText("PASAR : RP 22.000.000", 48, 246);
  ctx.fillText("KASUS : TABRAKAN MAUT", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("SELISIH HARGA DIBAYAR:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 25px sans-serif";
  ctx.fillText("NYAWA PENGENDARA BARU", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Gantian memboncengnya...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getAlleySign31Texture(isTwist = false): THREE.CanvasTexture {
  const key = `alley_sign_ep31_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#160e05";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "KIOS KOSONG GANG HUJAN" : "KONTER TOP-UP MALAM", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 25px monospace";
  ctx.fillText(isTwist ? "SALDO LUNAS: DIMAS" : "RP 10RB -> RP 1 JUTA", 256, 118);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "WAKTU BERPINDAH MALAM INI" : "PROMO KHUSUS 01:00 WIB", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTopupScreen31Texture(isTwist = false): THREE.CanvasTexture {
  const key = `topup_screen_ep31_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#120c05";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "CETAK STRUK OTOMATIS" : "PROMO SALDO INSTAN", 256, 76);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 38px monospace";
  ctx.fillText(isTwist ? "SALDO +RP 1.000.000" : "10RB -> 1.000.000", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "TUKAR SISA HARI HIDUP" : "TUNAI RP 10.000 SAJA", 256, 250);

  ctx.fillStyle = isTwist ? "#f87171" : "#94a3b8";
  ctx.font = "bold 18px monospace";
  ctx.fillText(isTwist ? "TIDAK BERASAL DARI BANK" : "KETIK NOMOR DI MESIN", 256, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTopupReceipt31Texture(): THREE.CanvasTexture {
  const key = "topup_receipt_ep31";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(3129);
  ctx.fillStyle = "#f1e8dc";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 660; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(180, 83, 9, 0.08)" : "rgba(30, 41, 59, 0.07)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#111827";
  ctx.font = "bold 27px monospace";
  ctx.fillText("STRUK KONTER GANG", 256, 80);

  ctx.fillStyle = "#b45309";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KIOS TUTUP 5 TAHUN LALU", 256, 118);

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("BAYAR : RP 10.000", 48, 204);
  ctx.fillText("SALDO : RP 1.000.000", 48, 246);
  ctx.fillText("SUMBER: BUKAN BANK", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("KOMPENSASI SALDO:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 23px sans-serif";
  ctx.fillText("TUKAR SISA HARI HIDUP", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Waktumu berpindah ke kami...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getScrapGround32Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `scrap_ground_ep32_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(3205);

  ctx.fillStyle = "#081412";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4000; i++) {
    const c = 16 + Math.floor(rand() * 24);
    ctx.fillStyle = `rgb(${c}, ${c + 12}, ${c + 10})`;
    ctx.fillRect(rand() * 512, rand() * 512, 3 + rand() * 3, 3 + rand() * 3);
  }

  for (let i = 0; i < 28; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 24 + rand() * 54;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(45, 212, 191, 0.11)");
    g.addColorStop(1, "rgba(8, 20, 18, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getScrapSign32Texture(isTwist = false): THREE.CanvasTexture {
  const key = `scrap_sign_ep32_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#071816";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#99f6e4";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "LAPAK TUTUP 15 TAHUN" : "LAPAK BESI TUA 01:00", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#5eead4";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "BERAT LUNAS: BAGAS" : "BELI RP 500 RIBU/KG", 256, 118);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "MANDOR BARU MALAM INI" : "PASARAN RP 5.000/KG", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getScrapScale32Texture(isTwist = false): THREE.CanvasTexture {
  const key = `scrap_scale_ep32_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#061513";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#14b8a6";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#99f6e4";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "DETEKSI BERAT TUBUH" : "TIMBANGAN RONGSOK", 256, 76);

  ctx.fillStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.font = "bold 35px monospace";
  ctx.fillText(isTwist ? "BERAT: 62 KG LUNAS" : "1 KG = RP 500 RB", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "GANTI MANDOR LAMA" : "BAYAR TUNAI LANGSUNG", 256, 250);

  ctx.fillStyle = isTwist ? "#f87171" : "#94a3b8";
  ctx.font = "bold 18px monospace";
  ctx.fillText(isTwist ? "KONTRAK BAWAH TANAH" : "TARUH BESI DI PLATFORM", 256, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getScrapSlip32Texture(): THREE.CanvasTexture {
  const key = "scrap_slip_ep32";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(3219);
  ctx.fillStyle = "#e4e8e6";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 660; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(15, 118, 110, 0.08)" : "rgba(120, 53, 15, 0.08)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#115e59";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 27px monospace";
  ctx.fillText("NOTA TIMBANG BESI", 256, 80);

  ctx.fillStyle = "#0f766e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("MANDOR TEWAS TERTIMBUN", 256, 118);

  ctx.strokeStyle = "#115e59";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("PASAR : RP 5.000/KG", 48, 204);
  ctx.fillText("LAPAK : RP 500.000/KG", 48, 246);
  ctx.fillText("BERAT : 62 KG (BAGAS)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("OBJEK PEMBELIAN:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("RAGA PENJAGA BARU", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Menjaga timbangan malam ini...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getForestSoil33Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `forest_soil_ep33_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(3305);

  ctx.fillStyle = "#16100a";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4200; i++) {
    const c = 18 + Math.floor(rand() * 26);
    ctx.fillStyle = `rgb(${c + 10}, ${c + 4}, ${c - 4})`;
    ctx.fillRect(rand() * 512, rand() * 512, 3 + rand() * 4, 3 + rand() * 4);
  }

  for (let i = 0; i < 30; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 24 + rand() * 52;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(217, 119, 6, 0.11)");
    g.addColorStop(1, "rgba(22, 16, 10, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTimberSign33Texture(isTwist = false): THREE.CanvasTexture {
  const key = `timber_sign_ep33_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#181109";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#d97706";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "HUTAN TUTUP 20 TAHUN" : "LELANG JATI 23:00 WIB", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "PETI LUNAS: RAKA" : "RP 50 RIBU / BATANG", 256, 118);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "ANTAR SAMPAI LIANG" : "PASARAN RP 15 JUTA", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTimberBoard33Texture(isTwist = false): THREE.CanvasTexture {
  const key = `timber_board_ep33_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#150e07";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#d97706";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "REMBES GETAH MERAH" : "PAPAN LELANG JATI", 256, 76);

  ctx.fillStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.font = "bold 35px monospace";
  ctx.fillText(isTwist ? "SEWA PETI MATI RAKA" : "1 BATANG RP 50 RB", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "TERPAHAT ATAS NAMAMU" : "UNTUNG BELASAN JUTA", 256, 250);

  ctx.fillStyle = isTwist ? "#f87171" : "#94a3b8";
  ctx.font = "bold 18px monospace";
  ctx.fillText(isTwist ? "SIAP ANTAR KE LIANG" : "TANDAI KAPUR SEKARANG", 256, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTimberPermit33Texture(): THREE.CanvasTexture {
  const key = "timber_permit_ep33";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(3319);
  ctx.fillStyle = "#efe5d5";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 660; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(180, 83, 9, 0.08)" : "rgba(69, 26, 3, 0.07)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 27px monospace";
  ctx.fillText("SURAT JALAN JATI", 256, 80);

  ctx.fillStyle = "#92400e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("LONGSOR 20 TAHUN LALU", 256, 118);

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("PASAR : RP 15.000.000", 48, 204);
  ctx.fillText("LELANG: RP 50.000", 48, 246);
  ctx.fillText("NAMA  : TERPAHAT Jelas".replace("Jelas", "RAKA"), 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("PERUNTUKAN KAYU:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("SEWA PETI MATI RAKA", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Kami antar sampai liang...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFairGround34Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `fair_ground_ep34_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(3405);

  ctx.fillStyle = "#161124";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4000; i++) {
    const c = 18 + Math.floor(rand() * 24);
    ctx.fillStyle = `rgb(${c + 6}, ${c}, ${c + 16})`;
    ctx.fillRect(rand() * 512, rand() * 512, 3 + rand() * 3, 3 + rand() * 3);
  }

  for (let i = 0; i < 28; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 24 + rand() * 54;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(251, 146, 60, 0.11)");
    g.addColorStop(1, "rgba(22, 17, 36, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFairSign34Texture(isTwist = false): THREE.CanvasTexture {
  const key = `fair_sign_ep34_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#19122b";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#fb923c";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fed7aa";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "TUTUP KEBAKARAN 10 TH" : "PASAR MALAM TUA 18:15", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fb923c";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "PENJAGA BARU: ALDI" : "5 RIBU -> RP 50 JUTA", 256, 118);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "KONTRAK TENDA WAJIB" : "TUNAI DI TENDA UNDIAN", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRaffleBoard34Texture(isTwist = false): THREE.CanvasTexture {
  const key = `raffle_board_ep34_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#150f24";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#fb923c";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fed7aa";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "JARUM BERHENTI DI 13" : "UNDIAN HADIAH SENJA", 256, 76);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fb923c";
  ctx.font = "bold 35px monospace";
  ctx.fillText(isTwist ? "KONTRAK PENJAGA BARU" : "KUPON 5RB -> 50 JUTA", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "GANTI KORBAN TERBAKAR" : "PUTAR RODA UNDIAN", 256, 250);

  ctx.fillStyle = isTwist ? "#f87171" : "#94a3b8";
  ctx.font = "bold 18px monospace";
  ctx.fillText(isTwist ? "TIDAK BISA DIBATALKAN" : "MENANG TUNAI LANGSUNG", 256, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRaffleWheel34Texture(): THREE.CanvasTexture {
  const key = "raffle_wheel_ep34";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  const cx = 128;
  const cy = 128;
  const radius = 120;
  const slices = 14;
  for (let i = 0; i < slices; i++) {
    const a0 = -Math.PI / 2 + (i * Math.PI * 2) / slices - Math.PI / slices;
    const a1 = a0 + (Math.PI * 2) / slices;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, a0, a1);
    ctx.closePath();
    ctx.fillStyle = i === 0 ? "#b91c1c" : i % 2 === 0 ? "#1e1b4b" : "#451a03";
    ctx.fill();
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 2;
    ctx.stroke();

    const mid = (a0 + a1) * 0.5;
    ctx.save();
    ctx.translate(cx + Math.cos(mid) * 86, cy + Math.sin(mid) * 86);
    ctx.rotate(mid + Math.PI / 2);
    ctx.fillStyle = i === 0 ? "#fef2f2" : "#fed7aa";
    ctx.font = "bold 16px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(i === 0 ? "13" : String(((i * 3) % 12) + 1), 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRaffleTicket34Texture(): THREE.CanvasTexture {
  const key = "raffle_ticket_ep34";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(3419);
  ctx.fillStyle = "#eee6dc";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 660; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(194, 65, 12, 0.08)" : "rgba(49, 46, 129, 0.07)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#9a3412";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 27px monospace";
  ctx.fillText("KUPON PASAR MALAM", 256, 80);

  ctx.fillStyle = "#9a3412";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KEBAKARAN 10 TAHUN LALU", 256, 118);

  ctx.strokeStyle = "#9a3412";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("KUPON : RP 5.000", 48, 204);
  ctx.fillText("HADIAH: RP 50.000.000", 48, 246);
  ctx.fillText("NOMOR : #13 (TERPILIH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("STATUS HADIAH TUNAI:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("UPAH PENJAGA TENDA", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Berdiri sampai ada pengganti...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getBridgeDeck35Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `bridge_deck_ep35_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(3501);
  ctx.fillStyle = "#0e1522";
  ctx.fillRect(0, 0, 512, 512);

  // Concrete bridge slabs & expansion seams
  ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  ctx.lineWidth = 3;
  for (let y = 0; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(148, 163, 184, 0.10)" : "rgba(7, 13, 24, 0.35)";
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }
  for (let i = 0; i < 24; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 26 + rand() * 52;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(125, 211, 252, 0.10)");
    g.addColorStop(1, "rgba(14, 21, 34, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getBridgeSign35Texture(isTwist = false): THREE.CanvasTexture {
  const key = `bridge_sign_ep35_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#0b1628";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#7dd3fc";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#bae6fd";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "DITUTUP BANJIR 1994" : "TOL JEMBATAN SUNGAI", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#38bdf8";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "PENJAGA BARU: BIMA" : "CASHBACK RP 500 RIBU", 256, 118);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "SHIFT ABADI WAJIB" : "AMPLOP CAIR 02:00 WIB", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTollBoard35Texture(isTwist = false): THREE.CanvasTexture {
  const key = `toll_board_ep35_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#081222";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#7dd3fc";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#bae6fd";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "PORTAL TERKUNCI RAPAT" : "LOKET TOL MALAM", 256, 76);

  ctx.fillStyle = isTwist ? "#ef4444" : "#38bdf8";
  ctx.font = "bold 33px monospace";
  ctx.fillText(isTwist ? "UPAH PENJAGA ABADI" : "LEWAT -> CAIR 500RB", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "GANTI KORBAN HANYUT" : "TARIF MASUK RP 2.000", 256, 250);

  ctx.fillStyle = isTwist ? "#f87171" : "#94a3b8";
  ctx.font = "bold 18px monospace";
  ctx.fillText(isTwist ? "TIDAK BISA MUNDUR" : "AMBIL AMPLOP TUNAI", 256, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTollVoucher35Texture(): THREE.CanvasTexture {
  const key = "toll_voucher_ep35";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(3519);
  ctx.fillStyle = "#e6ebf2";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 660; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(30, 58, 138, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 26px monospace";
  ctx.fillText("KUITANSI PENGGANTI TOL", 256, 80);

  ctx.fillStyle = "#1e3a8a";
  ctx.font = "bold 19px monospace";
  ctx.fillText("JEMBATAN SUNGAI LAMA 1994", 256, 118);

  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("TARIF   : RP 2.000", 48, 204);
  ctx.fillText("CASHBACK: RP 500.000", 48, 246);
  ctx.fillText("PENJAGA : BIMA (AKTIF)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("STATUS DANA CAIR:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("UPAH PENJAGA ABADI", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Menjaga sampai ada pengganti...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getWetMarketGround36Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `wet_market_ep36_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(3601);
  ctx.fillStyle = "#100c08";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(180, 130, 75, 0.08)" : "rgba(15, 23, 42, 0.30)";
    ctx.fillRect(rand() * 512, rand() * 512, 4, 4);
  }
  for (let i = 0; i < 28; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 26 + rand() * 54;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(245, 158, 11, 0.12)");
    g.addColorStop(1, "rgba(16, 12, 8, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFlowerSign36Texture(isTwist = false): THREE.CanvasTexture {
  const key = `flower_sign_ep36_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#171008";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "DIGUSUR KEBAKARAN 5 TH" : "LAPAK KEMBANG 00:10 WIB", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "PESANAN LUNAS: DIMAS" : "10 RIBU -> RP 2 JUTA", 256, 118);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "KEMBANG TABUR WAJIB" : "GROSIR MELATI HUJAN", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFlowerBoard36Texture(isTwist = false): THREE.CanvasTexture {
  const key = `flower_board_ep36_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#140d06";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "KELOPAK BERDARAH" : "GROSIR MELATI MALAM", 256, 76);

  ctx.fillStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.font = "bold 34px monospace";
  ctx.fillText(isTwist ? "KEMBANG TABUR LIANG" : "10 RIBU -> 2 JUTA", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "UNTUK PEMAKAMANMU" : "MODAL SATU BAKUL", 256, 250);

  ctx.fillStyle = isTwist ? "#f87171" : "#94a3b8";
  ctx.font = "bold 18px monospace";
  ctx.fillText(isTwist ? "WANGI MENUNTUN PULANG" : "LAKU KERAS BESOK PAGI", 256, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFlowerReceipt36Texture(): THREE.CanvasTexture {
  const key = "flower_receipt_ep36";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(3619);
  ctx.fillStyle = "#efe7da";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 660; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(146, 64, 14, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 24px monospace";
  ctx.fillText("NOTA PESANAN KEMBANG TABUR", 256, 80);

  ctx.fillStyle = "#92400e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("PASAR BUNGA KEBAKARAN 5 TH", 256, 118);

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("MODAL  : RP 10.000", 48, 204);
  ctx.fillText("NILAI  : RP 2.000.000", 48, 246);
  ctx.fillText("PEMESAN: DIMAS (LUNAS)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("TUJUAN PENGANTARAN:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("LIANG BARU MALAM INI", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Wangi melati menuntun pulang...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getAlleyCurb37Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `alley_curb_ep37_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(3701);
  ctx.fillStyle = "#050d0c";
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "rgba(45, 212, 191, 0.14)";
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(94, 234, 212, 0.08)" : "rgba(4, 13, 12, 0.35)";
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }
  for (let i = 0; i < 24; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 24 + rand() * 52;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(45, 212, 191, 0.12)");
    g.addColorStop(1, "rgba(5, 13, 12, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCoinSign37Texture(isTwist = false): THREE.CanvasTexture {
  const key = `coin_sign_ep37_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#071b18";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#99f6e4";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "PEMILIK HILANG BERTAHUN" : "KIOS MESIN KOIN 03:00", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "KOIN LUNAS: HENDRA" : "1.000 -> RP 10 JUTA", 256, 118);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "BERPUTAR SELAMANYA" : "BUKA 24 JAM GANG SEPI", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCoinBoard37Texture(isTwist = false): THREE.CanvasTexture {
  const key = `coin_board_ep37_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#061513";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#99f6e4";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "TRANSAKSI UMUR SAH" : "MESIN KOIN 24 JAM", 256, 76);

  ctx.fillStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.font = "bold 35px monospace";
  ctx.fillText(isTwist ? "BELI SISA UMURMU" : "1.000 -> 10 JUTA", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "HIDUPKAN TABUNG KOIN" : "MASUKKAN KOIN SERIBU", 256, 250);

  ctx.fillStyle = isTwist ? "#f87171" : "#94a3b8";
  ctx.font = "bold 18px monospace";
  ctx.fillText(isTwist ? "TIDAK BISA KELUAR LAGI" : "KEMBALIAN CAIR OTOMATIS", 256, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCoinDrum37Texture(): THREE.CanvasTexture {
  const key = "coin_drum_ep37";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  const cx = 128;
  const cy = 128;
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 114, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(
      cx + Math.cos(a + 0.5) * 64,
      cy + Math.sin(a + 0.5) * 64,
      cx + Math.cos(a) * 108,
      cy + Math.sin(a) * 108
    );
    ctx.strokeStyle = i % 2 === 0 ? "#ffffff" : "#cbd5e1";
    ctx.lineWidth = 8;
    ctx.stroke();
  }

  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCoinTicket37Texture(): THREE.CanvasTexture {
  const key = "coin_ticket_ep37";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(3719);
  ctx.fillStyle = "#e4ecea";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 660; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(17, 94, 89, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#115e59";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 25px monospace";
  ctx.fillText("STRUK TUKAR KOIN 24 JAM", 256, 80);

  ctx.fillStyle = "#0f766e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KIOS UJUNG GANG SEPI", 256, 118);

  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("SETORAN  : RP 1.000", 48, 204);
  ctx.fillText("KEMBALIAN: RP 10.000.000", 48, 246);
  ctx.fillText("PEMILIK  : HENDRA (SAH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("JAMINAN TRANSAKSI:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("SISA UMUR PENUKAR", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Berputar di dalam selamanya...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

// ============================================================
// EP38: KIOS DUPLIKAT KUNCI PINGGIR JALAN TUA (P4_SEPIA_NOIR)
// ============================================================

export function getKeyRoad38Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `key_road_ep38_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(3801);
  ctx.fillStyle = "#17120c";
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "rgba(217, 119, 6, 0.14)";
  ctx.lineWidth = 3;
  for (let y = 0; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let i = 0; i < 620; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(214, 180, 128, 0.08)" : "rgba(10, 7, 4, 0.35)";
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getKeyBoothSign38Texture(isTwist = false): THREE.CanvasTexture {
  const key = `key_sign_ep38_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#1c130a";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "TUTUP TERKUNCI 10 TAHUN" : "DUPLIKAT KUNCI 24 JAM", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "KUNCI RAKA LUNAS" : "RP 5.000 -> RUKO 300 JT", 256, 118);

  ctx.fillStyle = "#f1f5f9";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "JAGA KIOS SELAMANYA" : "CETAK LANGSUNG JADI SAH", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getKeyGrinder38Texture(): THREE.CanvasTexture {
  const key = "key_grinder_ep38_neutral";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  const cx = 128;
  const cy = 128;
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 112, 0, Math.PI * 2);
  ctx.stroke();

  // Outer fine grinder teeth & radial spokes in pure neutral white/silver
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI * 2) / 18;
    ctx.strokeStyle = i % 3 === 0 ? "#ffffff" : "#94a3b8";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 94, cy + Math.sin(a) * 94);
    ctx.lineTo(cx + Math.cos(a) * 118, cy + Math.sin(a) * 118);
    ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 92, cy + Math.sin(a) * 92);
    ctx.stroke();
  }

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getKeyReceipt38Texture(): THREE.CanvasTexture {
  const key = "key_receipt_ep38";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(3819);
  ctx.fillStyle = "#ebe0c9";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(146, 64, 14, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 25px monospace";
  ctx.fillText("NOTA DUPLIKAT KUNCI", 256, 80);

  ctx.fillStyle = "#92400e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KIOS PINGGIR JALAN TUA", 256, 118);

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 21px monospace";
  ctx.fillText("BIAYA CETAK : RP 5.000", 48, 204);
  ctx.fillText("NILAI OBJEK : RUKO 300 JT", 48, 246);
  ctx.fillText("PEMESAN     : RAKA (SAH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("MAHAR PENGUNCI JIWA:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 23px sans-serif";
  ctx.fillText("JAGA PINTU KIOS SELAMANYA", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Terkunci di balik jeruji...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

// ============================================================
// EP39: SAUNG PEMANCINGAN GALATAMA SENJA (P5_TWILIGHT_DUSK)
// ============================================================

export function getMarshWater39Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `marsh_water_ep39_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(3901);
  ctx.fillStyle = "#0b0918";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 28; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 24 + rand() * 60;
    ctx.strokeStyle = i % 2 === 0 ? "rgba(192, 132, 252, 0.14)" : "rgba(245, 158, 11, 0.10)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, rx * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 540; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(167, 139, 250, 0.08)" : "rgba(5, 4, 12, 0.35)";
    ctx.fillRect(rand() * 512, rand() * 512, 4, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getGalatamaSign39Texture(isTwist = false): THREE.CanvasTexture {
  const key = `galatama_sign_ep39_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#150e28";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#c084fc";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#e9d5ff";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "KOSONG TENGGELAM 5 TAHUN" : "GALATAMA SENJA RAWA", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "JACKPOT LUNAS BAGAS" : "RP 20.000 -> JACKPOT 50 JT", 256, 118);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "UMPAN KOLAM SELAMANYA" : "TARIK IKAN EMAS LANGSUNG CAIR", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFishingReel39Texture(): THREE.CanvasTexture {
  const key = "fishing_reel_ep39_neutral";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  const cx = 128;
  const cy = 128;
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, 110, 0, Math.PI * 2);
  ctx.stroke();

  for (let r = 46; r <= 96; r += 16) {
    ctx.strokeStyle = r % 32 === 0 ? "#cbd5e1" : "#64748b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 28, cy + Math.sin(a) * 28);
    ctx.lineTo(cx + Math.cos(a) * 106, cy + Math.sin(a) * 106);
    ctx.stroke();
  }

  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getGalatamaCoupon39Texture(): THREE.CanvasTexture {
  const key = "galatama_coupon_ep39";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(3919);
  ctx.fillStyle = "#e5e1ee";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(107, 33, 168, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#581c87";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1e1b4b";
  ctx.font = "bold 25px monospace";
  ctx.fillText("KUPON GALATAMA RAWA", 256, 80);

  ctx.fillStyle = "#6b21a8";
  ctx.font = "bold 19px monospace";
  ctx.fillText("SAUNG UJUNG KOLAM SENJA", 256, 118);

  ctx.strokeStyle = "#6b21a8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("TIKET    : RP 20.000", 48, 204);
  ctx.fillText("HADIAH   : RP 50.000.000", 48, 246);
  ctx.fillText("PEMANCING: BAGAS (SAH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("UPAH PANCING NYAWA:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 23px sans-serif";
  ctx.fillText("PENGGANTI UMPAN KOLAM", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Tarik terus hingga ke dasar...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

// ============================================================
// EP40: LOKET PROYEKTOR LAYAR TANCAP LAPANGAN (P1_MOONLIGHT)
// ============================================================

export function getFieldGrass40Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `field_grass_ep40_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(4001);
  ctx.fillStyle = "#080f18";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(148, 163, 184, 0.11)" : "rgba(15, 23, 42, 0.36)";
    ctx.fillRect(rand() * 512, rand() * 512, 2, 6);
  }
  for (let i = 0; i < 18; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 28 + rand() * 50;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(186, 230, 253, 0.08)");
    g.addColorStop(1, "rgba(8, 15, 24, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCinemaSign40Texture(isTwist = false): THREE.CanvasTexture {
  const key = `cinema_sign_ep40_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#0a1220";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#93c5fd";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#dbeafe";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "TERBAKAR 20 TAHUN LALU" : "LAYAR TANCAP 24:00 WIB", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "PEMERAN UTAMA: DAMAR" : "TIKET RP 5.000 -> BONUS 25 JT", 256, 118);

  ctx.fillStyle = "#f1f5f9";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "DIPUTAR SELAMANYA" : "NONTON HABIS DIBAYAR TUNAI", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFilmReel40Texture(): THREE.CanvasTexture {
  const key = "film_reel_ep40_neutral";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  const cx = 128;
  const cy = 128;
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, 112, 0, Math.PI * 2);
  ctx.stroke();

  // 5 bright 35mm reel sprocket holes
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#cbd5e1";
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 68, cy + Math.sin(a) * 68, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCinemaTicket40Texture(): THREE.CanvasTexture {
  const key = "cinema_ticket_ep40";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(4019);
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(30, 58, 138, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 25px monospace";
  ctx.fillText("KARCIS BARIS DEPAN", 256, 80);

  ctx.fillStyle = "#1d4ed8";
  ctx.font = "bold 19px monospace";
  ctx.fillText("LAYAR TANCAP LAPANGAN TUA", 256, 118);

  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 21px monospace";
  ctx.fillText("HARGA  : RP 5.000", 48, 204);
  ctx.fillText("BONUS  : RP 25.000.000", 48, 246);
  ctx.fillText("PENONTON: DAMAR (LUNAS)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("KONTRAK PENAYANGAN:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 23px sans-serif";
  ctx.fillText("PEMERAN FILM SELAMANYA", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Gulungan film berputar abadi...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getKeyBoard38Texture(isTwist = false): THREE.CanvasTexture {
  const key = `key_board_ep38_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#160f07";
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "TERKUNCI RAPAT 10 THN" : "TARIF DUPLIKAT KILAT", 256, 78);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 32px monospace";
  ctx.fillText(isTwist ? "MAHAR JIWA: RAKA" : "5 RB -> RUKO 300 JT", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 20px monospace";
  ctx.fillText(isTwist ? "JAGA KIOS SELAMANYA" : "PUTAR GERINDA -> JADI SAH", 256, 268);

  ctx.fillStyle = isTwist ? "#991b1b" : "#b45309";
  ctx.fillRect(96, 306, 320, 42);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "STATUS: TERSEGEL" : "LAYANAN 02:00 WIB", 256, 333);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getGalatamaBoard39Texture(isTwist = false): THREE.CanvasTexture {
  const key = `galatama_board_ep39_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#120c22";
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = isTwist ? "#ef4444" : "#c084fc";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#e9d5ff";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "AIR MEMERAH DARAH" : "PAPAN HADIAH GALATAMA", 256, 78);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 32px monospace";
  ctx.fillText(isTwist ? "UMPAN BARU: BAGAS" : "20 RB -> JACKPOT 50 JT", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 20px monospace";
  ctx.fillText(isTwist ? "TENGGELAM SELAMANYA" : "IKAN EMAS CAIR TUNAI", 256, 268);

  ctx.fillStyle = isTwist ? "#991b1b" : "#7e22ce";
  ctx.fillRect(96, 306, 320, 42);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "SENAR TERKUNCI" : "LAPAK RAWA MAGHRIB", 256, 333);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCinemaBoard40Texture(isTwist = false): THREE.CanvasTexture {
  const key = `cinema_board_ep40_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#081222";
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = isTwist ? "#ef4444" : "#93c5fd";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#dbeafe";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "PROYEKTOR TERBAKAR" : "LOKET LAYAR TANCAP", 256, 78);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 32px monospace";
  ctx.fillText(isTwist ? "PERAN ABADI: DAMAR" : "5 RB -> BONUS 25 JT", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 20px monospace";
  ctx.fillText(isTwist ? "REKAM NYAWA PENONTON" : "DUDUK HABIS DIBAYAR SAH", 256, 268);

  ctx.fillStyle = isTwist ? "#991b1b" : "#1d4ed8";
  ctx.fillRect(96, 306, 320, 42);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "PITA FILM TERKUNCI" : "BARIS DEPAN 00:00 WIB", 256, 333);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

// ============================================================
// EP41: BENGKEL TAMBAL BAN PINGGIR TOL HUJAN (P2_AMBER_RAIN)
// ============================================================

export function getHighwayAsphalt41Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `highway_asphalt_ep41_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(4101);
  ctx.fillStyle = "#100d0a";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(217, 119, 6, 0.08)" : "rgba(15, 23, 42, 0.35)";
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }
  ctx.fillStyle = "rgba(245, 158, 11, 0.18)";
  ctx.fillRect(36, 0, 12, 512);
  for (let i = 0; i < 16; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 28 + rand() * 48;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(251, 191, 36, 0.10)");
    g.addColorStop(1, "rgba(16, 13, 10, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTireSign41Texture(isTwist = false): THREE.CanvasTexture {
  const key = `tire_sign_ep41_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#181006";
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "TUTUP TRUK TABRAK 7 THN" : "TAMBAL BAN PINGGIR TOL", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 26px monospace";
  ctx.fillText(isTwist ? "BENGKEL BIMA" : "10 RB + BONUS 15 JT", 256, 118);

  ctx.fillStyle = "#f1f5f9";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "JAGA JALAN INI SELAMANYA" : "BUKA JAM 01:00 WIB", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTireBoard41Texture(isTwist = false): THREE.CanvasTexture {
  const key = `tire_board_ep41_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#171006";
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "TEKANAN MERAH KRITIS" : "TARIF TAMBAL KILAT", 256, 78);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 32px monospace";
  ctx.fillText(isTwist ? "SANTUNAN: BIMA" : "10 RB -> BONUS 15 JT", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 20px monospace";
  ctx.fillText(isTwist ? "PENGGANTI NYAWA TOL" : "PUTAR KATUP -> TUNAI SAH", 256, 268);

  ctx.fillStyle = isTwist ? "#991b1b" : "#b45309";
  ctx.fillRect(96, 306, 320, 42);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "KONTRAK TERKUNCI" : "KM TOL 01:00 WIB", 256, 333);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTireGauge41Texture(): THREE.CanvasTexture {
  const key = "tire_gauge_ep41_neutral";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  const cx = 128;
  const cy = 128;
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 110, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    ctx.strokeStyle = i % 3 === 0 ? "#ffffff" : "#cbd5e1";
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 74, cy + Math.sin(a) * 74);
    ctx.lineTo(cx + Math.cos(a) * 102, cy + Math.sin(a) * 102);
    ctx.stroke();
  }

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, 30);
  ctx.stroke();

  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTireReceipt41Texture(): THREE.CanvasTexture {
  const key = "tire_receipt_ep41";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(4119);
  ctx.fillStyle = "#ece3d5";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(180, 83, 9, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 25px monospace";
  ctx.fillText("KUITANSI TAMBAL BAN", 256, 80);

  ctx.fillStyle = "#b45309";
  ctx.font = "bold 19px monospace";
  ctx.fillText("BENGKEL PINGGIR TOL LAMA", 256, 118);

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 21px monospace";
  ctx.fillText("TAMBAL    : RP 10.000", 48, 204);
  ctx.fillText("BONUS     : RP 15.000.000", 48, 246);
  ctx.fillText("PENGGANTI : BIMA (SAH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("SANTUNAN KECELAKAAN:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 23px sans-serif";
  ctx.fillText("PENJAGA JALAN TOL BARU", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Menunggu truk lewat selamanya...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

// ============================================================
// EP42: KIOS GILING KOPI GANG PASAR MALAM (P3_TEAL_FLUORESCENT)
// ============================================================

export function getMarketAlley42Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `market_alley_ep42_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(4201);
  ctx.fillStyle = "#06100e";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 820; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(45, 212, 191, 0.08)" : "rgba(15, 23, 42, 0.36)";
    ctx.fillRect(rand() * 512, rand() * 512, 3, 4);
  }
  for (let i = 0; i < 16; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 28 + rand() * 50;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(45, 212, 191, 0.09)");
    g.addColorStop(1, "rgba(6, 16, 14, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCoffeeSign42Texture(isTwist = false): THREE.CanvasTexture {
  const key = `coffee_sign_ep42_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#051a17";
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#99f6e4";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "KOSONG SEJAK 6 THN LALU" : "KOPI GILING GANG PASAR", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#5eead4";
  ctx.font = "bold 26px monospace";
  ctx.fillText(isTwist ? "KOPI ALDI LUNAS" : "3 RB -> KUPON 40 JT", 256, 118);

  ctx.fillStyle = "#f1f5f9";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "LUNASI UTANG SELAMANYA" : "BUKA JAM 00:00 WIB", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCoffeeBoard42Texture(isTwist = false): THREE.CanvasTexture {
  const key = `coffee_board_ep42_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#051815";
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#99f6e4";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "UTANG RENTENIR AKTIF" : "PROMO GILING MALAM", 256, 78);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 32px monospace";
  ctx.fillText(isTwist ? "UTANG SAH: ALDI" : "3 RB -> MODAL 40 JT", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 20px monospace";
  ctx.fillText(isTwist ? "JAGA KIOS GANG INI" : "PUTAR RODA -> KUPON SAH", 256, 268);

  ctx.fillStyle = isTwist ? "#991b1b" : "#0f766e";
  ctx.fillRect(96, 306, 320, 42);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "SALDO DIALIHKAN" : "GANG PASAR 00:00 WIB", 256, 333);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getGrinderDial42Texture(): THREE.CanvasTexture {
  const key = "grinder_dial_ep42_neutral";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  const cx = 128;
  const cy = 128;
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 110, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    ctx.strokeStyle = i % 2 === 0 ? "#ffffff" : "#cbd5e1";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 106, cy + Math.sin(a) * 106);
    ctx.stroke();
  }

  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 64, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCoffeeVoucher42Texture(): THREE.CanvasTexture {
  const key = "coffee_voucher_ep42";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(4219);
  ctx.fillStyle = "#d9eae6";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(15, 118, 110, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 25px monospace";
  ctx.fillText("KUPON MODAL KOPI", 256, 80);

  ctx.fillStyle = "#0f766e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KIOS GANG PASAR TUA", 256, 118);

  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 21px monospace";
  ctx.fillText("KOPI    : RP 3.000", 48, 204);
  ctx.fillText("SALDO   : RP 40.000.000", 48, 246);
  ctx.fillText("PEWARIS : ALDI (SAH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("PENGALIHAN TAGIHAN:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 23px sans-serif";
  ctx.fillText("UTANG RENTENIR ALMARHUM", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Cicilan berjalan tiap tengah malam...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

// ============================================================
// EP43: KIOS VERMAK MESIN JAHIT KOTA LAMA (P4_SEPIA_NOIR)
// ============================================================

export function getOldTownTile43Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `old_town_tile_ep43_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(4301);
  ctx.fillStyle = "#140e09";
  ctx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 8;
  const cw = 512 / cols;
  const ch = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 22 + Math.floor(rand() * 16);
      ctx.fillStyle = `rgb(${shade + 12}, ${shade + 5}, ${shade - 2})`;
      ctx.fillRect(c * cw + offset + 3, r * ch + 3, cw - 6, ch - 6);
    }
  }
  for (let i = 0; i < 16; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 28 + rand() * 50;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(255, 216, 168, 0.09)");
    g.addColorStop(1, "rgba(20, 14, 9, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getSewingSign43Texture(isTwist = false): THREE.CanvasTexture {
  const key = `sewing_sign_ep43_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#1a0608" : "#181007";
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "PENJAHIT TIADA 9 THN LALU" : "VERMAK MESIN JAHIT TUA", 256, 58);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 26px monospace";
  ctx.fillText(isTwist ? "VERMAK DIMAS LUNAS" : "5 RB -> SAKU ISI 60 JT", 256, 118);

  ctx.fillStyle = "#f1f5f9";
  ctx.font = "bold 17px monospace";
  ctx.fillText(isTwist ? "MENGAYUH SELAMANYA" : "KOTA LAMA 01:00 WIB", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getSewingBoard43Texture(isTwist = false): THREE.CanvasTexture {
  const key = `sewing_board_ep43_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#1a0608" : "#160f07";
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "BENANG DARAH BERPUTAR" : "TARIF JAHIT KILAT", 256, 78);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 32px monospace";
  ctx.fillText(isTwist ? "BAYANGAN: DIMAS" : "5 RB -> SAKU 60 JT", 256, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 20px monospace";
  ctx.fillText(isTwist ? "MENGAYUH MESIN ABADI" : "PUTAR RODA -> SAKU TERISI", 256, 268);

  ctx.fillStyle = isTwist ? "#991b1b" : "#b45309";
  ctx.fillRect(96, 306, 320, 42);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "JAHITAN TERKUNCI" : "TROTOAR 01:00 WIB", 256, 333);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getSewingWheel43Texture(): THREE.CanvasTexture {
  const key = "sewing_wheel_ep43_neutral";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  const cx = 128;
  const cy = 128;
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 108, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 102, cy + Math.sin(a) * 102);
    ctx.stroke();
  }

  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getSewingReceipt43Texture(): THREE.CanvasTexture {
  const key = "sewing_receipt_ep43";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(4319);
  ctx.fillStyle = "#ebe0cd";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(180, 83, 9, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 25px monospace";
  ctx.fillText("NOTA VERMAK SAKU", 256, 80);

  ctx.fillStyle = "#92400e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KIOS JAHIT KOTA LAMA", 256, 118);

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 21px monospace";
  ctx.fillText("VERMAK   : RP 5.000", 48, 204);
  ctx.fillText("UPAH     : RP 60.000.000", 48, 246);
  ctx.fillText("PENJAHIT : DIMAS (SAH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("IKATAN BENANG MERAH:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 23px sans-serif";
  ctx.fillText("PENGGANTI PENJAHIT LAMA", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Jarum berdetak di trotoar...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

// ==========================================
// EPISODE 44: ALUN-ALUN COBBLER STALL (P5_TWILIGHT_DUSK)
// ==========================================

export function getCobblestonePlaza44Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `plaza_cobble_ep44_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(4403);
  ctx.fillStyle = "#161224";
  ctx.fillRect(0, 0, 512, 512);

  const cols = 4;
  const rows = 8;
  const cellW = 512 / cols;
  const cellH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cellW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 20 + Math.floor(rand() * 14);
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade + 16})`;
      ctx.fillRect(c * cellW + offset + 3, r * cellH + 3, cellW - 6, cellH - 6);
    }
  }
  for (let i = 0; i < 6; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    const g = ctx.createRadialGradient(px, py, 6, px, py, 74);
    g.addColorStop(0, "rgba(165, 180, 252, 0.14)");
    g.addColorStop(1, "rgba(36, 27, 53, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(px - 80, py - 80, 160, 160);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCobblerSign44Texture(isTwist = false): THREE.CanvasTexture {
  const key = `cobbler_sign_ep44_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#2d0d13" : "#1c1429";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#fb923c";
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fed7aa";
  ctx.font = "bold 30px monospace";
  ctx.fillText(isTwist ? "SOL RAKA : LUNAS" : "SOL SEPATU SENJA", 256, 74);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fdba74";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "TERKONTRAK ABADI" : "PINGGIR ALUN-ALUN", 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCobblerBoard44Texture(isTwist = false): THREE.CanvasTexture {
  const key = `cobbler_board_ep44_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#260c12" : "#181226";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#fb923c";
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#ffedd5";
  ctx.font = "bold 25px monospace";
  ctx.fillText(isTwist ? "IKATAN LANGKAH" : "TARIF SOL SENJA", 256, 66);

  ctx.fillStyle = isTwist ? "#450a0a" : "#241b35";
  ctx.fillRect(36, 96, 440, 178);
  ctx.strokeStyle = isTwist ? "#dc2626" : "#fb923c";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 96, 440, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#fef3c7";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "KONTRAK LUNAS:" : "SOL SEPATU : RP 8.000", 256, 152);
  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 30px monospace";
  ctx.fillText(isTwist ? "RP 30.000.000" : "+ TUNAI RP 30 JUTA", 256, 214);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#c7d2fe";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "MENJAGA ALUN-ALUN..." : "PUTAR RODA POLES BESI", 256, 330);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCobblerWheel44Texture(): THREE.CanvasTexture {
  const key = "cobbler_wheel_ep44";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(128, 128, 76, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.lineWidth = i === 0 ? 11 : 7;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.stroke();
  }

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(128, 128, 22, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCobblerReceipt44Texture(): THREE.CanvasTexture {
  const key = "cobbler_receipt_ep44";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(4419);
  ctx.fillStyle = "#ebe4d8";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(76, 29, 149, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#4c1d95";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 25px monospace";
  ctx.fillText("BON SOL SEPATU", 256, 80);

  ctx.fillStyle = "#5b21b6";
  ctx.font = "bold 19px monospace";
  ctx.fillText("LAPAK ALUN-ALUN SENJA", 256, 118);

  ctx.strokeStyle = "#4c1d95";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 21px monospace";
  ctx.fillText("BIAYA SOL : RP 8.000", 48, 204);
  ctx.fillText("TEBUSAN   : RP 30.000.000", 48, 246);
  ctx.fillText("PENJAGA   : RAKA (SAH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("PEMBELIAN HAK LANGKAH:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("PENGGANTI TUKANG ALUN-ALUN", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Paku mengetuk di alun-alun...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

// ==========================================
// EPISODE 45: MOONLIT LICENSE PLATE BOOTH (P1_MOONLIGHT)
// ==========================================

export function getMoonAsphalt45Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `moon_asphalt_ep45_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(4503);
  ctx.fillStyle = "#070d18";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1600; i++) {
    const shade = 12 + Math.floor(rand() * 20);
    ctx.fillStyle = `rgb(${shade}, ${shade + 6}, ${shade + 18})`;
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }
  ctx.fillStyle = "rgba(219, 234, 254, 0.14)";
  ctx.fillRect(42, 0, 14, 512);
  ctx.fillRect(456, 0, 14, 512);

  for (let i = 0; i < 5; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    const g = ctx.createRadialGradient(px, py, 8, px, py, 76);
    g.addColorStop(0, "rgba(125, 211, 252, 0.14)");
    g.addColorStop(1, "rgba(7, 13, 24, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(px - 80, py - 80, 160, 160);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getPlateSign45Texture(isTwist = false): THREE.CanvasTexture {
  const key = `plate_sign_ep45_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#2d0d13" : "#0b1628";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#60a5fa";
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#dbeafe";
  ctx.font = "bold 28px monospace";
  ctx.fillText(isTwist ? "PELAT DAMAR: LUNAS" : "CETAK PELAT KILAT", 256, 74);

  ctx.fillStyle = isTwist ? "#ef4444" : "#93c5fd";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "PENJAGA TERKONTRAK" : "PINGGIR JALAN MALAM", 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getPlateBoard45Texture(isTwist = false): THREE.CanvasTexture {
  const key = `plate_board_ep45_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#260c12" : "#0a1526";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#60a5fa";
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#dbeafe";
  ctx.font = "bold 25px monospace";
  ctx.fillText(isTwist ? "KONTRAK ARWAH" : "TARIF CETAK PELAT", 256, 66);

  ctx.fillStyle = isTwist ? "#450a0a" : "#13223b";
  ctx.fillRect(36, 96, 440, 178);
  ctx.strokeStyle = isTwist ? "#dc2626" : "#60a5fa";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 96, 440, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e0f2fe";
  ctx.font = "bold 23px monospace";
  ctx.fillText(isTwist ? "TEBUSAN LUNAS:" : "CETAK   : RP 15.000", 256, 152);
  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 29px monospace";
  ctx.fillText(isTwist ? "RP 50.000.000" : "+ CASHBACK 50 JUTA", 256, 214);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#93c5fd";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "MENGETOK PELAT MALAM..." : "PUTAR RODA PRES BESI", 256, 330);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getPlateWheel45Texture(): THREE.CanvasTexture {
  const key = "plate_wheel_ep45";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(128, 128, 72, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.lineWidth = i === 0 ? 11 : 7;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.stroke();
  }

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(128, 128, 22, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getPlateReceipt45Texture(): THREE.CanvasTexture {
  const key = "plate_receipt_ep45";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(4519);
  ctx.fillStyle = "#e5ebf3";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(30, 64, 175, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 25px monospace";
  ctx.fillText("FAKTUR CETAK PELAT", 256, 80);

  ctx.fillStyle = "#1d4ed8";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KIOS JALAN TERANG BULAN", 256, 118);

  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 21px monospace";
  ctx.fillText("BIAYA CETAK: RP 15.000", 48, 204);
  ctx.fillText("TEBUSAN    : RP 50.000.000", 48, 246);
  ctx.fillText("PEMESAN    : DAMAR (SAH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("IKATAN KENDARAAN ARWAH:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("PENGGANTI TUKANG JALAN", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Pelat berdentang di trotoar...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

// ==========================================
// EPISODE 46: RAINY CAMPUS PHOTOCOPY BOOTH (P2_AMBER_RAIN)
// ==========================================

export function getRainCampusAsphalt46Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `campus_asphalt_ep46_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(4603);
  ctx.fillStyle = "#090705";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1600; i++) {
    const shade = 14 + Math.floor(rand() * 18);
    ctx.fillStyle = `rgb(${shade + 6}, ${shade + 2}, ${shade - 2})`;
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }
  ctx.fillStyle = "rgba(217, 119, 6, 0.14)";
  ctx.fillRect(34, 0, 12, 512);
  ctx.fillRect(466, 0, 12, 512);

  for (let i = 0; i < 7; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    const g = ctx.createRadialGradient(px, py, 6, px, py, 76);
    g.addColorStop(0, i % 2 === 0 ? "rgba(245, 158, 11, 0.18)" : "rgba(96, 165, 250, 0.12)");
    g.addColorStop(1, "rgba(9, 7, 5, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(px - 80, py - 80, 160, 160);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCopySign46Texture(isTwist = false): THREE.CanvasTexture {
  const key = `copy_sign_ep46_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#2d0d13" : "#1c1207";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fef3c7";
  ctx.font = "bold 28px monospace";
  ctx.fillText(isTwist ? "GADAI BAGAS: LUNAS" : "FOTOKOPI KAMPUS", 256, 74);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "PENJAGA TERKONTRAK" : "SALIN KTP 24 JAM", 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCopyBoard46Texture(isTwist = false): THREE.CanvasTexture {
  const key = `copy_board_ep46_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#260c12" : "#171008";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fef3c7";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "AKTA GADAI LUNAS" : "TARIF SALIN KTP", 256, 66);

  ctx.fillStyle = isTwist ? "#450a0a" : "#271a0b";
  ctx.fillRect(36, 96, 440, 178);
  ctx.strokeStyle = isTwist ? "#dc2626" : "#f59e0b";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 96, 440, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#fde68a";
  ctx.font = "bold 23px monospace";
  ctx.fillText(isTwist ? "DANA TALANGAN:" : "SALIN KTP: RP 2.000", 256, 152);
  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 29px monospace";
  ctx.fillText(isTwist ? "RP 45.000.000" : "+ DANA CAIR 45 JUTA", 256, 214);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#93c5fd";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "IDENTITAS DISERAHKAN..." : "TEKAN ROL PEMINDAI", 256, 330);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCopyRoller46Texture(): THREE.CanvasTexture {
  const key = "copy_roller_ep46";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(128, 128, 72, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.lineWidth = i === 0 ? 11 : 7;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.stroke();
  }

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(128, 128, 22, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCopyReceipt46Texture(): THREE.CanvasTexture {
  const key = "copy_receipt_ep46";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(4619);
  ctx.fillStyle = "#ebe6db";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(180, 83, 9, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 24px monospace";
  ctx.fillText("AKTA GADAI IDENTITAS", 256, 80);

  ctx.fillStyle = "#92400e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KIOS FOTOKOPI KAMPUS", 256, 118);

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 21px monospace";
  ctx.fillText("BIAYA SALIN: RP 2.000", 48, 204);
  ctx.fillText("DANA CAIR  : RP 45.000.000", 48, 246);
  ctx.fillText("PENJAMIN   : BAGAS (SAH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("STATUS KERTAS IDENTITAS:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("PENGGANTI PENJAGA KAMPUS", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Mesin memindai dalam hujan...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTealOfficeAsphalt47Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `office_asphalt_ep47_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(4703);
  ctx.fillStyle = "#060e12";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1600; i++) {
    const shade = 12 + Math.floor(rand() * 18);
    ctx.fillStyle = `rgb(${shade - 2}, ${shade + 7}, ${shade + 9})`;
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }
  ctx.fillStyle = "rgba(20, 184, 166, 0.14)";
  ctx.fillRect(34, 0, 12, 512);
  ctx.fillRect(466, 0, 12, 512);

  for (let i = 0; i < 6; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    const g = ctx.createRadialGradient(px, py, 6, px, py, 74);
    g.addColorStop(0, i % 2 === 0 ? "rgba(45, 212, 191, 0.16)" : "rgba(15, 118, 110, 0.14)");
    g.addColorStop(1, "rgba(6, 14, 18, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(px - 76, py - 76, 152, 152);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getStampSign47Texture(isTwist = false): THREE.CanvasTexture {
  const key = `stamp_sign_ep47_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#2d0d13" : "#071b1e";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#14b8a6";
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#ccfbf1";
  ctx.font = "bold 28px monospace";
  ctx.fillText(isTwist ? "KONTRAK DIMAS: LUNAS" : "STEMPEL KILAT 24 JAM", 256, 74);

  ctx.fillStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "PENJAGA TINTA ARWAH" : "CAP SAH KANTOR LAMA", 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getStampBoard47Texture(isTwist = false): THREE.CanvasTexture {
  const key = `stamp_board_ep47_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#260c12" : "#061619";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#14b8a6";
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#ccfbf1";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "CAP KONTRAK ARWAH" : "TARIF STEMPEL KILAT", 256, 66);

  ctx.fillStyle = isTwist ? "#450a0a" : "#0b252a";
  ctx.fillRect(36, 96, 440, 178);
  ctx.strokeStyle = isTwist ? "#dc2626" : "#14b8a6";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 96, 440, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#99f6e4";
  ctx.font = "bold 23px monospace";
  ctx.fillText(isTwist ? "KONTRAK LUNAS:" : "SEKALI CAP: RP 5.000", 256, 152);
  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 29px monospace";
  ctx.fillText(isTwist ? "RP 60.000.000" : "+ BEBAS UTANG 60 JUTA", 256, 214);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#5eead4";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "RODA BERPUTAR SENDIRI" : "TEKAN TUAS STEMPEL BESI", 256, 330);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getStampDial47Texture(): THREE.CanvasTexture {
  const key = "stamp_dial_ep47";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(128, 128, 74, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.lineWidth = i === 0 ? 11 : 6;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.stroke();
  }

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(128, 128, 22, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getStampReceipt47Texture(): THREE.CanvasTexture {
  const key = "stamp_receipt_ep47";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(4719);
  ctx.fillStyle = "#e6ecee";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(15, 118, 110, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#115e59";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 24px monospace";
  ctx.fillText("AKTA PELUNASAN ARWAH", 256, 80);

  ctx.fillStyle = "#0f766e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KIOS STEMPEL KANTOR LAMA", 256, 118);

  ctx.strokeStyle = "#115e59";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 21px monospace";
  ctx.fillText("BIAYA CAP  : RP 5.000", 48, 204);
  ctx.fillText("NILAI UTANG: RP 60.000.000", 48, 246);
  ctx.fillText("PENJAMIN   : DIMAS (SAH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("STATUS KONTRAK STEMPEL:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("PENJAGA TINTA KANTOR LAMA", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Tinta memerah di aspal...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getSepiaStationPaving48Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `station_paving_ep48_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(4803);
  ctx.fillStyle = "#0e0a06";
  ctx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const shade = 14 + Math.floor(rand() * 14);
      ctx.fillStyle = `rgb(${shade + 8}, ${shade + 2}, ${shade - 4})`;
      ctx.fillRect(col * 64 + 2, row * 64 + 2, 60, 60);
    }
  }
  ctx.fillStyle = "rgba(217, 119, 6, 0.14)";
  ctx.fillRect(34, 0, 12, 512);
  ctx.fillRect(466, 0, 12, 512);

  for (let i = 0; i < 6; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    const g = ctx.createRadialGradient(px, py, 6, px, py, 74);
    g.addColorStop(0, i % 2 === 0 ? "rgba(217, 119, 6, 0.18)" : "rgba(180, 83, 9, 0.12)");
    g.addColorStop(1, "rgba(14, 10, 6, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(px - 76, py - 76, 152, 152);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getPhotoSign48Texture(isTwist = false): THREE.CanvasTexture {
  const key = `photo_sign_ep48_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#2d0d13" : "#1c1308";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#d97706";
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fef3c7";
  ctx.font = "bold 28px monospace";
  ctx.fillText(isTwist ? "KREDIT RATNA: LUNAS" : "PAS FOTO GANG STASIUN", 256, 74);

  ctx.fillStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "BAYANGAN TERTAHAN KILAT" : "CETAK KILAT MODAL CAIR", 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getPhotoBoard48Texture(isTwist = false): THREE.CanvasTexture {
  const key = `photo_board_ep48_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#260c12" : "#171007";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#d97706";
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fef3c7";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "POTRET MAHAR ARWAH" : "PAS FOTO KILAT", 256, 66);

  ctx.fillStyle = isTwist ? "#450a0a" : "#271b0b";
  ctx.fillRect(36, 96, 440, 178);
  ctx.strokeStyle = isTwist ? "#dc2626" : "#d97706";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 96, 440, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#fde68a";
  ctx.font = "bold 23px monospace";
  ctx.fillText(isTwist ? "MAHAR KREDIT:" : "CETAK FOTO: RP 4.000", 256, 152);
  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 29px monospace";
  ctx.fillText(isTwist ? "RP 80.000.000" : "+ LOLOS KREDIT 80 JUTA", 256, 214);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#fbbf24";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "KILAT MERAH MENYALA..." : "PUTAR ENGKOL ROL FILM", 256, 330);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFilmReel48Texture(): THREE.CanvasTexture {
  const key = "film_reel_ep48";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(128, 128, 66, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ctx.lineWidth = i === 0 ? 11 : 7;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.stroke();
  }

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(128, 128, 22, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getPhotoReceipt48Texture(): THREE.CanvasTexture {
  const key = "photo_receipt_ep48";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(4819);
  ctx.fillStyle = "#efe6d8";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(180, 83, 9, 0.08)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 24px monospace";
  ctx.fillText("KONTRAK KREDIT ARWAH", 256, 80);

  ctx.fillStyle = "#92400e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KIOS PAS FOTO GANG STASIUN", 256, 118);

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 21px monospace";
  ctx.fillText("BIAYA FOTO : RP 4.000", 48, 204);
  ctx.fillText("KREDIT SAH : RP 80.000.000", 48, 246);
  ctx.fillText("PENJAMIN   : RATNA (SAH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("STATUS POTRET IDENTITAS:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("PENJAGA KAMERA STASIUN", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Kilat merah membekukan bayangan...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getDuskCourtTile49Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `court_tile_ep49_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(4903);
  ctx.fillStyle = "#100816";
  ctx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const shade = 14 + Math.floor(rand() * 14);
      ctx.fillStyle = `rgb(${shade + 8}, ${shade}, ${shade + 12})`;
      ctx.fillRect(col * 64 + 2, row * 64 + 2, 60, 60);
    }
  }
  ctx.fillStyle = "rgba(168, 85, 247, 0.14)";
  ctx.fillRect(34, 0, 12, 512);
  ctx.fillRect(466, 0, 12, 512);

  for (let i = 0; i < 6; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    const g = ctx.createRadialGradient(px, py, 6, px, py, 74);
    g.addColorStop(0, i % 2 === 0 ? "rgba(192, 132, 252, 0.16)" : "rgba(245, 158, 11, 0.12)");
    g.addColorStop(1, "rgba(16, 8, 22, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(px - 76, py - 76, 152, 152);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTypewriterSign49Texture(isTwist = false): THREE.CanvasTexture {
  const key = `typewriter_sign_ep49_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#2d0d13" : "#180d22";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#a855f7";
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#f3e8ff";
  ctx.font = "bold 28px monospace";
  ctx.fillText(isTwist ? "PESANGON HENDRA: LUNAS" : "JASA KETIK PENGADILAN", 256, 74);

  ctx.fillStyle = isTwist ? "#ef4444" : "#fbbf24";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "TUGAS JAGA SENJA AKTIF" : "SURAT KLAIM SENJA CAIR", 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTypewriterBoard49Texture(isTwist = false): THREE.CanvasTexture {
  const key = `typewriter_board_ep49_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#260c12" : "#140b1d";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#a855f7";
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#f3e8ff";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "AKTA JAGA SENJA" : "TARIF JASA KETIK", 256, 66);

  ctx.fillStyle = isTwist ? "#450a0a" : "#221233";
  ctx.fillRect(36, 96, 440, 178);
  ctx.strokeStyle = isTwist ? "#dc2626" : "#a855f7";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 96, 440, 178);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e9d5ff";
  ctx.font = "bold 23px monospace";
  ctx.fillText(isTwist ? "TEBUSAN KLAIM:" : "KETIK KLAIM: RP 3.000", 256, 152);
  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 29px monospace";
  ctx.fillText(isTwist ? "RP 75.000.000" : "+ PESANGON 75 JUTA", 256, 214);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#c084fc";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "TUTS MENGETIK SENDIRI" : "PUTAR ROL KERTAS BESI", 256, 330);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getPlatenKnob49Texture(): THREE.CanvasTexture {
  const key = "platen_knob_ep49";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(128, 128, 70, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.lineWidth = i === 0 ? 11 : 6;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.stroke();
  }

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(128, 128, 22, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTypewriterReceipt49Texture(): THREE.CanvasTexture {
  const key = "typewriter_receipt_ep49";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(4919);
  ctx.fillStyle = "#ece7f0";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(126, 34, 206, 0.07)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#581c87";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1e1b4b";
  ctx.font = "bold 24px monospace";
  ctx.fillText("AKTA KLAIM PESANGON", 256, 80);

  ctx.fillStyle = "#6b21a8";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KIOS JASA KETIK PENGADILAN", 256, 118);

  ctx.strokeStyle = "#581c87";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 144);
  ctx.lineTo(466, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#111827";
  ctx.font = "bold 21px monospace";
  ctx.fillText("BIAYA KETIK: RP 3.000", 48, 204);
  ctx.fillText("PESANGON   : RP 75.000.000", 48, 246);
  ctx.fillText("PENJAMIN   : HENDRA (SAH)", 48, 288);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(42, 336, 428, 130);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 336, 428, 130);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("STATUS LEMBAR KLAIM:", 256, 384);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("PENJAGA TAMAN SENJA ABADI", 256, 434);

  // Keep bottom-right clear for 3D wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Tuts besi berbunyi di senja...", 46, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getMoonRailGround50Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `moon_rail_ground_ep50_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(5001);

  ctx.fillStyle = "#0e1522";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle moonlight damp asphalt patches & gravel ballast streaks
  for (let i = 0; i < 42; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 24 + rand() * 70;
    const ry = 18 + rand() * 54;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(72, 108, 152, 0.24)");
    g.addColorStop(1, "rgba(14, 21, 34, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 5200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    ctx.fillStyle = rand() > 0.45 ? "rgba(186,230,253,0.06)" : "rgba(0,0,0,0.20)";
    ctx.fillRect(x, y, 2, 2);
  }

  // Faded white road crossing stop-bars
  ctx.fillStyle = "rgba(226, 232, 240, 0.28)";
  for (let sx = 34; sx < 480; sx += 92) {
    ctx.fillRect(sx, 22, 54, 18);
    ctx.fillRect(sx, 472, 54, 18);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRailSign50Texture(isTwist = false): THREE.CanvasTexture {
  const key = `rail_sign_ep50_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#2b090e" : "#0b1628";
  ctx.fillRect(0, 0, 512, 192);

  // Hazard stripe bars top & bottom
  ctx.fillStyle = isTwist ? "#dc2626" : "#38bdf8";
  for (let x = -20; x < 532; x += 44) {
    ctx.fillRect(x, 0, 22, 14);
    ctx.fillRect(x, 178, 22, 14);
  }

  ctx.strokeStyle = isTwist ? "#f87171" : "#7dd3fc";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 18, 492, 156);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fecaca" : "#e0f2fe";
  ctx.font = "bold 33px sans-serif";
  ctx.fillText(isTwist ? "ORDER SELESAI: FAJAR" : "PERLINTASAN KM 07", 256, 86);

  ctx.fillStyle = isTwist ? "#f87171" : "#bae6fd";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "BUKTI FOTO DITERIMA" : "AWAS KERETA MALAM", 256, 138);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCourierScreen50Texture(isTwist = false): THREE.CanvasTexture {
  const key = `courier_screen_ep50_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = isTwist ? "#24070b" : "#081422";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#38bdf8";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 360);

  ctx.fillStyle = isTwist ? "#7f1d1d" : "#0c2b44";
  ctx.fillRect(28, 28, 456, 62);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fecaca" : "#e0f2fe";
  ctx.font = "bold 28px monospace";
  ctx.fillText(isTwist ? "STATUS: SELESAI 01:59" : "ORDER COD #0140", 256, 69);

  ctx.fillStyle = isTwist ? "#450a0a" : "#0f2238";
  ctx.fillRect(34, 114, 444, 182);
  ctx.strokeStyle = isTwist ? "#dc2626" : "#0284c7";
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 114, 444, 182);

  ctx.textAlign = "left";
  if (isTwist) {
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 26px monospace";
    ctx.fillText("BUKTI FOTO TERUNGGAH", 58, 174);
    ctx.fillStyle = "#f87171";
    ctx.font = "bold 28px monospace";
    ctx.fillText("POSISI: TENGAH REL", 58, 224);
    ctx.fillStyle = "#fecaca";
    ctx.font = "bold 20px monospace";
    ctx.fillText("Diambil dari belakang...", 58, 270);
  } else {
    ctx.fillStyle = "#bae6fd";
    ctx.font = "bold 24px monospace";
    ctx.fillText("TAGIHAN : RP 1.850.000", 54, 166);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 28px monospace";
    ctx.fillText("BONUS   : +400 RIBU", 54, 218);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "bold 22px monospace";
    ctx.fillText("TUJUAN  : KM 07 (<02:00)", 54, 268);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#f87171" : "#93c5fd";
  ctx.font = "bold 20px monospace";
  ctx.fillText(isTwist ? "PENERIMA: ALM. HARUN" : "PENERIMA: PAK HARUN", 256, 342);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getParcelLabel50Texture(isTwist = false): THREE.CanvasTexture {
  const key = `parcel_label_ep50_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = isTwist ? "#fee2e2" : "#e2e8f0";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = isTwist ? "#991b1b" : "#0f172a";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 236, 236);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#991b1b" : "#0f172a";
  ctx.font = "bold 24px monospace";
  ctx.fillText(isTwist ? "DITERIMA 01:59" : "COD #0140", 128, 52);

  ctx.font = "bold 20px sans-serif";
  ctx.fillText(isTwist ? "ALM. HARUN" : "PAK HARUN", 128, 88);

  // Crisp thermal barcode
  const rand = mulberry32(5007);
  ctx.fillStyle = isTwist ? "#7f1d1d" : "#111827";
  let bx = 28;
  while (bx < 224) {
    const bw = 2 + Math.floor(rand() * 5);
    if (rand() > 0.34) ctx.fillRect(bx, 114, bw, 82);
    bx += bw + 3;
  }

  ctx.font = "bold 16px monospace";
  ctx.fillText("PERLINTASAN KM 07", 128, 224);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCodWaybill50Texture(): THREE.CanvasTexture {
  const key = "cod_waybill_ep50";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(5019);
  ctx.fillStyle = "#e6eef6";
  ctx.fillRect(0, 0, 512, 640);

  // Damp rain-mist stains & ink bleed
  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(30, 58, 138, 0.06)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#1e3a5f";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 26px monospace";
  ctx.fillText("RESI PAKET COD KILAT", 256, 78);

  ctx.fillStyle = "#0369a1";
  ctx.font = "bold 18px monospace";
  ctx.fillText("NO. #COD-0140 • 01:40 WIB", 256, 114);

  ctx.strokeStyle = "#1e3a5f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 138);
  ctx.lineTo(468, 138);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#111827";
  ctx.font = "bold 20px monospace";
  ctx.fillText("TAGIHAN COD : RP 1.850.000", 44, 198);
  ctx.fillText("BONUS ANTAR : RP 400.000", 44, 240);
  ctx.fillText("PENERIMA    : PAK HARUN", 44, 282);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(38, 330, 436, 152);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(38, 330, 436, 152);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("STATUS SERAH TERIMA:", 256, 376);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 25px sans-serif";
  ctx.fillText("WAFAT 7 HARI LALU", 256, 420);
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 17px monospace";
  ctx.fillText("BUKTI: MOTOR DI TENGAH REL", 256, 460);

  // Keep bottom-right clear for 3D crimson wax seal
  ctx.textAlign = "left";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Foto diambil dari belakang...", 44, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRainKosTile51Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `rain_kos_tile_ep51_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(5101);
  ctx.fillStyle = "#18130d";
  ctx.fillRect(0, 0, 512, 512);

  // Veranda concrete tile grid
  ctx.strokeStyle = "rgba(8, 6, 4, 0.72)";
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Wet amber-lit puddle sheen
  for (let i = 0; i < 36; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 24 + rand() * 68;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(180, 120, 48, 0.22)");
    g.addColorStop(1, "rgba(24, 19, 13, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rx, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(254,243,199,0.05)" : "rgba(0,0,0,0.18)";
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getKosSign51Texture(isTwist = false): THREE.CanvasTexture {
  const key = `kos_sign_ep51_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = isTwist ? "#2b090e" : "#1b1207";
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = isTwist ? "#dc2626" : "#f59e0b";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fecaca" : "#fef3c7";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText(isTwist ? "TERIMA KASIH: GALIH" : "KOS GANG MELATI • BLOK B", 256, 82);

  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "DAYA KAMARMU PADAM" : "KAMAR 09 — KOSONG 4 THN", 256, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getMeterLcd51Texture(isTwist = false): THREE.CanvasTexture {
  const key = `meter_lcd_ep51_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = isTwist ? "#2b080d" : "#181d14";
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = isTwist ? "#dc2626" : "#f59e0b";
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 484, 292);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fef08a";
  ctx.font = "bold 30px monospace";
  ctx.fillText(isTwist ? "TERIMA KASIH GALIH" : "0.04 kWh • ALARM", 256, 98);

  ctx.fillStyle = isTwist ? "#450a0a" : "#2b200d";
  ctx.fillRect(42, 130, 428, 108);
  ctx.strokeStyle = isTwist ? "#ef4444" : "#d97706";
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 130, 428, 108);

  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 32px monospace";
  ctx.fillText(isTwist ? "KAMAR 09: AKTIF 100%" : "KAMAR 09 — HABIS", 256, 198);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e5e7eb";
  ctx.font = "bold 20px monospace";
  ctx.fillText(isTwist ? "BEBAN KAMARMU DIALIHKAN" : "MASUKKAN KODE TOKEN", 256, 276);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getDoorPlaque51Texture(): THREE.CanvasTexture {
  const key = "door_plaque_ep51";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = "#261a12";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 112);

  ctx.textAlign = "center";
  ctx.fillStyle = "#fef3c7";
  ctx.font = "bold 24px monospace";
  ctx.fillText("KAMAR", 128, 46);
  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 52px sans-serif";
  ctx.fillText("09", 128, 102);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTokenReceipt51Texture(): THREE.CanvasTexture {
  const key = "token_receipt_ep51";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(5119);
  ctx.fillStyle = "#f3ede2";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(180, 83, 9, 0.06)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 25px monospace";
  ctx.fillText("STRUK TOKEN PRABAYAR", 256, 78);

  ctx.fillStyle = "#b45309";
  ctx.font = "bold 19px monospace";
  ctx.fillText("ID METER: 09-4410-2022", 256, 116);

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 140);
  ctx.lineTo(468, 140);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#111827";
  ctx.font = "bold 21px monospace";
  ctx.fillText("NOMINAL : RP 20.000", 46, 202);
  ctx.fillText("STATUS  : KAMAR 09 AKTIF", 46, 244);
  ctx.fillText("PENGISI : GALIH", 46, 286);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(38, 336, 436, 154);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(38, 336, 436, 154);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("PERINGATAN DAYA:", 256, 382);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("SAKLAR UTAMA DICABUT", 256, 426);
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 17px monospace";
  ctx.fillText("BEBAN: 1 PENGHUNI DI DALAM", 256, 466);

  ctx.textAlign = "center";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Terima kasih sudah menyalakan...", 256, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getTealLobbyFloor52Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `teal_lobby_floor_ep52_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(5201);
  ctx.fillStyle = "#081718";
  ctx.fillRect(0, 0, 512, 512);

  // Glossy epoxy concrete tile joints
  ctx.strokeStyle = "rgba(4, 12, 13, 0.85)";
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Subtle teal fluorescent reflections across damp lobby epoxy
  for (let i = 0; i < 34; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 28 + rand() * 72;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(20, 184, 166, 0.16)");
    g.addColorStop(1, "rgba(8, 23, 24, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rx, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 3800; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(153, 246, 228, 0.04)" : "rgba(0, 0, 0, 0.18)";
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getLiftHeader52Texture(isTwist = false): THREE.CanvasTexture {
  const key = `lift_header_ep52_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#2b080d" : "#071a1a";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#dc2626" : "#14b8a6";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fecaca" : "#ccfbf1";
  ctx.font = "bold 29px sans-serif";
  ctx.fillText(isTwist ? "SHIFT LEMBUR: CITRA" : "LIFT SERVIS #02 • LOBI", 256, 70);

  ctx.fillStyle = isTwist ? "#f87171" : "#5eead4";
  ctx.font = "bold 21px monospace";
  ctx.fillText(isTwist ? "DIMULAI • LANTAI 13" : "LANTAI 13 NONAKTIF 2019", 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFloorLed52Texture(isTwist = false): THREE.CanvasTexture {
  const key = `floor_led_ep52_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 96);
  ctx.fillStyle = isTwist ? "#24060a" : "#051414";
  ctx.fillRect(0, 0, 256, 96);

  ctx.strokeStyle = isTwist ? "#dc2626" : "#14b8a6";
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, 244, 84);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#f87171" : "#5eead4";
  ctx.font = "bold 44px monospace";
  ctx.fillText(isTwist ? "FL 13 ▲" : "LT 13 •", 128, 63);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getCctvFeed52Texture(mode: boolean | "punch" = false): THREE.CanvasTexture {
  const isPunch = mode === "punch";
  const isTwist = mode === true || isPunch;
  const key = `cctv_feed_ep52_${isPunch ? "punch" : isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 360);
  const rand = mulberry32(isPunch ? 5299 : isTwist ? 5288 : 5244);

  ctx.fillStyle = isTwist ? "#1f080b" : "#061918";
  ctx.fillRect(0, 0, 512, 360);

  // Subtle scanlines
  ctx.fillStyle = isTwist ? "rgba(220, 38, 38, 0.08)" : "rgba(45, 212, 191, 0.08)";
  for (let y = 0; y < 360; y += 6) {
    ctx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.22)";
    ctx.fillRect(rand() * 512, rand() * 360, 3, 2);
  }

  // Framing brackets
  ctx.strokeStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 332);

  // Top CAM label
  ctx.textAlign = "left";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#99f6e4";
  ctx.font = "bold 20px monospace";
  ctx.fillText("CAM-02 LIFT SERVIS", 30, 48);

  ctx.textAlign = "right";
  ctx.fillStyle = "#f87171";
  ctx.fillText("● REC 02:35", 482, 48);

  // Silhouette 1 (Citra foreground)
  ctx.fillStyle = isTwist ? "#e2e8f0" : "#99f6e4";
  ctx.beginPath();
  ctx.arc(isTwist ? 190 : 256, 146, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(isTwist ? 150 : 216, 180, 80, 108, 22);
  ctx.fill();

  // Silhouette 2 (Unregistered figure behind Citra in twist/punch mode)
  if (isTwist) {
    ctx.fillStyle = "rgba(239, 68, 68, 0.85)";
    ctx.beginPath();
    ctx.arc(316, 128, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(274, 164, 84, 126, 20);
    ctx.fill();
    ctx.strokeStyle = "#fca5a5";
    ctx.lineWidth = 3;
    ctx.strokeRect(262, 90, 108, 206);
  }

  // Bottom bar status
  ctx.fillStyle = isTwist ? "rgba(69, 10, 10, 0.88)" : "rgba(4, 47, 46, 0.88)";
  ctx.fillRect(22, 294, 468, 44);
  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fecaca" : "#5eead4";
  ctx.font = isPunch ? "bold 19px monospace" : "bold 22px monospace";
  ctx.fillText(
    isPunch
      ? "SHIFT LEMBUR CITRA DIMULAI"
      : isTwist
        ? "TERDETEKSI: 2 ORANG"
        : "TERDETEKSI: 1 ORANG",
    256,
    323
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getAccessLog52Texture(): THREE.CanvasTexture {
  const key = "access_log_ep52";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(5213);
  ctx.fillStyle = "#eef2f1";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 620; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(15, 118, 110, 0.05)" : "rgba(127, 29, 29, 0.05)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 25px monospace";
  ctx.fillText("LOG AKSES LIFT SERVIS #02", 256, 76);

  ctx.fillStyle = "#0f766e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("GEDUNG ARSIP • 02:35 WIB", 256, 114);

  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 138);
  ctx.lineTo(468, 138);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#111827";
  ctx.font = "bold 21px monospace";
  ctx.fillText("KARTU TAP : 1 (CITRA)", 46, 198);
  ctx.fillText("TUJUAN    : LANTAI 13", 46, 240);
  ctx.fillText("BEBAN MAX : +142 KG", 46, 282);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(38, 332, 436, 160);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(38, 332, 436, 160);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("ANOMALI SENSOR BEBAN:", 256, 378);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 25px sans-serif";
  ctx.fillText("2 PENUMPANG DI KABIN", 256, 424);
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 17px monospace";
  ctx.fillText("ID: BAYU — NONAKTIF SEJAK 2019", 256, 466);

  ctx.textAlign = "center";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Pintu terbuka untuk penumpang kedua...", 256, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getSepiaPorchTile53Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `sepia_porch_tile_ep53_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(5301);
  ctx.fillStyle = "#1f160f";
  ctx.fillRect(0, 0, 512, 512);

  // Vintage worn terracotta/concrete porch tile grid
  ctx.strokeStyle = "rgba(10, 6, 4, 0.80)";
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  for (let i = 0; i < 32; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 24 + rand() * 72;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(217, 119, 6, 0.16)");
    g.addColorStop(1, "rgba(31, 22, 15, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rx, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(253, 230, 138, 0.05)" : "rgba(0, 0, 0, 0.18)";
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getPorchSign53Texture(isTwist = false): THREE.CanvasTexture {
  const key = `porch_sign_ep53_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#2b080d" : "#1c120a";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#dc2626" : "#d97706";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fecaca" : "#fef3c7";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText(isTwist ? "SUHU -18°C: MILIK REZA" : "TERAS BELAKANG • KULKAS", 256, 68);

  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 20px monospace";
  ctx.fillText(isTwist ? "PINTU TERKUNCI DARI LUAR" : "BEKAS RP 400 RB • 0 WATT", 256, 116);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFridgeThermometer53Texture(mode: boolean | "punch" = false): THREE.CanvasTexture {
  const isPunch = mode === "punch";
  const isTwist = mode === true || isPunch;
  const key = `fridge_temp_ep53_${isPunch ? "punch" : isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 224);
  ctx.fillStyle = isTwist ? "#26070a" : "#17110b";
  ctx.fillRect(0, 0, 512, 224);

  ctx.strokeStyle = isTwist ? "#dc2626" : "#f59e0b";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 204);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isPunch ? "FREEZER TERKUNCI" : isTwist ? "ANOMALI PENDINGIN" : "KABEL: BELUM DICOLOK", 256, 64);

  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 56px monospace";
  ctx.fillText(isTwist ? "-18°C" : "0°C •", 256, 140);

  ctx.fillStyle = isTwist ? "#fecaca" : "#e7e5e4";
  ctx.font = "bold 20px monospace";
  ctx.fillText(isPunch ? "MILIK REZA • 1 DETAK" : isTwist ? "DAYA LISTRIK: 0 WATT" : "SUHU MESIN: MATI", 256, 188);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFridgeGlassFrost53Texture(isPunch = false): THREE.CanvasTexture {
  const key = `fridge_frost_ep53_${isPunch ? "punch" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 384);
  const rand = mulberry32(isPunch ? 5399 : 5322);

  ctx.fillStyle = isPunch ? "#330b10" : "#cfc7ba";
  ctx.fillRect(0, 0, 512, 384);

  for (let i = 0; i < 48; i++) {
    const x = rand() * 512;
    const y = rand() * 384;
    const r = 18 + rand() * 64;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, isPunch ? "rgba(239, 68, 68, 0.24)" : "rgba(248, 250, 252, 0.42)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = isPunch ? "#ef4444" : "#78716c";
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.textAlign = "center";
  if (isPunch) {
    ctx.fillStyle = "#fecaca";
    ctx.font = "bold 34px monospace";
    ctx.fillText("SUHU -18°C", 256, 152);
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 40px sans-serif";
    ctx.fillText("MILIK REZA", 256, 224);
    ctx.fillStyle = "#f87171";
    ctx.font = "bold 20px monospace";
    ctx.fillText("0 WATT • 1 DETAK", 256, 286);
  } else {
    ctx.fillStyle = "#57534e";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("FREEZER 2-PINTU", 256, 180);
    ctx.font = "bold 20px monospace";
    ctx.fillText("BEREMBUN • 0 WATT", 256, 228);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getFridgeTag53Texture(): THREE.CanvasTexture {
  const key = "fridge_tag_ep53";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(5318);
  ctx.fillStyle = "#fef3c7";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(180, 83, 9, 0.06)" : "rgba(127, 29, 29, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 26px monospace";
  ctx.fillText("LABEL KULKAS BEKAS", 256, 76);

  ctx.fillStyle = "#92400e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("HARGA JUAL: RP 400.000", 256, 114);

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 138);
  ctx.lineTo(468, 138);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 20px monospace";
  ctx.fillText("LISTRIK : 0 WATT (LEPAS)", 46, 198);
  ctx.fillText("MESIN   : RUSAK THN 2018", 46, 240);
  ctx.fillText("SUHU    : -18°C AKTIF", 46, 282);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(38, 332, 436, 160);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(38, 332, 436, 160);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("CATATAN PEMERIKSAAN:", 256, 378);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 25px sans-serif";
  ctx.fillText("1 DETAK DI DALAM FREEZER", 256, 424);
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 17px monospace";
  ctx.fillText("PEMILIK LAMA: SURYA (2018)", 256, 466);

  ctx.textAlign = "center";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Gantian rasakan dinginnya...", 256, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getDuskRoad54Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `dusk_road_ep54_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(5401);
  ctx.fillStyle = "#14101f";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 4500; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(196, 181, 253, 0.045)" : "rgba(0, 0, 0, 0.22)";
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }

  // Faint worn dashed center road line
  ctx.fillStyle = "rgba(251, 146, 60, 0.28)";
  for (let y = 16; y < 512; y += 96) {
    ctx.fillRect(248, y, 16, 48);
  }

  // Dusk puddle sheen reflecting twilight violet & orange
  for (let i = 0; i < 24; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 28 + rand() * 72;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, rand() > 0.5 ? "rgba(165, 180, 252, 0.14)" : "rgba(251, 146, 60, 0.14)");
    g.addColorStop(1, "rgba(20, 16, 31, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rx, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRouteSign54Texture(isTwist = false): THREE.CanvasTexture {
  const key = `route_sign_ep54_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#2b080d" : "#181326";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#dc2626" : "#fb923c";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fecaca" : "#ffedd5";
  ctx.font = "bold 25px sans-serif";
  ctx.fillText(isTwist ? "PENUMPANG TERAKHIR: TARI" : "TRAYEK 06 • PASAR LAMA", 256, 68);

  ctx.fillStyle = isTwist ? "#f87171" : "#fdba74";
  ctx.font = "bold 20px monospace";
  ctx.fillText(isTwist ? "TRAYEK 06 DIHAPUS 2021" : "JURUSAN SENJA • 18:12 WIB", 256, 116);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getAngkotBoard54Texture(mode: boolean | "punch" = false): THREE.CanvasTexture {
  const isPunch = mode === "punch";
  const isTwist = mode === true || isPunch;
  const key = `angkot_board_ep54_${isPunch ? "punch" : isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#29070c" : "#10213d";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#dc2626" : "#eab308";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde047";
  ctx.font = isPunch ? "bold 28px sans-serif" : "bold 36px monospace";
  ctx.fillText(
    isPunch ? "PENUMPANG TERAKHIR: TARI" : isTwist ? "06 • 1 KURSI TERSISA" : "06 • PASAR LAMA",
    256,
    80
  );

  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isPunch ? "JURUSAN TIKUNGAN GELAP" : isTwist ? "NONAKTIF SEJAK 2021" : "ANGKOT BIRU • TARIF RP 5 RB", 256, 126);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getAngkotMirror54Texture(isTwist = false): THREE.CanvasTexture {
  const key = `angkot_mirror_ep54_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 340);
  ctx.fillStyle = isTwist ? "#21070b" : "#151226";
  ctx.fillRect(0, 0, 512, 340);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#fb923c";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 316);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fdba74";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "REFLEKSI SPION KABIN" : "KACA SPION TRAYEK 06", 256, 56);

  // Empty bench silhouette in twist vs blurred heads in base
  ctx.fillStyle = isTwist ? "#450a0a" : "#312e4f";
  ctx.fillRect(68, 178, 376, 68);
  ctx.strokeStyle = isTwist ? "#ef4444" : "#a5b4fc";
  ctx.lineWidth = 4;
  ctx.strokeRect(68, 178, 376, 68);

  if (!isTwist) {
    ctx.fillStyle = "#94a3b8";
    for (const cx of [140, 256, 372]) {
      ctx.beginPath();
      ctx.arc(cx, 128, 28, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = "#f87171";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("BANGKU KOSONG", 256, 138);
  }

  ctx.fillStyle = isTwist ? "rgba(69, 10, 10, 0.90)" : "rgba(30, 27, 46, 0.90)";
  ctx.fillRect(24, 268, 464, 48);
  ctx.fillStyle = isTwist ? "#fecaca" : "#fed7aa";
  ctx.font = "bold 22px monospace";
  ctx.fillText(isTwist ? "TIDAK ADA BAYANGAN" : "PENUH • TANPA SUARA", 256, 300);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRouteNotice54Texture(): THREE.CanvasTexture {
  const key = "route_notice_ep54";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(5406);
  ctx.fillStyle = "#f5f3ff";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 620; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(234, 88, 12, 0.05)" : "rgba(76, 29, 149, 0.05)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#4c1d95";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1e1b2e";
  ctx.font = "bold 26px monospace";
  ctx.fillText("PENGUMUMAN TRAYEK 06", 256, 76);

  ctx.fillStyle = "#c2410c";
  ctx.font = "bold 19px monospace";
  ctx.fillText("DISHUB • JURUSAN PASAR LAMA", 256, 114);

  ctx.strokeStyle = "#4c1d95";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 138);
  ctx.lineTo(468, 138);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#111827";
  ctx.font = "bold 20px monospace";
  ctx.fillText("STATUS  : DIHAPUS 19 NOV 2021", 46, 198);
  ctx.fillText("UNIT    : ANGKOT BIRU #06", 46, 240);
  ctx.fillText("WAKTU   : 18:12 WIB (MAGHRIB)", 46, 282);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(38, 332, 436, 160);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(38, 332, 436, 160);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("CATATAN INSIDEN:", 256, 378);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("JURANG MAGHRIB • 7 KORBAN", 256, 424);
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 17px monospace";
  ctx.fillText("SOPIR: KARTO — HILANG 2021", 256, 466);

  ctx.textAlign = "center";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Kursi tersisa: 1 penumpang baru...", 256, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

// ============================================================
// EP55: TIANG TOA DESA TERANG BULAN (P1_MOONLIGHT)
// ============================================================

export function getMoonRoad55Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `moon_road_ep55_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(5501);
  ctx.fillStyle = "#0b1422";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 820; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(184, 212, 255, 0.08)" : "rgba(4, 9, 18, 0.34)";
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }
  ctx.strokeStyle = "rgba(125, 211, 252, 0.14)";
  ctx.lineWidth = 4;
  for (let y = 0; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  // Faint pale village road center stones
  ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
  for (let y = 24; y < 512; y += 96) {
    ctx.fillRect(244, y, 24, 52);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getToaSign55Texture(isTwist = false): THREE.CanvasTexture {
  const key = `toa_sign_ep55_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#2a070d" : "#0b1a30";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#7dd3fc";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fecaca" : "#e0f2fe";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(isTwist ? "PENYIAR MALAM: IRFAN" : "SIMPANG TIMUR • TOA DESA", 256, 74);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#93c5fd";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "TOA NONAKTIF 2021" : "01:45 WIB • NONAKTIF", 256, 122);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getAmpMeter55Texture(mode: boolean | "punch" = false): THREE.CanvasTexture {
  const isPunch = mode === "punch";
  const isTwist = mode === true || isPunch;
  const key = `amp_meter_ep55_${isPunch ? "punch" : isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 300);
  ctx.fillStyle = isTwist ? "#23070b" : "#071424";
  ctx.fillRect(0, 0, 512, 300);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#7dd3fc";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 280);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#bae6fd";
  ctx.font = "bold 22px monospace";
  ctx.fillText(
    isPunch ? "PENYIAR MALAM: IRFAN" : isTwist ? "SIARAN AKTIF • 01:45 WIB" : "DAYA: 0 VOLT • MATI",
    256,
    56
  );

  // VU meter arc / bar visualization
  ctx.fillStyle = isTwist ? "#450a0a" : "#0f2238";
  ctx.fillRect(46, 86, 420, 118);
  ctx.strokeStyle = isTwist ? "#dc2626" : "#38bdf8";
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 86, 420, 118);

  const barCount = 12;
  for (let i = 0; i < barCount; i++) {
    const active = isTwist ? true : i < 1;
    const h = 24 + i * 5.2;
    ctx.fillStyle = !active ? "#1e293b" : isTwist ? (i > 6 ? "#ef4444" : "#f97316") : "#38bdf8";
    ctx.fillRect(68 + i * 32, 190 - h, 22, h);
  }

  ctx.fillStyle = isTwist ? "rgba(69, 10, 10, 0.92)" : "rgba(15, 23, 42, 0.88)";
  ctx.fillRect(28, 224, 456, 50);
  ctx.fillStyle = isTwist ? "#fecaca" : "#e2e8f0";
  ctx.font = "bold 21px monospace";
  ctx.fillText(
    isPunch ? "MIKROFON MENYALA MERAH" : isTwist ? "PANGGILAN: IRFAN" : "SAKLAR UTAMA: OFF",
    256,
    257
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getBroadcastLog55Texture(): THREE.CanvasTexture {
  const key = "broadcast_log_ep55";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(5506);
  ctx.fillStyle = "#eff6ff";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 620; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(30, 58, 138, 0.05)" : "rgba(15, 23, 42, 0.05)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 24px monospace";
  ctx.fillText("BUKU SIARAN DESA • POS TIMUR", 256, 76);

  ctx.fillStyle = "#1d4ed8";
  ctx.font = "bold 19px monospace";
  ctx.fillText("PERANGKAT TOA • SIMPANG BULAN", 256, 114);

  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 138);
  ctx.lineTo(468, 138);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#111827";
  ctx.font = "bold 19px monospace";
  ctx.fillText("STATUS   : NONAKTIF 12 OKT 2021", 44, 198);
  ctx.fillText("DAYA PLN : 0 VOLT (KABEL PUTUS)", 44, 240);
  ctx.fillText("PENGUMUM : PAK MANTO (WAFAT 2021)", 44, 282);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(38, 336, 436, 158);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(38, 336, 436, 158);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("BERITA DUKA MALAM INI:", 256, 382);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("IRFAN • 01:45 WIB", 256, 428);
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 18px monospace";
  ctx.fillText("JADWAL: PEGANG MIKROFON S/D SUBUH", 256, 468);

  ctx.textAlign = "center";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Tinta masih basah meski kotak terkunci...", 256, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getMicTag55Texture(): THREE.CanvasTexture {
  const key = "mic_tag_ep55";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 220);
  ctx.fillStyle = "#2b070c";
  ctx.fillRect(0, 0, 512, 220);

  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 200);

  ctx.textAlign = "center";
  ctx.fillStyle = "#fecaca";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText("PENYIAR MALAM: IRFAN", 256, 98);

  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 23px monospace";
  ctx.fillText("TOA NONAKTIF 2021", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

// ============================================================
// EP56: SHIFT MALAM INTERKOM JALUR 02 HUJAN DERAS (P2_AMBER_RAIN)
// ============================================================

export function getAmberRainLane56Texture(repeatX = 3, repeatY = 6): THREE.CanvasTexture {
  const key = `amber_lane_ep56_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(5601);
  ctx.fillStyle = "#120d08";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 880; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(245, 158, 11, 0.08)" : "rgba(10, 7, 4, 0.36)";
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }
  // Wet amber puddles
  for (let i = 0; i < 16; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 28 + rand() * 54;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(245, 158, 11, 0.14)");
    g.addColorStop(1, "rgba(18, 13, 8, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }
  // Dashed amber drive-thru lane divider
  ctx.fillStyle = "rgba(251, 191, 36, 0.28)";
  for (let y = 20; y < 512; y += 96) {
    ctx.fillRect(246, y, 20, 52);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getLaneSign56Texture(isTwist = false): THREE.CanvasTexture {
  const key = `lane_sign_ep56_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#2b070c" : "#1c1206";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fecaca" : "#fef3c7";
  ctx.font = isTwist ? "bold 25px sans-serif" : "bold 27px sans-serif";
  ctx.fillText(isTwist ? "PESANAN SELESAI: SHIFT DINA" : "JALUR PESAN 02 • 24 JAM", 256, 74);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#fcd34d";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "JALUR 02 TUTUP 2022" : "02:40 WIB • HUJAN DERAS", 256, 122);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getIntercomScreen56Texture(mode: boolean | "punch" = false): THREE.CanvasTexture {
  const isPunch = mode === "punch";
  const isTwist = mode === true || isPunch;
  const key = `intercom_screen_ep56_${isPunch ? "punch" : isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = isTwist ? "#24070b" : "#191106";
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 300);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 22px monospace";
  ctx.fillText(
    isPunch ? "JALUR PESAN 02 • SELESAI" : isTwist ? "SENSOR BEBAN AKTIF" : "INTERKOM JALUR 02",
    256,
    58
  );

  ctx.fillStyle = isTwist ? "#450a0a" : "#271b08";
  ctx.fillRect(40, 88, 432, 126);
  ctx.strokeStyle = isTwist ? "#dc2626" : "#d97706";
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 88, 432, 126);

  ctx.fillStyle = isTwist ? "#fecaca" : "#fef3c7";
  ctx.font = isPunch ? "bold 24px sans-serif" : "bold 28px sans-serif";
  ctx.fillText(
    isPunch ? "PESANAN SELESAI:" : isTwist ? "ANTREAN #01:" : "ANTRIAN: 0 MOBIL",
    256,
    140
  );
  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 24px monospace";
  ctx.fillText(
    isPunch ? "SHIFT DINA" : isTwist ? "DI BELAKANGMU" : "ASPAL KOSONG",
    256,
    188
  );

  ctx.fillStyle = isTwist ? "rgba(69, 10, 10, 0.92)" : "rgba(28, 18, 6, 0.90)";
  ctx.fillRect(28, 236, 456, 52);
  ctx.fillStyle = isTwist ? "#fecaca" : "#fcd34d";
  ctx.font = "bold 20px monospace";
  ctx.fillText(
    isPunch ? "JEMPUT KASIR MALAM" : isTwist ? "BEL BERBUNYI SENDIRI" : "STATUS: MENUNGGU MOBIL",
    256,
    270
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getOrderReceipt56Texture(): THREE.CanvasTexture {
  const key = "order_receipt_ep56";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(5606);
  ctx.fillStyle = "#fffbeb";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 620; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(217, 119, 6, 0.05)" : "rgba(28, 25, 23, 0.05)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 24px monospace";
  ctx.fillText("STRUK INTERKOM JALUR 02", 256, 76);

  ctx.fillStyle = "#b45309";
  ctx.font = "bold 19px monospace";
  ctx.fillText("SHIFT MALAM • 24 JAM", 256, 114);

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 138);
  ctx.lineTo(468, 138);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 19px monospace";
  ctx.fillText("TANGGAL  : 14 DES 2022", 44, 198);
  ctx.fillText("WAKTU    : 02:40 WIB (HUJAN)", 44, 240);
  ctx.fillText("KENDARAAN: SEDAN HITAM (0 KG)", 44, 282);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(38, 336, 436, 160);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(38, 336, 436, 160);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("PESANAN KHUSUS:", 256, 382);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 23px sans-serif";
  ctx.fillText("JEMPUT KASIR SHIFT MALAM", 256, 428);
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 18px monospace";
  ctx.fillText("PRAMONO — WAFAT 2022", 256, 468);

  ctx.textAlign = "center";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Antarkan langsung ke kursi depan...", 256, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getThermalStrip56Texture(): THREE.CanvasTexture {
  const key = "thermal_strip_ep56";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 240);
  ctx.fillStyle = "#2b070c";
  ctx.fillRect(0, 0, 512, 240);

  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 220);

  ctx.textAlign = "center";
  ctx.fillStyle = "#fecaca";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("PESANAN SELESAI", 256, 94);

  ctx.fillStyle = "#f87171";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText("SHIFT DINA", 256, 152);

  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 19px monospace";
  ctx.fillText("JALUR 02 TUTUP 2022", 256, 200);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

// ============================================================
// EP57: BERANDA KLINIK LAMA MESIN ANTREAN #013 (P3_TEAL_FLUORESCENT)
// ============================================================

export function getClinicFloor57Texture(repeatX = 4, repeatY = 6): THREE.CanvasTexture {
  const key = `clinic_floor_ep57_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(5701);
  ctx.fillStyle = "#081413";
  ctx.fillRect(0, 0, 512, 512);

  // Tiled clinic veranda grid
  ctx.strokeStyle = "rgba(94, 234, 212, 0.14)";
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(153, 246, 228, 0.07)" : "rgba(4, 13, 12, 0.38)";
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }
  for (let i = 0; i < 12; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 28 + rand() * 50;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(45, 212, 191, 0.12)");
    g.addColorStop(1, "rgba(8, 20, 19, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getClinicSign57Texture(isTwist = false): THREE.CanvasTexture {
  const key = `clinic_sign_ep57_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = isTwist ? "#2b070c" : "#061b18";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fecaca" : "#ccfbf1";
  ctx.font = "bold 27px sans-serif";
  ctx.fillText(isTwist ? "PASIEN TERAKHIR: RAMA" : "KLINIK LAMA • POLI MALAM", 256, 74);

  ctx.fillStyle = isTwist ? "#fca5a5" : "#5eead4";
  ctx.font = "bold 19px monospace";
  ctx.fillText(isTwist ? "KLINIK TUTUP 2019" : "01:30 WIB • TUTUP 2019", 256, 122);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getQueueScreen57Texture(mode: boolean | "punch" = false): THREE.CanvasTexture {
  const isPunch = mode === "punch";
  const isTwist = mode === true || isPunch;
  const key = `queue_screen_ep57_${isPunch ? "punch" : isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = isTwist ? "#24070b" : "#061816";
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#2dd4bf";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 300);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fca5a5" : "#99f6e4";
  ctx.font = "bold 22px monospace";
  ctx.fillText(
    isPunch ? "POLI MALAM • TUTUP 2019" : isTwist ? "PANGGILAN PEMERIKSAAN" : "MESIN ANTREAN POLI",
    256,
    58
  );

  ctx.fillStyle = isTwist ? "#450a0a" : "#0d2926";
  ctx.fillRect(40, 88, 432, 126);
  ctx.strokeStyle = isTwist ? "#dc2626" : "#14b8a6";
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 88, 432, 126);

  ctx.fillStyle = isTwist ? "#fecaca" : "#ccfbf1";
  ctx.font = "bold 44px monospace";
  ctx.fillText("#013", 256, 152);
  ctx.fillStyle = isTwist ? "#f87171" : "#5eead4";
  ctx.font = "bold 22px monospace";
  ctx.fillText(
    isPunch ? "PASIEN: RAMA" : isTwist ? "SILAKAN MASUK SEKARANG" : "POLI TUTUP • NONAKTIF",
    256,
    194
  );

  ctx.fillStyle = isTwist ? "rgba(69, 10, 10, 0.92)" : "rgba(6, 28, 25, 0.90)";
  ctx.fillRect(28, 236, 456, 52);
  ctx.fillStyle = isTwist ? "#fecaca" : "#99f6e4";
  ctx.font = "bold 20px monospace";
  ctx.fillText(
    isPunch ? "RUANG PERIKSA SIAP" : isTwist ? "GILIRAN: RAMA (01:30)" : "PINTU DIGEMBOK 2019",
    256,
    270
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getQueueCard57Texture(): THREE.CanvasTexture {
  const key = "queue_card_ep57";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(5706);
  ctx.fillStyle = "#f0fdfa";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 620; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(15, 118, 110, 0.05)" : "rgba(15, 23, 42, 0.05)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 24px monospace";
  ctx.fillText("KARCIS ANTREAN POLI MALAM", 256, 76);

  ctx.fillStyle = "#0f766e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KLINIK LAMA • SEJAK 2019", 256, 114);

  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 138);
  ctx.lineTo(468, 138);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 19px monospace";
  ctx.fillText("NOMOR    : #013 (PRIORITAS)", 44, 198);
  ctx.fillText("JADWAL   : 01:30 WIB", 44, 240);
  ctx.fillText("DOKTER   : DR. WIDODO (WAFAT)", 44, 282);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(38, 336, 436, 160);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(38, 336, 436, 160);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("NAMA PASIEN:", 256, 382);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("RAMA", 256, 430);
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 18px monospace";
  ctx.fillText("STATUS: RUANG PERIKSA SIAP", 256, 470);

  ctx.textAlign = "center";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Kertas terasa hangat saat diambil...", 256, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getQueueTag57Texture(): THREE.CanvasTexture {
  const key = "queue_tag_ep57";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 240);
  ctx.fillStyle = "#2b070c";
  ctx.fillRect(0, 0, 512, 240);

  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 220);

  ctx.textAlign = "center";
  ctx.fillStyle = "#fecaca";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("PASIEN TERAKHIR", 256, 94);

  ctx.fillStyle = "#f87171";
  ctx.font = "bold 36px sans-serif";
  ctx.fillText("#013 • RAMA", 256, 154);

  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KLINIK TUTUP 2019", 256, 200);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getSepiaAlley58Texture(repeatX = 4, repeatY = 6): THREE.CanvasTexture {
  const key = `sepia_alley_ep58_${repeatX}_${repeatY}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(5801);
  ctx.fillStyle = "#1b130c";
  ctx.fillRect(0, 0, 512, 512);

  // Sepia cobblestone alley grid
  const rows = 8;
  const cols = 8;
  const cw = 512 / cols;
  const ch = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offsetX = r % 2 === 0 ? 0 : cw * 0.5;
    for (let c = -1; c <= cols; c++) {
      const shade = 34 + Math.floor(rand() * 20);
      ctx.fillStyle = `rgb(${shade + 12}, ${shade + 2}, ${shade - 10})`;
      ctx.fillRect(c * cw + offsetX + 3, r * ch + 3, cw - 6, ch - 6);
      ctx.strokeStyle = "rgba(12, 8, 5, 0.72)";
      ctx.lineWidth = 3;
      ctx.strokeRect(c * cw + offsetX + 3, r * ch + 3, cw - 6, ch - 6);
    }
  }
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(217, 160, 102, 0.06)" : "rgba(0, 0, 0, 0.14)";
    ctx.fillRect(rand() * 512, rand() * 512, 4, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRadioSign58Texture(isTwist = false): THREE.CanvasTexture {
  const key = `radio_sign_ep58_${isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(768, 224);
  ctx.fillStyle = isTwist ? "#2a080a" : "#1c120a";
  ctx.fillRect(0, 0, 768, 224);

  ctx.strokeStyle = isTwist ? "#dc2626" : "#d97706";
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 740, 196);

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#fecaca" : "#fef3c7";
  ctx.font = "bold 40px sans-serif";
  ctx.fillText(
    isTwist ? "PENDENGAR TERAKHIR: LARAS" : "PASAR LOAK • KOTA LAMA",
    384,
    102
  );

  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 28px monospace";
  ctx.fillText(
    isTwist ? "SIARAN LANGSUNG • 2017" : "00:55 WIB • KIOS TUTUP 2017",
    384,
    160
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRadioDial58Texture(mode: boolean | "punch" = false): THREE.CanvasTexture {
  const isPunch = mode === "punch";
  const isTwist = mode === true || isPunch;
  const key = `radio_dial_ep58_${isPunch ? "punch" : isTwist ? "twist" : "base"}`;
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = isTwist ? "#260608" : "#1c1006";
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = isTwist ? "#ef4444" : "#f59e0b";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 232);

  // Vintage AM frequency scale ticks
  ctx.strokeStyle = isTwist ? "rgba(252, 165, 165, 0.55)" : "rgba(253, 230, 138, 0.55)";
  ctx.lineWidth = 3;
  for (let x = 44; x <= 468; x += 26) {
    const tall = (x - 44) % 52 === 0;
    ctx.beginPath();
    ctx.moveTo(x, 38);
    ctx.lineTo(x, tall ? 66 : 54);
    ctx.stroke();
  }

  ctx.textAlign = "center";
  ctx.fillStyle = isTwist ? "#f87171" : "#fbbf24";
  ctx.font = "bold 20px monospace";
  ctx.fillText(
    isPunch ? "SIARAN 2017 • TERKUNCI" : isTwist ? "ON AIR • 103.7 AM" : "AM 550   850   1200   1600",
    256,
    98
  );

  ctx.fillStyle = isTwist ? "#450a0a" : "#2c190a";
  ctx.fillRect(36, 118, 440, 80);
  ctx.strokeStyle = isTwist ? "#dc2626" : "#d97706";
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 118, 440, 80);

  ctx.fillStyle = isTwist ? "#fecaca" : "#fef3c7";
  ctx.font = "bold 30px monospace";
  ctx.fillText(
    isPunch ? "PENDENGAR: LARAS" : isTwist ? "DI BELAKANGMU" : "DAYA: 0 BATERAI",
    256,
    169
  );

  ctx.fillStyle = isTwist ? "#fca5a5" : "#fde68a";
  ctx.font = "bold 18px monospace";
  ctx.fillText(
    isPunch ? "FREKUENSI AKTIF TANPA LISTRIK" : isTwist ? "SIARAN LANGSUNG • LARAS" : "RADIO TABUNG • NONAKTIF",
    256,
    228
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRadioNote58Texture(): THREE.CanvasTexture {
  const key = "radio_note_ep58";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 640);
  const rand = mulberry32(5806);
  ctx.fillStyle = "#f4ebd7";
  ctx.fillRect(0, 0, 512, 640);

  for (let i = 0; i < 640; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(120, 53, 15, 0.06)" : "rgba(28, 20, 14, 0.06)";
    ctx.fillRect(rand() * 512, rand() * 640, 4, 4);
  }

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 600);

  ctx.textAlign = "center";
  ctx.fillStyle = "#291c14";
  ctx.font = "bold 24px monospace";
  ctx.fillText("CATATAN JADWAL SIARAN", 256, 76);

  ctx.fillStyle = "#92400e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("RADIO TABUNG • KOTA LAMA", 256, 114);

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 138);
  ctx.lineTo(468, 138);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c140e";
  ctx.font = "bold 19px monospace";
  ctx.fillText("SUMBER DAYA : 0 BATERAI", 44, 198);
  ctx.fillText("FREKUENSI   : 103.7 AM", 44, 240);
  ctx.fillText("PENYIAR     : SLAMET (WAFAT)", 44, 282);

  ctx.fillStyle = "rgba(153, 27, 27, 0.14)";
  ctx.fillRect(38, 336, 436, 160);
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 3;
  ctx.strokeRect(38, 336, 436, 160);

  ctx.textAlign = "center";
  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 21px monospace";
  ctx.fillText("PENDENGAR TERAKHIR:", 256, 382);
  ctx.fillStyle = "#111827";
  ctx.font = "bold 32px sans-serif";
  ctx.fillText("LARAS", 256, 430);
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "bold 18px monospace";
  ctx.fillText("STATUS: SIARAN LANGSUNG 00:55", 256, 470);

  ctx.textAlign = "center";
  ctx.fillStyle = "#7f1d1d";
  ctx.font = "italic 18px sans-serif";
  ctx.fillText("Terselip di ruang baterai kosong...", 256, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}

export function getRadioTag58Texture(): THREE.CanvasTexture {
  const key = "radio_tag_ep58";
  const cached = outdoorTextureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 240);
  ctx.fillStyle = "#2b070c";
  ctx.fillRect(0, 0, 512, 240);

  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 220);

  ctx.textAlign = "center";
  ctx.fillStyle = "#fecaca";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("PENDENGAR TERAKHIR", 256, 94);

  ctx.fillStyle = "#f87171";
  ctx.font = "bold 36px sans-serif";
  ctx.fillText("103.7 AM • LARAS", 256, 154);

  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 19px monospace";
  ctx.fillText("KIOS TUTUP SEJAK 2017", 256, 200);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  outdoorTextureCache.set(key, tex);
  return tex;
}



