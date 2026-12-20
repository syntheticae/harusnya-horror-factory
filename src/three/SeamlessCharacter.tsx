import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { FlashlightProp } from "./HeroProps";
import {
  getApkPhoneTexture,
  getAtmCardTexture,
  getBankPhoneAlertTexture,
  getBanknoteTexture,
  getClayBumpTexture,
  getGoldCertiTexture,
  getGoldVerifyPhoneTexture,
  getPassbookTexture,
  getPhoneScreenTexture,
  getQrisPhoneTexture,
  getShmCertificateTexture,
} from "./proceduralTextures";

export type CharacterExpression = "calm" | "suspicious" | "tense" | "shocked" | "smirk";

export type ArmPose = {
  shoulderX?: number;
  shoulderY?: number;
  shoulderZ?: number;
  elbowX?: number;
  elbowZ?: number;
};

export type SeamlessCharacterProps = {
  role:
    | "bima"
    | "boss"
    | "raka"
    | "scammer"
    | "damar"
    | "broker"
    | "nadia"
    | "bagas"
    | "stranger"
    | "sari"
    | "tara"
    | "ratna"
    | "hendra"
    | "dealer"
    | "dimas"
    | "aldi"
    | "chef"
    | "fajar"
    | "maya"
    | "harun"
    | "galih"
    | "wulan"
    | "darmo"
    | "citra"
    | "yusuf"
    | "bayu"
    | "reza"
    | "intan"
    | "surya"
    | "tari"
    | "budi"
    | "karto"
    | "irfan"
    | "ningrum"
    | "manto"
    | "dina"
    | "eko"
    | "pramono"
    | "rama"
    | "sinta"
    | "widodo"
    | "laras"
    | "agus"
    | "slamet";
  frame: number;
  position?: [number, number, number];
  rotationY?: number;
  expression?: CharacterExpression;
  headYaw?: number;
  headPitch?: number;
  leftArm?: ArmPose;
  rightArm?: ArmPose;
  holdingNote?: "50k" | "100k" | null;
  holdingProp?:
    | "phone"
    | "folder"
    | "atmCard"
    | "goldCard"
    | "passbook"
    | "briefcase"
    | "flashlight"
    | "sealedEnvelope"
    | "kentonganBeater"
    | null;
  phoneVariant?:
    | "transfer50m"
    | "blocked72m"
    | "dueNow"
    | "inviteApk"
    | "hijackedOtp"
    | "drained64m"
    | "zeroBalance"
    | "mutasiDrain"
    | "fakeSite"
    | "loss42m"
    | "kakakCall";
  walkPhase?: number;
  sweatProgress?: number;
};

type ExpressionPreset = {
  browY: number;
  browLeftRotZ: number;
  browRightRotZ: number;
  squintTop: number;
  squintBottom: number;
  scleraScale: number;
  pupilScale: number;
  mouthMode: "line" | "frown" | "smirk" | "shocked";
};

const EXPRESSION_PRESETS: Record<CharacterExpression, ExpressionPreset> = {
  calm: {
    browY: 0.105,
    browLeftRotZ: 0.04,
    browRightRotZ: -0.04,
    squintTop: 0.12,
    squintBottom: 0.0,
    scleraScale: 0.72,
    pupilScale: 1.0,
    mouthMode: "line",
  },
  suspicious: {
    browY: 0.088,
    browLeftRotZ: -0.24,
    browRightRotZ: 0.24,
    squintTop: 0.48,
    squintBottom: 0.28,
    scleraScale: 0.96,
    pupilScale: 0.92,
    mouthMode: "frown",
  },
  tense: {
    browY: 0.112,
    browLeftRotZ: 0.22,
    browRightRotZ: -0.22,
    squintTop: 0.18,
    squintBottom: 0.12,
    scleraScale: 1.02,
    pupilScale: 0.9,
    mouthMode: "frown",
  },
  shocked: {
    browY: 0.132,
    browLeftRotZ: 0.26,
    browRightRotZ: -0.26,
    squintTop: 0.02,
    squintBottom: 0.0,
    scleraScale: 1.24,
    pupilScale: 0.78,
    mouthMode: "shocked",
  },
  smirk: {
    browY: 0.102,
    browLeftRotZ: 0.16,
    browRightRotZ: -0.2,
    squintTop: 0.34,
    squintBottom: 0.18,
    scleraScale: 0.92,
    pupilScale: 0.94,
    mouthMode: "smirk",
  },
};

export const SeamlessCharacter: React.FC<SeamlessCharacterProps> = ({
  role,
  frame,
  position = [0, 0, 0],
  rotationY = 0,
  expression = "calm",
  headYaw = 0,
  headPitch = 0,
  leftArm,
  rightArm,
  holdingNote = null,
  holdingProp = null,
  phoneVariant = "transfer50m",
  walkPhase = 0,
  sweatProgress = 0,
}) => {
  const isBoss = role === "boss";
  const isRaka = role === "raka";
  const isScammer = role === "scammer";
  const isDamar = role === "damar";
  const isBroker = role === "broker";
  const isNadia = role === "nadia";
  const isBagas = role === "bagas";
  const isStranger = role === "stranger";
  const isSari = role === "sari";
  const isTara = role === "tara";
  const isRatna = role === "ratna";
  const isHendra = role === "hendra";
  const isDealer = role === "dealer";
  const isDimas = role === "dimas";
  const isAldi = role === "aldi";
  const isChef = role === "chef";
  const isFajar = role === "fajar";
  const isMaya = role === "maya";
  const isHarun = role === "harun";
  const isGalih = role === "galih";
  const isWulan = role === "wulan";
  const isDarmo = role === "darmo";
  const isCitra = role === "citra";
  const isYusuf = role === "yusuf";
  const isBayu = role === "bayu";
  const isReza = role === "reza";
  const isIntan = role === "intan";
  const isSurya = role === "surya";
  const isTari = role === "tari";
  const isBudi = role === "budi";
  const isKarto = role === "karto";
  const isIrfan = role === "irfan";
  const isNingrum = role === "ningrum";
  const isManto = role === "manto";
  const isDina = role === "dina";
  const isEko = role === "eko";
  const isPramono = role === "pramono";
  const isRama = role === "rama";
  const isSinta = role === "sinta";
  const isWidodo = role === "widodo";
  const isLaras = role === "laras";
  const isAgus = role === "agus";
  const isSlamet = role === "slamet";
  const isFemale = isNadia || isSari || isTara || isRatna || isMaya || isWulan || isCitra || isIntan || isTari || isNingrum || isDina || isSinta || isLaras;
  const isLongSleeve =
    isBoss ||
    isScammer ||
    isDamar ||
    isBroker ||
    isNadia ||
    isBagas ||
    isStranger ||
    isSari ||
    isTara ||
    isRatna ||
    isHendra ||
    isDealer ||
    isDimas ||
    isAldi ||
    isChef ||
    isFajar ||
    isMaya ||
    isHarun ||
    isGalih ||
    isWulan ||
    isDarmo ||
    isCitra ||
    isYusuf ||
    isBayu ||
    isReza ||
    isIntan ||
    isSurya ||
    isTari ||
    isBudi ||
    isKarto ||
    isIrfan ||
    isNingrum ||
    isManto ||
    isDina ||
    isEko ||
    isPramono ||
    isRama ||
    isSinta ||
    isWidodo ||
    isLaras ||
    isAgus ||
    isSlamet;
  const clayBump = useMemo(() => getClayBumpTexture(), []);
  const note50kTex = useMemo(() => getBanknoteTexture("50k"), []);
  const note100kTex = useMemo(() => getBanknoteTexture("100k"), []);
  const phoneTex = useMemo(() => {
    if (
      phoneVariant === "inviteApk" ||
      phoneVariant === "hijackedOtp" ||
      phoneVariant === "drained64m"
    ) {
      return getApkPhoneTexture(phoneVariant);
    }
    if (phoneVariant === "zeroBalance" || phoneVariant === "mutasiDrain") {
      return getQrisPhoneTexture(phoneVariant);
    }
    if (phoneVariant === "fakeSite" || phoneVariant === "loss42m") {
      return getGoldVerifyPhoneTexture(phoneVariant);
    }
    if (phoneVariant === "kakakCall") {
      return getBankPhoneAlertTexture();
    }
    return getPhoneScreenTexture(phoneVariant);
  }, [phoneVariant]);
  const shmTex = useMemo(() => getShmCertificateTexture(false), []);
  const atmTex = useMemo(() => getAtmCardTexture(), []);
  const goldCardTex = useMemo(() => getGoldCertiTexture("sealedFront"), []);
  const passbookTex = useMemo(() => getPassbookTexture("old50k"), []);

  const geometries = useMemo(() => {
    const headGeo = new RoundedBoxGeometry(0.58, 0.53, 0.50, 6, 0.19);
    const femaleHeadGeo = new RoundedBoxGeometry(0.53, 0.51, 0.47, 6, 0.205);
    const hairCapGeo = new RoundedBoxGeometry(0.61, 0.28, 0.53, 5, 0.14);

    // Organic human-contoured torso (seamless shoulder slope -> chest -> waist -> hip pelvis)
    const torsoPoints = [
      new THREE.Vector2(0.0, 0.52),
      new THREE.Vector2(0.195, 0.53),
      new THREE.Vector2(0.222, 0.61),
      new THREE.Vector2(0.198, 0.78),
      new THREE.Vector2(0.232, 0.98),
      new THREE.Vector2(0.248, 1.11),
      new THREE.Vector2(0.175, 1.19),
      new THREE.Vector2(0.125, 1.225),
      new THREE.Vector2(0.0, 1.225),
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoPoints, 28);

    // Feminine silhouette: delicate sloped shoulders -> cinched waist -> flared midi A-line dress/coat
    const femaleTorsoPoints = [
      new THREE.Vector2(0.0, 0.28),
      new THREE.Vector2(0.288, 0.285),
      new THREE.Vector2(0.292, 0.31),
      new THREE.Vector2(0.246, 0.46),
      new THREE.Vector2(0.208, 0.62),
      new THREE.Vector2(0.138, 0.78),
      new THREE.Vector2(0.204, 0.96),
      new THREE.Vector2(0.184, 1.10),
      new THREE.Vector2(0.100, 1.20),
      new THREE.Vector2(0.0, 1.20),
    ];
    const femaleTorsoGeo = new THREE.LatheGeometry(femaleTorsoPoints, 28);

    // Tailored vest shell (slightly proud of torso for Boss)
    const vestPoints = [
      new THREE.Vector2(0.0, 0.64),
      new THREE.Vector2(0.214, 0.65),
      new THREE.Vector2(0.207, 0.78),
      new THREE.Vector2(0.241, 0.98),
      new THREE.Vector2(0.256, 1.105),
      new THREE.Vector2(0.184, 1.185),
      new THREE.Vector2(0.135, 1.215),
      new THREE.Vector2(0.0, 1.215),
    ];
    const vestGeo = new THREE.LatheGeometry(vestPoints, 28);

    // Smooth shoe mesh
    const shoeGeo = new RoundedBoxGeometry(0.145, 0.085, 0.24, 4, 0.035);

    return { headGeo, femaleHeadGeo, hairCapGeo, torsoGeo, femaleTorsoGeo, vestGeo, shoeGeo };
  }, []);

  const palette = useMemo(() => {
    if (isBoss) {
      return {
        skin: "#cfa07d",
        hair: "#16171c",
        shirt: "#2f4743",
        vest: "#15201f",
        tie: "#611c24",
        pants: "#171a20",
        shoes: "#111317",
      };
    }
    if (isScammer) {
      return {
        skin: "#caa082",
        hair: "#111317",
        shirt: "#161920",
        hood: "#1a1e26",
        pants: "#111419",
        shoes: "#0c0d11",
      };
    }
    if (isBroker) {
      return {
        skin: "#cf9e7a",
        hair: "#14161b",
        shirt: "#2c1b22",
        vest: "#1f1217",
        tie: "#8f1d2c",
        pants: "#14161c",
        shoes: "#0f1014",
      };
    }
    if (isDamar) {
      return {
        skin: "#d7a480",
        hair: "#1b1716",
        shirt: "#34423b",
        pants: "#1d2229",
        shoes: "#13161a",
      };
    }
    if (isNadia) {
      return {
        skin: "#e3b89a",
        hair: "#171212",
        shirt: "#88a298",
        trim: "#2f3e3b",
        pants: "#1f242b",
        shoes: "#16181e",
      };
    }
    if (isBagas) {
      return {
        skin: "#d7a580",
        hair: "#191615",
        shirt: "#2c3e3c",
        pants: "#181d24",
        shoes: "#121419",
      };
    }
    if (isStranger) {
      return {
        skin: "#d2a68a",
        hair: "#171618",
        shirt: "#1c2638",
        pants: "#141820",
        shoes: "#0e1015",
      };
    }
    if (isSari) {
      return {
        skin: "#e0b392",
        hair: "#1b1414",
        shirt: "#5e2736",
        pants: "#1a1d24",
        shoes: "#14151a",
      };
    }
    if (isTara) {
      return {
        skin: "#e2b695",
        hair: "#1a1414",
        shirt: "#cbd5e1",
        pants: "#182028",
        shoes: "#12151a",
      };
    }
    if (isRatna) {
      return {
        skin: "#e5bba0",
        hair: "#151214",
        shirt: "#e6dfd5",
        trim: "#6e1d2a",
        pants: "#231f24",
        shoes: "#18141a",
      };
    }
    if (isHendra) {
      return {
        skin: "#d5a37e",
        hair: "#181617",
        shirt: "#243447",
        pants: "#141820",
        shoes: "#0e1014",
      };
    }
    if (isDealer) {
      return {
        skin: "#cfa182",
        hair: "#141316",
        shirt: "#2a211d",
        pants: "#131418",
        shoes: "#0c0d11",
      };
    }
    if (isDimas) {
      return {
        skin: "#d7a682",
        hair: "#181515",
        shirt: "#2d3a3a",
        pants: "#151920",
        shoes: "#0e1014",
      };
    }
    if (isAldi) {
      return {
        skin: "#d4a27d",
        hair: "#141418",
        shirt: "#1b2538",
        tie: "#7f1d1d",
        pants: "#12151c",
        shoes: "#0c0e13",
      };
    }
    if (isChef) {
      return {
        skin: "#d7a681",
        hair: "#171515",
        shirt: "#d8dde3",
        apron: "#171c24",
        pants: "#13161b",
        shoes: "#0c0d11",
      };
    }
    if (isFajar) {
      return {
        skin: "#d7a580",
        hair: "#171515",
        shirt: "#163d34",
        trim: "#cbd5e1",
        pants: "#141920",
        shoes: "#0e1015",
      };
    }
    if (isMaya) {
      return {
        skin: "#e3b89a",
        hair: "#161214",
        shirt: "#3b4d6b",
        trim: "#1e293b",
        pants: "#1a1f29",
        shoes: "#12151c",
      };
    }
    if (isHarun) {
      return {
        skin: "#cbb29e",
        hair: "#475569",
        shirt: "#1f2433",
        pants: "#12151c",
        shoes: "#0c0e13",
      };
    }
    if (isGalih) {
      return {
        skin: "#d8a682",
        hair: "#191514",
        shirt: "#4a442d",
        trim: "#1f1d16",
        pants: "#1a1d24",
        shoes: "#111317",
      };
    }
    if (isWulan) {
      return {
        skin: "#e4ba9d",
        hair: "#171212",
        shirt: "#7c2d3e",
        trim: "#29151c",
        pants: "#1e171a",
        shoes: "#141012",
      };
    }
    if (isDarmo) {
      return {
        skin: "#cab39d",
        hair: "#52525b",
        shirt: "#2b2720",
        pants: "#141312",
        shoes: "#0c0b0a",
      };
    }
    if (isCitra) {
      return {
        skin: "#e2b696",
        hair: "#151214",
        shirt: "#cbd5e1",
        trim: "#0f766e",
        pants: "#182028",
        shoes: "#12151c",
      };
    }
    if (isYusuf) {
      return {
        skin: "#d6a47e",
        hair: "#161515",
        shirt: "#1e3a5f",
        trim: "#94a3b8",
        pants: "#111827",
        shoes: "#0c0e13",
      };
    }
    if (isBayu) {
      return {
        skin: "#c8b4a4",
        hair: "#334155",
        shirt: "#2c323b",
        tie: "#111827",
        pants: "#141820",
        shoes: "#0c0d11",
      };
    }
    if (isReza) {
      return {
        skin: "#d8a47c",
        hair: "#1b1614",
        shirt: "#5c3d2e",
        trim: "#d97706",
        pants: "#1c1917",
        shoes: "#11100e",
      };
    }
    if (isIntan) {
      return {
        skin: "#e3b796",
        hair: "#161110",
        shirt: "#9a4d2c",
        trim: "#2c1810",
        pants: "#1b1412",
        shoes: "#120e0c",
      };
    }
    if (isSurya) {
      return {
        skin: "#cab19b",
        hair: "#52525b",
        shirt: "#362f2a",
        pants: "#151311",
        shoes: "#0c0b0a",
      };
    }
    if (isTari) {
      return {
        skin: "#e1b596",
        hair: "#16111c",
        shirt: "#5b4269",
        trim: "#fb923c",
        pants: "#191524",
        shoes: "#110e18",
      };
    }
    if (isBudi) {
      return {
        skin: "#d6a47e",
        hair: "#18181b",
        shirt: "#284240",
        trim: "#cbd5e1",
        pants: "#14181f",
        shoes: "#0e1116",
      };
    }
    if (isKarto) {
      return {
        skin: "#c8b1a0",
        hair: "#475569",
        shirt: "#272336",
        pants: "#121119",
        shoes: "#0b0a0f",
      };
    }
    if (isIrfan) {
      return {
        skin: "#d7a580",
        hair: "#17181c",
        shirt: "#1e293b",
        trim: "#e2e8f0",
        pants: "#141820",
        shoes: "#0c0f14",
      };
    }
    if (isNingrum) {
      return {
        skin: "#e2b898",
        hair: "#141219",
        shirt: "#1f5a55",
        trim: "#113836",
        pants: "#122120",
        shoes: "#0c1413",
      };
    }
    if (isManto) {
      return {
        skin: "#cab4a2",
        hair: "#475569",
        shirt: "#1f2024",
        pants: "#111215",
        shoes: "#09090b",
      };
    }
    if (isDina) {
      return {
        skin: "#e3b999",
        hair: "#161113",
        shirt: "#6b2630",
        trim: "#4c1d24",
        pants: "#1f1215",
        shoes: "#110a0c",
      };
    }
    if (isEko) {
      return {
        skin: "#d4a27b",
        hair: "#1c1917",
        shirt: "#3f3a36",
        trim: "#d97706",
        pants: "#18181b",
        shoes: "#0c0c0e",
      };
    }
    if (isPramono) {
      return {
        skin: "#c6b2a2",
        hair: "#52525b",
        shirt: "#18181b",
        pants: "#0f0f12",
        shoes: "#09090b",
      };
    }
    if (isRama) {
      return {
        skin: "#d6a37e",
        hair: "#17181c",
        shirt: "#1e3a4c",
        trim: "#cbd5e1",
        pants: "#141820",
        shoes: "#0c0f14",
      };
    }
    if (isSinta) {
      return {
        skin: "#e2b696",
        hair: "#15131c",
        shirt: "#2b3d54",
        trim: "#1b293b",
        pants: "#141c29",
        shoes: "#0c1018",
      };
    }
    if (isWidodo) {
      return {
        skin: "#c9b4a2",
        hair: "#52525b",
        shirt: "#cbd5e1",
        pants: "#181b20",
        shoes: "#0d0f12",
      };
    }
    if (isLaras) {
      return {
        skin: "#e2b696",
        hair: "#161110",
        shirt: "#7c3a21",
        trim: "#4a2011",
        pants: "#1c1411",
        shoes: "#120c0a",
      };
    }
    if (isAgus) {
      return {
        skin: "#d5a37d",
        hair: "#1a1614",
        shirt: "#3f3a2c",
        trim: "#d97706",
        pants: "#181715",
        shoes: "#0e0d0b",
      };
    }
    if (isSlamet) {
      return {
        skin: "#c7b19e",
        hair: "#52525b",
        shirt: "#241c16",
        pants: "#120e0c",
        shoes: "#0a0807",
      };
    }
    if (isRaka) {
      return {
        skin: "#d8a682",
        hair: "#1a1615",
        shirt: "#1d3557",
        trim: "#c93138",
        pants: "#1a202c",
        shoes: "#121418",
      };
    }
    return {
      skin: "#d8a682",
      hair: "#1c1817",
      shirt: "#294146",
      apron: "#1f2328",
      pants: "#1d2229",
      shoes: "#14161a",
    };
  }, [
    isAgus,
    isAldi,
    isBagas,
    isBayu,
    isBoss,
    isBroker,
    isBudi,
    isChef,
    isCitra,
    isDamar,
    isDarmo,
    isDealer,
    isDimas,
    isDina,
    isEko,
    isFajar,
    isGalih,
    isHarun,
    isHendra,
    isIntan,
    isIrfan,
    isKarto,
    isLaras,
    isManto,
    isMaya,
    isNadia,
    isNingrum,
    isPramono,
    isRaka,
    isRama,
    isRatna,
    isReza,
    isSari,
    isScammer,
    isSinta,
    isSlamet,
    isStranger,
    isSurya,
    isTara,
    isTari,
    isWidodo,
    isWulan,
    isYusuf,
  ]);

  const materials = useMemo(() => {
    const skin = new THREE.MeshStandardMaterial({
      color: palette.skin,
      roughness: 0.78,
      metalness: 0.02,
      bumpMap: clayBump,
      bumpScale: 0.005,
    });
    const hair = new THREE.MeshStandardMaterial({
      color: palette.hair,
      roughness: 0.85,
      metalness: 0.04,
      bumpMap: clayBump,
      bumpScale: 0.007,
    });
    const shirt = new THREE.MeshStandardMaterial({
      color: palette.shirt,
      roughness: 0.82,
      metalness: 0.03,
      bumpMap: clayBump,
      bumpScale: 0.008,
    });
    const pants = new THREE.MeshStandardMaterial({
      color: palette.pants,
      roughness: 0.86,
      metalness: 0.02,
      bumpMap: clayBump,
      bumpScale: 0.007,
    });
    const shoes = new THREE.MeshStandardMaterial({
      color: palette.shoes,
      roughness: 0.55,
      metalness: 0.08,
    });
    const eyeBead = new THREE.MeshPhysicalMaterial({
      color: "#090a0d",
      roughness: 0.04,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const white = new THREE.MeshStandardMaterial({
      color: "#f2efe9",
      roughness: 0.35,
    });
    const brow = new THREE.MeshStandardMaterial({
      color: "#151313",
      roughness: 0.8,
    });
    const mouthDark = new THREE.MeshStandardMaterial({
      color: "#1b1214",
      roughness: 0.75,
    });
    const lip = new THREE.MeshStandardMaterial({
      color: "#a94b57",
      roughness: 0.55,
    });
    const blush = new THREE.MeshStandardMaterial({
      color: "#db8986",
      transparent: true,
      opacity: 0.24,
      roughness: 0.9,
    });
    return { skin, hair, shirt, pants, shoes, eyeBead, white, brow, mouthDark, lip, blush };
  }, [palette, clayBump]);

  // Deterministic breathing & subtle blink cycle (no useFrame)
  const breath = Math.sin(frame * 0.075);
  const breathScaleY = 1.0 + breath * 0.012;
  const breathY = breath * 0.006;

  // Deterministic 5-frame natural blink every 94 frames
  const blinkMod = (frame + (isBoss ? 37 : 11)) % 94;
  const blinkFactor =
    blinkMod < 2 ? blinkMod * 0.5 : blinkMod < 5 ? (4 - blinkMod) * 0.33 : 0;

  const preset = EXPRESSION_PRESETS[expression];
  const effectiveSquintTop = Math.min(1.0, preset.squintTop + blinkFactor * (1.0 - preset.squintTop));
  const upperLidRotX = -1.05 + effectiveSquintTop * 1.9;
  const lowerLidRotX = 1.15 - preset.squintBottom * 1.15;

  const leftLegSwing = Math.sin(walkPhase) * 0.36;
  const rightLegSwing = -Math.sin(walkPhase) * 0.36;
  const walkBobY = Math.abs(Math.sin(walkPhase)) * 0.025;

  const lShoulderX = leftArm?.shoulderX ?? 0.12 + Math.sin(walkPhase) * 0.22;
  const lShoulderY = leftArm?.shoulderY ?? 0.0;
  const lShoulderZ = leftArm?.shoulderZ ?? 0.14;
  const lElbowX = leftArm?.elbowX ?? -0.25;
  const lElbowZ = leftArm?.elbowZ ?? -0.05;

  const rShoulderX = rightArm?.shoulderX ?? 0.12 - Math.sin(walkPhase) * 0.22;
  const rShoulderY = rightArm?.shoulderY ?? 0.0;
  const rShoulderZ = rightArm?.shoulderZ ?? -0.14;
  const rElbowX = rightArm?.elbowX ?? -0.25;
  const rElbowZ = rightArm?.elbowZ ?? 0.05;

  const renderHeldArtifact = (
    sign: number,
    withNote: "50k" | "100k" | null,
    withProp:
      | "phone"
      | "folder"
      | "atmCard"
      | "goldCard"
      | "passbook"
      | "briefcase"
      | "flashlight"
      | "sealedEnvelope"
      | "kentonganBeater"
      | null
  ) => (
    <>
      {withNote && (
        <mesh position={[-sign * 0.03, -0.04, 0.075]} rotation={[0.35, -sign * 0.25, 0.18]} castShadow>
          <boxGeometry args={[0.17, 0.085, 0.004]} />
          <meshStandardMaterial
            map={withNote === "50k" ? note50kTex : note100kTex}
            roughness={0.68}
          />
        </mesh>
      )}
      {withProp === "phone" && (
        <group position={[-sign * 0.025, -0.02, 0.088]} rotation={[0.92, sign * 0.14, -sign * 0.18]}>
          <mesh castShadow>
            <boxGeometry args={[0.092, 0.172, 0.014]} />
            <meshStandardMaterial color="#11141a" roughness={0.35} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.008]}>
            <planeGeometry args={[0.082, 0.156]} />
            <meshStandardMaterial
              map={phoneTex}
              emissive="#ffffff"
              emissiveMap={phoneTex}
              emissiveIntensity={0.85}
              roughness={0.78}
            />
          </mesh>
        </group>
      )}
      {withProp === "folder" && (
        <group position={[-sign * 0.04, -0.04, 0.09]} rotation={[0.42, -sign * 0.2, 0.14]}>
          <mesh castShadow>
            <boxGeometry args={[0.20, 0.25, 0.014]} />
            <meshStandardMaterial color="#153d2e" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.008]}>
            <planeGeometry args={[0.175, 0.115]} />
            <meshStandardMaterial map={shmTex} roughness={0.55} />
          </mesh>
        </group>
      )}
      {withProp === "atmCard" && (
        <mesh position={[-sign * 0.03, -0.035, 0.078]} rotation={[0.38, -sign * 0.18, 0.12]} castShadow>
          <boxGeometry args={[0.132, 0.084, 0.005]} />
          <meshStandardMaterial map={atmTex} roughness={0.48} metalness={0.25} />
        </mesh>
      )}
      {withProp === "goldCard" && (
        <group position={[-sign * 0.03, -0.03, 0.085]} rotation={[0.46, -sign * 0.22, 0.10]}>
          <mesh castShadow>
            <boxGeometry args={[0.11, 0.16, 0.014]} />
            <meshStandardMaterial map={goldCardTex} roughness={0.45} metalness={0.35} />
          </mesh>
        </group>
      )}
      {withProp === "passbook" && (
        <group position={[-sign * 0.03, -0.025, 0.086]} rotation={[0.82, sign * 0.12, -sign * 0.14]}>
          <mesh castShadow>
            <boxGeometry args={[0.115, 0.155, 0.014]} />
            <meshStandardMaterial map={passbookTex} roughness={0.72} />
          </mesh>
        </group>
      )}
      {withProp === "briefcase" && (
        <group position={[0, -0.11, 0.03]}>
          {/* Handle */}
          <mesh position={[0, 0.098, 0]}>
            <boxGeometry args={[0.085, 0.022, 0.018]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.85} />
          </mesh>
          {/* Obsidian Leather Briefcase Body */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.26, 0.19, 0.07]} />
            <meshStandardMaterial color="#111318" roughness={0.55} metalness={0.25} />
          </mesh>
          {/* Dual Steel Latches */}
          {[-0.075, 0.075].map((lx, li) => (
            <mesh key={`latch_${li}`} position={[lx, 0.055, 0.037]}>
              <boxGeometry args={[0.022, 0.024, 0.008]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.88} />
            </mesh>
          ))}
        </group>
      )}
      {withProp === "flashlight" && (
        <FlashlightProp
          position={[-sign * 0.015, -0.015, 0.032]}
          rotation={[1.38, 0, 0]}
          beamOpacity={0.14}
          beamLength={1.85}
        />
      )}
      {withProp === "sealedEnvelope" && (
        <group position={[-sign * 0.03, -0.025, 0.088]} rotation={[0.82, sign * 0.12, -sign * 0.12]}>
          <mesh castShadow>
            <boxGeometry args={[0.145, 0.105, 0.014]} />
            <meshStandardMaterial color="#dfd2b5" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.024, 0.008]} castShadow>
            <boxGeometry args={[0.136, 0.052, 0.005]} />
            <meshStandardMaterial color="#cbb892" roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.006, 0.012]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.02, 0.007, 16]} />
            <meshStandardMaterial color="#991b1b" roughness={0.38} />
          </mesh>
        </group>
      )}
      {withProp === "kentonganBeater" && (
        <group position={[-sign * 0.012, -0.02, 0.045]} rotation={[1.32, 0, -sign * 0.15]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.016, 0.014, 0.24, 12]} />
            <meshStandardMaterial color="#5c3a21" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.125]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.028, 0.024, 0.075, 14]} />
            <meshStandardMaterial color="#78350f" roughness={0.7} />
          </mesh>
        </group>
      )}
    </>
  );

  const renderArm = (
    side: "left" | "right",
    sx: number,
    sy: number,
    sz: number,
    ex: number,
    ez: number,
    withNote: "50k" | "100k" | null,
    withProp:
      | "phone"
      | "folder"
      | "atmCard"
      | "goldCard"
      | "passbook"
      | "briefcase"
      | "flashlight"
      | "sealedEnvelope"
      | "kentonganBeater"
      | null
  ) => {
    const sign = side === "left" ? 1 : -1;
    const cuffColor =
      isBoss || isBroker
        ? "#dce3ea"
        : isDamar
          ? "#26312b"
          : isNadia
            ? "#6c8278"
            : isBagas
              ? "#22312f"
              : isStranger
                ? "#141c29"
                : isSari
                  ? "#4c1e2b"
                  : isTara
                    ? "#cbd5e1"
                    : isHendra
                      ? "#1b2938"
                      : isDealer
                        ? "#1e1815"
                        : isDimas
                          ? "#cbd5e1"
                          : isAldi
                            ? "#dce3ea"
                          : isRatna
                            ? "#e6dfd5"
                            : isChef
                              ? "#1e293b"
                              : isFajar
                                ? "#0f2b24"
                                : isMaya
                                  ? "#2d3b52"
                                  : isHarun
                                    ? "#141824"
                                    : isGalih
                                      ? "#2e2a1b"
                                      : isWulan
                                        ? "#561d29"
                                        : isDarmo
                                          ? "#1c1914"
                                          : isCitra
                                            ? "#94a3b8"
                                            : isYusuf
                                              ? "#152842"
                                              : isBayu
                                                ? "#1f2329"
                                                : isReza
                                                  ? "#3f281e"
                                                  : isIntan
                                                    ? "#6b341c"
                                                    : isSurya
                                                      ? "#241f1c"
                                                      : isTari
                                                        ? "#3f2d4a"
                                                        : isBudi
                                                          ? "#1b2e2c"
                                                          : isKarto
                                                            ? "#1a1726"
                                                            : isIrfan
                                                              ? "#0f172a"
                                                              : isNingrum
                                                                ? "#113836"
                                                                : isManto
                                                                  ? "#141519"
                                                                  : isDina
                                                                    ? "#4c1d24"
                                                                    : isEko
                                                                      ? "#292524"
                                                                      : isPramono
                                                                        ? "#0f0f12"
                                                                        : isRama
                                                                          ? "#132633"
                                                                          : isSinta
                                                                            ? "#1b293b"
                                                                            : isWidodo
                                                                              ? "#94a3b8"
                                                                              : isLaras
                                                                                ? "#4a2011"
                                                                                : isAgus
                                                                                  ? "#29251b"
                                                                                  : isSlamet
                                                                                    ? "#16110d"
                                                                                    : "#11141a";
    const armScale = isFemale ? 0.80 : 1.0;
    const armOffsetX = isFemale ? sign * 0.178 : sign * 0.218;
    const armOffsetY = (isFemale ? 1.045 : 1.055) + breathY;
    return (
      <group position={[armOffsetX, armOffsetY, 0]} rotation={[sx, sy, sz]} scale={[armScale, 1, armScale]}>
        {/* Seamless shoulder dome tucked inside torso slope */}
        <mesh material={materials.shirt} castShadow receiveShadow scale={[1.0, 0.96, 0.9]}>
          <sphereGeometry args={[0.086, 20, 16]} />
        </mesh>

        {isLongSleeve ? (
          <>
            {/* Tailored / sweater long sleeve */}
            <mesh position={[0, -0.13, 0]} material={materials.shirt} castShadow receiveShadow>
              <cylinderGeometry args={[0.090, 0.072, 0.26, 20]} />
            </mesh>
            {/* Forearm pivot with exact-radius elbow blend sphere (zero toy seam) */}
            <group position={[0, -0.26, 0]} rotation={[ex, 0, ez]}>
              <mesh material={materials.shirt} castShadow receiveShadow>
                <sphereGeometry args={[0.0715, 18, 14]} />
              </mesh>
              <mesh position={[0, -0.12, 0]} material={materials.shirt} castShadow receiveShadow>
                <cylinderGeometry args={[0.071, 0.056, 0.24, 20]} />
              </mesh>
              <mesh position={[0, -0.242, 0]} castShadow>
                <cylinderGeometry args={[0.058, 0.058, 0.028, 18]} />
                <meshStandardMaterial color={cuffColor} roughness={0.65} />
              </mesh>
              {/* Seamless wrist & sculpted hand */}
              <group position={[0, -0.265, 0]}>
                <mesh material={materials.skin} castShadow scale={[0.88, 1.15, 0.65]}>
                  <sphereGeometry args={[0.052, 16, 14]} />
                </mesh>
                <mesh
                  position={[-sign * 0.042, -0.012, 0.022]}
                  rotation={[0.2, 0, -sign * 0.55]}
                  material={materials.skin}
                  castShadow
                >
                  <capsuleGeometry args={[0.017, 0.028, 6, 10]} />
                </mesh>
                {renderHeldArtifact(sign, withNote, withProp)}
              </group>
            </group>
          </>
        ) : (
          <>
            {/* Bima / Raka: short sleeve transitioning seamlessly into skin forearm */}
            <mesh position={[0, -0.09, 0]} material={materials.shirt} castShadow receiveShadow>
              <cylinderGeometry args={[0.088, 0.078, 0.19, 20]} />
            </mesh>
            <mesh position={[0, -0.178, 0]} material={materials.shirt} castShadow>
              <cylinderGeometry args={[0.080, 0.080, 0.014, 20]} />
            </mesh>
            <mesh position={[0, -0.20, 0]} material={materials.skin} castShadow receiveShadow>
              <cylinderGeometry args={[0.073, 0.071, 0.13, 18]} />
            </mesh>
            <group position={[0, -0.26, 0]} rotation={[ex, 0, ez]}>
              <mesh material={materials.skin} castShadow receiveShadow>
                <sphereGeometry args={[0.0705, 18, 14]} />
              </mesh>
              <mesh position={[0, -0.125, 0]} material={materials.skin} castShadow receiveShadow>
                <cylinderGeometry args={[0.070, 0.053, 0.25, 20]} />
              </mesh>
              <group position={[0, -0.262, 0]}>
                <mesh material={materials.skin} castShadow scale={[0.88, 1.15, 0.66]}>
                  <sphereGeometry args={[0.052, 16, 14]} />
                </mesh>
                <mesh
                  position={[-sign * 0.042, -0.012, 0.024]}
                  rotation={[0.2, 0, -sign * 0.55]}
                  material={materials.skin}
                  castShadow
                >
                  <capsuleGeometry args={[0.017, 0.028, 6, 10]} />
                </mesh>
                {renderHeldArtifact(sign, withNote, withProp)}
              </group>
            </group>
          </>
        )}
      </group>
    );
  };

  return (
    <group position={[position[0], position[1] + walkBobY, position[2]]} rotation={[0, rotationY, 0]}>
      {/* SEAMLESS LEGS & SHOES */}
      {([-1, 1] as const).map((side) => {
        const swing = side === -1 ? rightLegSwing : leftLegSwing;
        const legX = isFemale ? side * 0.095 : side * 0.112;
        const legTopR = isFemale ? 0.072 : 0.102;
        const legBotR = isFemale ? 0.056 : 0.074;
        return (
          <group key={side} position={[legX, 0.58, 0]} rotation={[swing, 0, 0]}>
            {/* Hip socket blend embedded smoothly inside pelvis */}
            <mesh material={materials.pants} castShadow receiveShadow>
              <sphereGeometry args={[legTopR, 18, 14]} />
            </mesh>
            <mesh position={[0, -0.26, 0]} material={materials.pants} castShadow receiveShadow>
              <cylinderGeometry args={[legTopR, legBotR, 0.52, 20]} />
            </mesh>
            <mesh
              position={[0, -0.535, 0.036]}
              scale={isFemale ? [0.82, 0.85, 0.92] : [1, 1, 1]}
              geometry={geometries.shoeGeo}
              material={materials.shoes}
              castShadow
              receiveShadow
            />
          </group>
        );
      })}

      {/* CONTOURED SEAMLESS TORSO */}
      <group scale={isFemale ? [1.0, breathScaleY, 0.78] : [1.12, breathScaleY, 0.76]}>
        <mesh
          geometry={isFemale ? geometries.femaleTorsoGeo : geometries.torsoGeo}
          material={materials.shirt}
          castShadow
          receiveShadow
        />

        {/* Feminine Cinched Waist Sash, Hem Border & Delicate Pendant (Ratna / Nadia / Maya / Wulan / Citra / Intan / Tari / Ningrum / Dina / Sinta / Laras) */}
        {(isRatna || isNadia || isMaya || isWulan || isCitra || isIntan || isTari || isNingrum || isDina || isSinta || isLaras) && (
          <>
            <mesh position={[0, 0.78, 0]} castShadow>
              <cylinderGeometry args={[0.146, 0.152, 0.045, 26]} />
              <meshStandardMaterial color={isRatna ? "#6e1d2a" : isMaya ? "#1e293b" : isWulan ? "#29151c" : isCitra ? "#0f766e" : isIntan ? "#2c1810" : isTari ? "#2e1f38" : isNingrum ? "#113836" : isDina ? "#4c1d24" : isSinta ? "#1b293b" : isLaras ? "#4a2011" : "#2f3e3b"} roughness={0.68} />
            </mesh>
            <mesh position={[0, 0.296, 0]}>
              <cylinderGeometry args={[0.287, 0.293, 0.032, 28]} />
              <meshStandardMaterial color={isRatna ? "#6e1d2a" : isMaya ? "#1e293b" : isWulan ? "#29151c" : isCitra ? "#0f766e" : isIntan ? "#2c1810" : isTari ? "#2e1f38" : isNingrum ? "#113836" : isDina ? "#4c1d24" : isSinta ? "#1b293b" : isLaras ? "#4a2011" : "#2f3e3b"} roughness={0.74} />
            </mesh>
            <mesh position={[0, 1.115, 0.168]}>
              <sphereGeometry args={[0.015, 12, 10]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.35} />
            </mesh>
          </>
        )}

        {/* Boss / Broker Tailored Vest + Crimson Tie / Lapels */}
        {(isBoss || isBroker) && (
          <>
            <mesh geometry={geometries.vestGeo} castShadow receiveShadow>
              <meshStandardMaterial
                color={palette.vest}
                roughness={0.78}
                bumpMap={clayBump}
                bumpScale={0.006}
              />
            </mesh>
            {([-1, 1] as const).map((side) => (
              <mesh
                key={`lapel_${side}`}
                position={[side * 0.048, 1.11, 0.250]}
                rotation={[0.14, side * 0.18, side * 0.28]}
                castShadow
              >
                <boxGeometry args={[0.044, 0.16, 0.012]} />
                <meshStandardMaterial color={isBroker ? "#3d242e" : "#1f2d2b"} roughness={0.68} />
              </mesh>
            ))}
            <mesh position={[0, 1.142, 0.264]}>
              <sphereGeometry args={[0.022, 12, 10]} />
              <meshStandardMaterial color={palette.tie} roughness={0.5} />
            </mesh>
            <mesh position={[0, 1.022, 0.258]} rotation={[0.14, 0, 0]} castShadow>
              <boxGeometry args={[0.036, 0.22, 0.012]} />
              <meshStandardMaterial color={palette.tie} roughness={0.52} />
            </mesh>
            {isBroker && (
              <mesh position={[0.068, 1.11, 0.258]}>
                <sphereGeometry args={[0.012, 10, 8]} />
                <meshStandardMaterial color="#eab308" roughness={0.25} metalness={0.88} />
              </mesh>
            )}
          </>
        )}

        {/* Damar Overshirt Center Placket */}
        {isDamar && (
          <mesh position={[0, 0.97, 0.245]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.026, 0.42, 0.010]} />
            <meshStandardMaterial color="#222c27" roughness={0.82} />
          </mesh>
        )}

        {/* Nadia Knit Sweater Hem Ribbing */}
        {isNadia && (
          <mesh position={[0, 0.61, 0]} castShadow>
            <cylinderGeometry args={[0.218, 0.224, 0.075, 24]} />
            <meshStandardMaterial color="#495b53" roughness={0.88} />
          </mesh>
        )}

        {/* Bima Work Apron */}
        {role === "bima" && (
          <>
            <mesh position={[0, 0.78, 0.075]} castShadow receiveShadow>
              <cylinderGeometry args={[0.205, 0.228, 0.50, 24, 1, false, -Math.PI * 0.42, Math.PI * 0.84]} />
              <meshStandardMaterial
                color={palette.apron}
                roughness={0.88}
                bumpMap={clayBump}
                bumpScale={0.01}
              />
            </mesh>
            {/* Apron chest pocket */}
            <mesh position={[0.06, 0.90, 0.275]} rotation={[-0.08, 0.12, 0]} castShadow>
              <boxGeometry args={[0.11, 0.10, 0.018]} />
              <meshStandardMaterial color="#181b1f" roughness={0.9} />
            </mesh>
          </>
        )}

        {/* Raka Minimarket Uniform Stripe & Name Badge */}
        {isRaka && (
          <>
            <mesh position={[0, 0.98, 0.015]} castShadow>
              <cylinderGeometry args={[0.236, 0.232, 0.055, 24, 1, false, -Math.PI * 0.45, Math.PI * 0.90]} />
              <meshStandardMaterial color={palette.trim} roughness={0.7} />
            </mesh>
            <mesh position={[-0.09, 1.07, 0.246]} rotation={[0.12, -0.22, 0]}>
              <boxGeometry args={[0.085, 0.036, 0.012]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
            </mesh>
          </>
        )}

        {/* Scammer Hoodie Pocket & Center Zipper */}
        {isScammer && (
          <>
            <mesh position={[0, 1.02, 0.248]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.016, 0.34, 0.010]} />
              <meshStandardMaterial color="#2c333d" roughness={0.45} metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.72, 0.10]} castShadow>
              <cylinderGeometry args={[0.202, 0.224, 0.18, 22, 1, false, -Math.PI * 0.32, Math.PI * 0.64]} />
              <meshStandardMaterial color="#12151b" roughness={0.85} />
            </mesh>
          </>
        )}

        {/* Stranger Fake Helper Lanyard Strap & Flush Chest Badge */}
        {isStranger && (
          <>
            <mesh position={[0, 1.18, 0.04]} rotation={[Math.PI / 2 + 0.26, 0, 0]} scale={[0.92, 1.02, 1]}>
              <torusGeometry args={[0.132, 0.008, 8, 24]} />
              <meshStandardMaterial color="#2563eb" roughness={0.65} />
            </mesh>
            <mesh position={[0.06, 0.96, 0.242]} rotation={[-0.08, 0.12, 0]} castShadow>
              <boxGeometry args={[0.062, 0.088, 0.012]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
            </mesh>
            <mesh position={[0.06, 0.975, 0.249]} rotation={[-0.08, 0.12, 0]}>
              <planeGeometry args={[0.046, 0.022]} />
              <meshStandardMaterial color="#1d4ed8" roughness={0.5} />
            </mesh>
          </>
        )}
        {/* Tara Medical Coat Inner Collar, Button Placket & Flush Chest Badge */}
        {isTara && (
          <>
            <mesh position={[0, 1.00, 0.244]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.022, 0.40, 0.010]} />
              <meshStandardMaterial color="#0f766e" roughness={0.72} />
            </mesh>
            <mesh position={[0.082, 0.99, 0.244]} rotation={[-0.06, 0.16, 0]} castShadow>
              <boxGeometry args={[0.064, 0.086, 0.010]} />
              <meshStandardMaterial color="#0f766e" roughness={0.5} />
            </mesh>
            <mesh position={[0.082, 0.99, 0.250]} rotation={[-0.06, 0.16, 0]}>
              <planeGeometry args={[0.052, 0.042]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
            </mesh>
          </>
        )}

        {/* Dealer Dark Inner Tee Placket */}
        {isDealer && (
          <mesh position={[0, 1.03, 0.246]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.048, 0.34, 0.010]} />
            <meshStandardMaterial color="#16181e" roughness={0.85} />
          </mesh>
        )}

        {/* Aldi Tailored Blazer Tie & Gold Lapel Pin */}
        {isAldi && (
          <>
            {([-1, 1] as const).map((side) => (
              <mesh
                key={`alapel_${side}`}
                position={[side * 0.048, 1.11, 0.248]}
                rotation={[0.14, side * 0.18, side * 0.28]}
                castShadow
              >
                <boxGeometry args={[0.042, 0.15, 0.010]} />
                <meshStandardMaterial color="#25344f" roughness={0.68} />
              </mesh>
            ))}
            <mesh position={[0, 1.14, 0.262]}>
              <sphereGeometry args={[0.022, 12, 10]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.5} />
            </mesh>
            <mesh position={[0, 1.02, 0.256]} rotation={[0.14, 0, 0]} castShadow>
              <boxGeometry args={[0.036, 0.22, 0.012]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.52} />
            </mesh>
            <mesh position={[0.068, 1.11, 0.256]}>
              <sphereGeometry args={[0.012, 10, 8]} />
              <meshStandardMaterial color="#eab308" roughness={0.25} metalness={0.88} />
            </mesh>
          </>
        )}

        {/* Chef Double-Breasted Jacket Button Strips & Dark Waist Apron */}
        {isChef && (
          <>
            {[-0.046, 0.046].map((bx, bIdx) => (
              <group key={`cbtn_${bIdx}`}>
                {[0.88, 0.98, 1.08].map((by, rIdx) => (
                  <mesh key={`cb_${bIdx}_${rIdx}`} position={[bx, by, 0.246]}>
                    <sphereGeometry args={[0.011, 10, 8]} />
                    <meshStandardMaterial color="#1e293b" roughness={0.45} />
                  </mesh>
                ))}
              </group>
            ))}
            <mesh position={[0, 0.72, 0.065]} castShadow receiveShadow>
              <cylinderGeometry args={[0.208, 0.228, 0.36, 24, 1, false, -Math.PI * 0.42, Math.PI * 0.84]} />
              <meshStandardMaterial color={palette.apron} roughness={0.88} />
            </mesh>
          </>
        )}

        {/* Fajar Courier Reflective Chest Stripe & Lanyard Badge */}
        {isFajar && (
          <>
            <mesh position={[0, 0.99, 0.014]} castShadow>
              <cylinderGeometry args={[0.236, 0.232, 0.046, 24, 1, false, -Math.PI * 0.46, Math.PI * 0.92]} />
              <meshStandardMaterial color="#cbd5e1" emissive="#38bdf8" emissiveIntensity={0.14} roughness={0.42} metalness={0.45} />
            </mesh>
            <mesh position={[0.07, 0.97, 0.244]} rotation={[-0.08, 0.12, 0]} castShadow>
              <boxGeometry args={[0.062, 0.088, 0.012]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
            </mesh>
            <mesh position={[0.07, 0.985, 0.251]} rotation={[-0.08, 0.12, 0]}>
              <planeGeometry args={[0.048, 0.024]} />
              <meshStandardMaterial color="#0284c7" roughness={0.5} />
            </mesh>
          </>
        )}

        {/* Harun Weathered Dark Coat Inner Placket */}
        {isHarun && (
          <mesh position={[0, 1.00, 0.245]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.048, 0.40, 0.010]} />
            <meshStandardMaterial color="#111827" roughness={0.86} />
          </mesh>
        )}

        {/* Galih Olive-Mustard Zip Jacket Center Zipper & Chest Pocket */}
        {isGalih && (
          <>
            <mesh position={[0, 1.00, 0.246]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.020, 0.40, 0.010]} />
              <meshStandardMaterial color="#1f1d16" roughness={0.48} metalness={0.55} />
            </mesh>
            <mesh position={[0.08, 0.98, 0.244]} rotation={[-0.08, 0.12, 0]}>
              <boxGeometry args={[0.072, 0.068, 0.012]} />
              <meshStandardMaterial color="#383321" roughness={0.84} />
            </mesh>
          </>
        )}

        {/* Darmo Weathered Rain Coat Inner Placket */}
        {isDarmo && (
          <mesh position={[0, 1.00, 0.245]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.050, 0.40, 0.010]} />
            <meshStandardMaterial color="#141312" roughness={0.88} />
          </mesh>
        )}

        {/* Yusuf Security Shoulder Epaulets & Metallic Chest Badge */}
        {isYusuf && (
          <>
            {([-1, 1] as const).map((side) => (
              <mesh key={`ep_${side}`} position={[side * 0.175, 1.155, 0.02]}>
                <boxGeometry args={[0.095, 0.022, 0.052]} />
                <meshStandardMaterial color="#152842" roughness={0.62} metalness={0.22} />
              </mesh>
            ))}
            <mesh position={[0.095, 1.02, 0.246]} rotation={[-0.08, 0.12, 0]}>
              <boxGeometry args={[0.054, 0.062, 0.012]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.78} />
            </mesh>
          </>
        )}

        {/* Bayu Old Office Dark Vertical Necktie / Placket */}
        {isBayu && (
          <mesh position={[0, 0.99, 0.246]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.044, 0.40, 0.012]} />
            <meshStandardMaterial color="#111827" roughness={0.76} />
          </mesh>
        )}

        {/* Reza Flannel Jacket Placket & Chest Pocket */}
        {isReza && (
          <>
            <mesh position={[0, 1.00, 0.246]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.026, 0.40, 0.010]} />
              <meshStandardMaterial color="#3f281e" roughness={0.82} />
            </mesh>
            <mesh position={[0.08, 0.98, 0.244]} rotation={[-0.08, 0.12, 0]}>
              <boxGeometry args={[0.072, 0.068, 0.012]} />
              <meshStandardMaterial color="#4a3022" roughness={0.85} />
            </mesh>
          </>
        )}

        {/* Surya Weathered Coat Inner Placket */}
        {isSurya && (
          <mesh position={[0, 1.00, 0.245]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.050, 0.40, 0.010]} />
            <meshStandardMaterial color="#1f1a16" roughness={0.88} />
          </mesh>
        )}

        {/* Budi Utility Jacket Zipper & Chest Pocket */}
        {isBudi && (
          <>
            <mesh position={[0, 1.00, 0.246]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.020, 0.40, 0.010]} />
              <meshStandardMaterial color="#1b2e2c" roughness={0.48} metalness={0.55} />
            </mesh>
            <mesh position={[0.08, 0.98, 0.244]} rotation={[-0.08, 0.12, 0]}>
              <boxGeometry args={[0.072, 0.068, 0.012]} />
              <meshStandardMaterial color="#213735" roughness={0.84} />
            </mesh>
          </>
        )}

        {/* Karto Dark Shirt Inner Placket */}
        {isKarto && (
          <mesh position={[0, 1.00, 0.245]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.048, 0.40, 0.010]} />
            <meshStandardMaterial color="#15121f" roughness={0.86} />
          </mesh>
        )}

        {/* Irfan Slate Jacket Inner Cream Shirt Strip */}
        {isIrfan && (
          <>
            <mesh position={[0, 1.00, 0.245]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.068, 0.40, 0.010]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.84} />
            </mesh>
            <mesh position={[0.085, 0.98, 0.244]} rotation={[-0.08, 0.12, 0]}>
              <boxGeometry args={[0.072, 0.068, 0.012]} />
              <meshStandardMaterial color="#0f172a" roughness={0.84} />
            </mesh>
          </>
        )}

        {/* Manto Dark Charcoal Koko Placket */}
        {isManto && (
          <mesh position={[0, 1.00, 0.245]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.050, 0.40, 0.010]} />
            <meshStandardMaterial color="#09090b" roughness={0.86} />
          </mesh>
        )}

        {/* Eko Shift Vest Zipper & Amber Name Tag */}
        {isEko && (
          <>
            <mesh position={[0, 1.00, 0.245]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.026, 0.40, 0.010]} />
              <meshStandardMaterial color="#1c1917" roughness={0.78} />
            </mesh>
            <mesh position={[0.085, 1.01, 0.246]} rotation={[-0.08, 0.12, 0]}>
              <boxGeometry args={[0.072, 0.032, 0.010]} />
              <meshStandardMaterial color="#d97706" roughness={0.48} />
            </mesh>
          </>
        )}

        {/* Pramono Dark Drenched Trench Coat Placket */}
        {isPramono && (
          <mesh position={[0, 1.00, 0.245]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.054, 0.42, 0.010]} />
            <meshStandardMaterial color="#09090b" roughness={0.84} />
          </mesh>
        )}

        {/* Rama Clinic Guard Jacket Inner Light Grey Strip & Pocket */}
        {isRama && (
          <>
            <mesh position={[0, 1.00, 0.245]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.058, 0.40, 0.010]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
            </mesh>
            <mesh position={[0.085, 0.98, 0.244]} rotation={[-0.08, 0.12, 0]}>
              <boxGeometry args={[0.072, 0.068, 0.012]} />
              <meshStandardMaterial color="#132633" roughness={0.84} />
            </mesh>
          </>
        )}

        {/* Widodo Pale Doctor Coat Dark Inner Shirt Placket */}
        {isWidodo && (
          <mesh position={[0, 1.00, 0.245]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.056, 0.42, 0.010]} />
            <meshStandardMaterial color="#1e293b" roughness={0.84} />
          </mesh>
        )}

        {/* Agus Alley Keeper Utility Jacket Zipper & Amber Badge */}
        {isAgus && (
          <>
            <mesh position={[0, 1.00, 0.245]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.024, 0.40, 0.010]} />
              <meshStandardMaterial color="#242018" roughness={0.78} />
            </mesh>
            <mesh position={[0.085, 1.01, 0.246]} rotation={[-0.08, 0.12, 0]}>
              <boxGeometry args={[0.072, 0.032, 0.010]} />
              <meshStandardMaterial color="#d97706" roughness={0.48} />
            </mesh>
          </>
        )}

        {/* Slamet Dark Sepia Broadcaster Coat Inner Placket */}
        {isSlamet && (
          <mesh position={[0, 1.00, 0.245]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.054, 0.42, 0.010]} />
            <meshStandardMaterial color="#140f0b" roughness={0.86} />
          </mesh>
        )}
      </group>

      {/* SEAMLESS NECK & COLLAR */}
      <mesh position={[0, 1.26, 0]} material={materials.skin} castShadow receiveShadow>
        <cylinderGeometry args={isFemale ? [0.082, 0.098, 0.25, 22] : [0.106, 0.132, 0.25, 22]} />
      </mesh>
      {isRatna || isNadia || isMaya || isWulan || isCitra || isIntan || isTari || isNingrum || isDina || isSinta || isLaras ? (
        <mesh position={[0, 1.192, 0.01]} rotation={[Math.PI / 2 + 0.08, 0, 0]} scale={[1.04, 0.85, 1]}>
          <torusGeometry args={[0.104, 0.012, 12, 24]} />
          <meshStandardMaterial color={isRatna ? "#6e1d2a" : isMaya ? "#1e293b" : isWulan ? "#29151c" : isCitra ? "#0f766e" : isIntan ? "#2c1810" : isTari ? "#2e1f38" : isNingrum ? "#113836" : isDina ? "#4c1d24" : isSinta ? "#1b293b" : isLaras ? "#4a2011" : "#2f3e3b"} roughness={0.7} />
        </mesh>
      ) : (
        <mesh position={[0, 1.205, 0.01]} rotation={[Math.PI / 2 + 0.08, 0, 0]} scale={[1.08, 0.88, 1]} castShadow>
          <torusGeometry args={[0.132, 0.024, 12, 24]} />
          {isTara ? (
            <meshStandardMaterial color="#0f766e" roughness={0.78} />
          ) : isChef ? (
            <meshStandardMaterial color="#1e293b" roughness={0.78} />
          ) : isDimas ? (
            <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
          ) : (
            <primitive object={materials.shirt} attach="material" />
          )}
        </mesh>
      )}

      {/* SEAMLESS ARMS */}
      {renderArm("left", lShoulderX, lShoulderY, lShoulderZ, lElbowX, lElbowZ, null, null)}
      {renderArm("right", rShoulderX, rShoulderY, rShoulderZ, rElbowX, rElbowZ, holdingNote, holdingProp)}

      {/* HYBRID A+C SQUIRCLE / OVAL HEAD & EXPRESSIVE FACE */}
      <group position={[0, 1.56 + breathY * 1.4, 0]} rotation={[headPitch, headYaw, 0]}>
        {/* Oval feminine head vs Squircle male head */}
        <mesh
          geometry={isFemale ? geometries.femaleHeadGeo : geometries.headGeo}
          material={materials.skin}
          castShadow
          receiveShadow
        />

        {/* Flush Sculpted Ears + Pearl Stud Earrings for Women */}
        {([-1, 1] as const).map((side) => (
          <group key={side}>
            <mesh
              position={[side * (isFemale ? 0.262 : 0.285), -0.02, -0.01]}
              scale={[0.55, 1.0, 0.72]}
              material={materials.skin}
              castShadow
            >
              <sphereGeometry args={[0.068, 14, 12]} />
            </mesh>
            {isFemale && (
              <mesh position={[side * 0.268, -0.064, -0.002]}>
                <sphereGeometry args={[0.018, 12, 10]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.32} />
              </mesh>
            )}
          </group>
        ))}

        {/* Subtle Sculpted Clay Nose */}
        <mesh
          position={[0, -0.028, isFemale ? 0.231 : 0.245]}
          scale={isFemale ? [0.78, 0.96, 0.48] : [0.92, 1.08, 0.52]}
          material={materials.skin}
          castShadow
        >
          <sphereGeometry args={[0.022, 14, 12]} />
        </mesh>

        {/* Soft Cheek Blush (Female) */}
        {isFemale &&
          ([-1, 1] as const).map((side) => (
            <mesh
              key={`blush_${side}`}
              position={[side * 0.145, -0.054, 0.228]}
              scale={[1.4, 0.72, 0.14]}
              material={materials.blush}
            >
              <sphereGeometry args={[0.026, 12, 10]} />
            </mesh>
          ))}

        {/* Sculpted Hair Cap + Organic Rounded Locks */}
        <group>
          {!(isRatna || isNadia || isMaya || isWulan || isCitra || isIntan || isTari || isNingrum || isDina || isSinta || isLaras) && (
            <mesh
              position={[0, 0.165, -0.022]}
              geometry={geometries.hairCapGeo}
              material={materials.hair}
              castShadow
              receiveShadow
            />
          )}
          {/* Rounded Male Sideburns (omitted for female characters) */}
          {!isFemale &&
            ([-1, 1] as const).map((side) => (
              <mesh key={side} position={[side * 0.268, 0.065, 0.02]} material={materials.hair} castShadow>
                <capsuleGeometry args={[0.032, 0.12, 6, 10]} />
              </mesh>
            ))}
          {isBoss || isBroker || isDealer || isAldi || isHarun || isDarmo || isBayu || isSurya || isKarto || isManto || isPramono || isWidodo || isSlamet ? (
            <>
              {/* Slicked back front wave (omitted under Manto peci) + soft silver temple sweeps */}
              {!isManto && (
                <mesh position={[0.03, 0.215, 0.175]} rotation={[-0.25, 0.10, Math.PI / 2 - 0.12]} material={materials.hair} castShadow>
                  <capsuleGeometry args={[0.068, 0.30, 8, 14]} />
                </mesh>
              )}
              {(isBoss || isHarun || isDarmo || isBayu || isSurya || isKarto || isManto || isPramono || isWidodo || isSlamet) && ([-1, 1] as const).map((side) => (
                <mesh key={side} position={[side * 0.272, 0.095, 0.055]} rotation={[0.25, 0, 0]}>
                  <capsuleGeometry args={[0.022, 0.06, 6, 10]} />
                  <meshStandardMaterial color="#808892" roughness={0.65} />
                </mesh>
              ))}
            </>
          ) : isRatna || isNadia || isMaya || isWulan || isCitra || isIntan || isTari || isNingrum || isDina || isSinta || isLaras ? (
            <>
              {/* Smooth high crown dome leaving clean rounded hairline across forehead */}
              <mesh position={[0, 0.132, -0.064]} scale={[1.02, 0.88, 0.96]} material={materials.hair} castShadow receiveShadow>
                <sphereGeometry args={[0.284, 24, 18]} />
              </mesh>
              {/* Flowing back hair curtain framing neck & extending past shoulders */}
              <mesh position={[0, -0.17, -0.175]} scale={[1.04, 1.15, 0.45]} material={materials.hair} castShadow>
                <capsuleGeometry args={[0.235, 0.4, 10, 18]} />
              </mesh>
              {[-0.18, -0.06, 0.06, 0.18].map((hx, hi) => (
                <mesh
                  key={`bstrand_${hi}`}
                  position={[hx, -0.24, -0.175]}
                  rotation={[0.04, 0, hx * -0.16]}
                  scale={[1.0, 1.0, 0.72]}
                  material={materials.hair}
                  castShadow
                >
                  <capsuleGeometry args={[0.064, 0.44, 8, 12]} />
                </mesh>
              ))}
              {/* Soft sweeping side-parted curtain locks hugging temples & shoulders */}
              {([-1, 1] as const).map((side) => (
                <group key={`fh_${side}`}>
                  <mesh
                    position={[side * 0.125, 0.208, 0.145]}
                    rotation={[0.22, side * 0.36, Math.PI / 2 - side * 0.46]}
                    scale={[0.78, 1.0, 0.68]}
                    material={materials.hair}
                    castShadow
                  >
                    <capsuleGeometry args={[0.044, 0.15, 8, 12]} />
                  </mesh>
                  {/* Flattened cheekbone framing lock */}
                  <mesh
                    position={[side * 0.234, -0.02, -0.01]}
                    rotation={[0.06, 0, side * 0.08]}
                    scale={[0.82, 1.0, 0.58]}
                    material={materials.hair}
                    castShadow
                  >
                    <capsuleGeometry args={[0.056, 0.26, 8, 12]} />
                  </mesh>
                  {/* Tapered shoulder-draping lock hugging collarbone side */}
                  <mesh
                    position={[side * 0.205, -0.28, -0.015]}
                    rotation={[0.14, 0, side * -0.16]}
                    scale={[0.78, 1.0, 0.56]}
                    material={materials.hair}
                    castShadow
                  >
                    <capsuleGeometry args={[0.048, 0.26, 8, 12]} />
                  </mesh>
                </group>
              ))}
            </>
          ) : isSari ? (
            <>
              {/* Sari High Sculpted Back Bun + Framing Side Locks & Smooth Curtain Bangs (clear of +Z face) */}
              <mesh position={[0, 0.18, -0.27]} scale={[1.08, 1.0, 0.96]} material={materials.hair} castShadow>
                <sphereGeometry args={[0.145, 18, 14]} />
              </mesh>
              {([-1, 1] as const).map((side) => (
                <mesh
                  key={`sside_${side}`}
                  position={[side * 0.274, -0.02, 0.035]}
                  rotation={[0.06, 0, side * 0.08]}
                  material={materials.hair}
                  castShadow
                >
                  <capsuleGeometry args={[0.052, 0.20, 8, 12]} />
                </mesh>
              ))}
              {[-0.105, 0.105].map((bx, idx) => (
                <mesh
                  key={`sbang_${idx}`}
                  position={[bx, 0.194, 0.214]}
                  rotation={[0.32, idx === 0 ? -0.18 : 0.18, Math.PI / 2 + (idx === 0 ? 0.30 : -0.28)]}
                  material={materials.hair}
                  castShadow
                >
                  <capsuleGeometry args={[0.052, 0.14, 8, 12]} />
                </mesh>
              ))}
            </>
          ) : isTara ? (
            <>
              {/* Tara Sleek Low Chignon Bun + Neat Flat Side Bangs (flush to head, zero clipping) */}
              <mesh position={[0, 0.02, -0.27]} scale={[1.1, 0.94, 0.92]} material={materials.hair} castShadow>
                <sphereGeometry args={[0.135, 18, 14]} />
              </mesh>
              {[-0.105, 0.105].map((bx, idx) => (
                <mesh
                  key={`tbang_${idx}`}
                  position={[bx, 0.188, 0.194]}
                  rotation={[0.28, idx === 0 ? -0.16 : 0.16, Math.PI / 2 + (idx === 0 ? 0.24 : -0.22)]}
                  scale={[0.72, 1.0, 0.65]}
                  material={materials.hair}
                  castShadow
                >
                  <capsuleGeometry args={[0.048, 0.14, 8, 12]} />
                </mesh>
              ))}
            </>
          ) : (
            <>
              {/* Smooth rounded Indonesian swept bangs */}
              {[
                { pos: [-0.145, 0.175, 0.222] as [number, number, number], rot: [0.35, -0.15, Math.PI / 2 + 0.32] as [number, number, number], r: 0.052, l: 0.12 },
                { pos: [-0.005, 0.188, 0.232] as [number, number, number], rot: [0.32, 0, Math.PI / 2 + 0.14] as [number, number, number], r: 0.056, l: 0.14 },
                { pos: [0.135, 0.175, 0.224] as [number, number, number], rot: [0.35, 0.15, Math.PI / 2 - 0.28] as [number, number, number], r: 0.052, l: 0.13 },
              ].map((bang, idx) => (
                <mesh key={idx} position={bang.pos} rotation={bang.rot} material={materials.hair} castShadow>
                  <capsuleGeometry args={[bang.r, bang.l, 8, 12]} />
                </mesh>
              ))}
            </>
          )}

          {/* Scammer Dark Hoodie Cowl leaving +Z front face 100% open while framing top/back/sides */}
          {isScammer && (
            <group>
              <mesh position={[0, 0.08, -0.04]} castShadow receiveShadow>
                <sphereGeometry args={[0.352, 24, 18, Math.PI * 0.85, Math.PI * 1.30, 0, Math.PI * 0.68]} />
                <meshStandardMaterial
                  color={palette.hood}
                  roughness={0.86}
                  bumpMap={clayBump}
                  bumpScale={0.008}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh position={[0, 0.278, 0.08]} rotation={[0.16, 0, Math.PI / 2]} castShadow>
                <capsuleGeometry args={[0.072, 0.36, 8, 14]} />
                <meshStandardMaterial color={palette.hood} roughness={0.86} />
              </mesh>
            </group>
          )}

          {/* Manto Dark Velvet Peci Cap (village announcer silhouette) */}
          {isManto && (
            <group position={[0, 0.258, -0.015]} rotation={[-0.08, 0, 0]}>
              <mesh castShadow receiveShadow>
                <cylinderGeometry args={[0.268, 0.292, 0.165, 22]} />
                <meshStandardMaterial color="#0b0c0f" roughness={0.92} metalness={0.04} />
              </mesh>
              <mesh position={[0, -0.076, 0]}>
                <cylinderGeometry args={[0.295, 0.295, 0.018, 22]} />
                <meshStandardMaterial color="#1f2937" roughness={0.62} metalness={0.28} />
              </mesh>
            </group>
          )}

          {/* Eko Drive-Thru Night Shift Work Cap + Front Visor */}
          {isEko && (
            <group position={[0, 0.245, 0.0]} rotation={[-0.06, 0, 0]}>
              <mesh castShadow receiveShadow>
                <sphereGeometry args={[0.296, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshStandardMaterial color="#292524" roughness={0.88} />
              </mesh>
              <mesh position={[0, 0.01, 0]}>
                <cylinderGeometry args={[0.299, 0.302, 0.022, 22]} />
                <meshStandardMaterial color="#d97706" roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.01, 0.26]} rotation={[0.14, 0, 0]} scale={[1.05, 0.24, 0.65]} castShadow>
                <sphereGeometry args={[0.20, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                <meshStandardMaterial color="#1c1917" roughness={0.84} />
              </mesh>
            </group>
          )}
        </group>

        {/* GLOSSY BEAD + SCLERA HYBRID EYES + OUTER LASHES */}
        {([-1, 1] as const).map((side) => (
          <group key={side} position={[side * (isFemale ? 0.098 : 0.106), 0.022, isFemale ? 0.214 : 0.228]}>
            {/* Sclera Ring (expands cleanly in shocked/tense expressions) */}
            <mesh position={[0, 0, -0.008]} scale={[preset.scleraScale, preset.scleraScale * 1.06, 0.3]} material={materials.white}>
              <sphereGeometry args={[0.051, 20, 16]} />
            </mesh>
            {/* Glossy dark bead eye */}
            <mesh scale={[preset.pupilScale, preset.pupilScale, 0.85]} material={materials.eyeBead}>
              <sphereGeometry args={[isFemale ? 0.045 : 0.043, 22, 18]} />
            </mesh>
            {/* Crisp dual catchlights */}
            <mesh position={[0.014, 0.016, 0.037]}>
              <sphereGeometry args={[0.0105, 10, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.012, -0.011, 0.037]}>
              <sphereGeometry args={[0.0045, 8, 6]} />
              <meshBasicMaterial color="#dce9f5" />
            </mesh>
            {/* Delicate upper lash rim & curved outer eyelash flicks (Female) */}
            {isFemale && (
              <>
                <mesh position={[0, 0.036, 0.018]} rotation={[0.1, 0, Math.PI / 2]} material={materials.brow}>
                  <capsuleGeometry args={[0.0048, 0.042, 4, 8]} />
                </mesh>
                <mesh position={[side * 0.044, 0.024, 0.022]} rotation={[0, 0, -side * 0.58]} material={materials.brow}>
                  <capsuleGeometry args={[0.0038, 0.022, 4, 8]} />
                </mesh>
                <mesh position={[side * 0.046, 0.01, 0.022]} rotation={[0, 0, -side * 0.88]} material={materials.brow}>
                  <capsuleGeometry args={[0.0034, 0.018, 4, 8]} />
                </mesh>
              </>
            )}
            {/* Seamless upper & lower eyelid shells */}
            <mesh rotation={[upperLidRotX, 0, 0]} material={materials.skin}>
              <sphereGeometry args={[0.049, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            </mesh>
            <mesh rotation={[lowerLidRotX, 0, 0]} material={materials.skin}>
              <sphereGeometry args={[0.0485, 18, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
            </mesh>
          </group>
        ))}

        {/* Boss / Broker Glasses (sleek brushed metallic rectangular frames) */}
        {(isBoss || isBroker) && (
          <group position={[0, 0.022, 0.278]}>
            {([-1, 1] as const).map((side) => (
              <group key={side} position={[side * 0.106, 0, 0]}>
                <mesh position={[0, 0.041, 0]}>
                  <boxGeometry args={[0.136, 0.008, 0.012]} />
                  <meshStandardMaterial color="#2b3640" roughness={0.26} metalness={0.85} />
                </mesh>
                <mesh position={[0, -0.041, 0]}>
                  <boxGeometry args={[0.136, 0.007, 0.012]} />
                  <meshStandardMaterial color="#2b3640" roughness={0.26} metalness={0.85} />
                </mesh>
                <mesh position={[-0.064, 0, 0]}>
                  <boxGeometry args={[0.008, 0.086, 0.012]} />
                  <meshStandardMaterial color="#2b3640" roughness={0.26} metalness={0.85} />
                </mesh>
                <mesh position={[0.064, 0, 0]}>
                  <boxGeometry args={[0.008, 0.086, 0.012]} />
                  <meshStandardMaterial color="#2b3640" roughness={0.26} metalness={0.85} />
                </mesh>
                <mesh position={[0, 0, -0.002]}>
                  <planeGeometry args={[0.118, 0.072]} />
                  <meshPhysicalMaterial
                    color="#cfe4ef"
                    transparent
                    opacity={0.14}
                    roughness={0.08}
                    metalness={0.1}
                  />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 0.014, 0]}>
              <boxGeometry args={[0.082, 0.008, 0.012]} />
              <meshStandardMaterial color="#2b3640" roughness={0.26} metalness={0.85} />
            </mesh>
            {([-1, 1] as const).map((side) => (
              <mesh key={`temple_${side}`} position={[side * 0.168, 0.014, -0.088]}>
                <boxGeometry args={[0.007, 0.008, 0.18]} />
                <meshStandardMaterial color="#2b3640" roughness={0.3} metalness={0.8} />
              </mesh>
            ))}
          </group>
        )}

        {/* 3D SCULPTED BROWS (thin arched for female vs thick horizontal for male) */}
        <mesh
          position={[-(isFemale ? 0.098 : 0.108), preset.browY + (isFemale ? 0.012 : 0), isFemale ? 0.238 : 0.255]}
          rotation={[0, 0, Math.PI / 2 + (isFemale ? preset.browLeftRotZ * 0.7 + 0.08 : preset.browLeftRotZ)]}
          material={materials.brow}
          castShadow
        >
          <capsuleGeometry args={isFemale ? [0.0085, 0.058, 6, 12] : [0.016, 0.072, 6, 12]} />
        </mesh>
        <mesh
          position={[isFemale ? 0.098 : 0.108, preset.browY + (isFemale ? 0.012 : 0) + (expression === "smirk" ? 0.012 : 0), isFemale ? 0.238 : 0.255]}
          rotation={[0, 0, Math.PI / 2 + (isFemale ? preset.browRightRotZ * 0.7 - 0.08 : preset.browRightRotZ)]}
          material={materials.brow}
          castShadow
        >
          <capsuleGeometry args={isFemale ? [0.0085, 0.058, 6, 12] : [0.016, 0.072, 6, 12]} />
        </mesh>

        {/* EXPRESSIVE MOUTH / ROSY LIPS */}
        {preset.mouthMode === "shocked" ? (
          <mesh position={[0, -0.12, isFemale ? 0.23 : 0.244]} scale={[1.0, 1.35, 0.4]} material={materials.mouthDark}>
            <sphereGeometry args={[0.036, 16, 12]} />
          </mesh>
        ) : preset.mouthMode === "smirk" ? (
          <group position={[0.006, -0.116, isFemale ? 0.234 : 0.248]}>
            <mesh position={[-0.012, -0.001, 0]} rotation={[0, 0, Math.PI / 2 + 0.03]} material={isFemale ? materials.lip : materials.mouthDark}>
              <capsuleGeometry args={[isFemale ? 0.0082 : 0.009, 0.028, 6, 10]} />
            </mesh>
            <mesh position={[0.014, 0.002, 0]} rotation={[0, 0, Math.PI / 2 + (isFemale ? 0.2 : 0.34)]} material={isFemale ? materials.lip : materials.mouthDark}>
              <capsuleGeometry args={[isFemale ? 0.0082 : 0.009, 0.026, 6, 10]} />
            </mesh>
          </group>
        ) : preset.mouthMode === "frown" ? (
          <group position={[0, -0.122, isFemale ? 0.234 : 0.248]}>
            <mesh position={[-0.02, -0.005, 0]} rotation={[0, 0, Math.PI / 2 + 0.24]} material={isFemale ? materials.lip : materials.mouthDark}>
              <capsuleGeometry args={[0.009, 0.038, 4, 8]} />
            </mesh>
            <mesh position={[0.02, -0.005, 0]} rotation={[0, 0, Math.PI / 2 - 0.24]} material={isFemale ? materials.lip : materials.mouthDark}>
              <capsuleGeometry args={[0.009, 0.038, 4, 8]} />
            </mesh>
          </group>
        ) : isFemale ? (
          <group position={[0, -0.116, 0.234]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.lip}>
              <capsuleGeometry args={[0.0095, 0.038, 6, 10]} />
            </mesh>
            <mesh position={[0, -0.005, 0.002]} rotation={[0, 0, Math.PI / 2]} material={materials.lip}>
              <capsuleGeometry args={[0.0085, 0.024, 6, 10]} />
            </mesh>
          </group>
        ) : (
          <mesh position={[0, -0.116, 0.248]} rotation={[0, 0, Math.PI / 2]} material={materials.mouthDark}>
            <capsuleGeometry args={[0.009, 0.062, 6, 10]} />
          </mesh>
        )}

        {/* ANIME / VINYL COLD SWEAT DROP (on shocked) */}
        {expression === "shocked" && (
          <group position={[0.215, 0.055 - sweatProgress * 0.11, 0.228]}>
            <mesh scale={[0.72, 1.25, 0.65]}>
              <sphereGeometry args={[0.024, 14, 12]} />
              <meshPhysicalMaterial
                color="#9ce2ff"
                roughness={0.08}
                transmission={0.35}
                transparent
                opacity={0.9}
              />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};
