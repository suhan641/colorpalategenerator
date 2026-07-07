"use strict";

const MODES = [
  "Random",
  "Analogous",
  "Complementary",
  "Split Complementary",
  "Triadic",
  "Tetradic",
  "Monochromatic",
  "Warm",
  "Cool",
  "Earthy",
  "Pastel",
  "Vintage",
  "Luxury",
  "Minimal",
  "High Contrast",
  "Fashion"
];

const EXPORT_FORMATS = [
  "CSS Variables",
  "SCSS",
  "Tailwind Config",
  "JSON",
  "SVG",
  "PNG",
  "Adobe ASE",
  "PDF Palette Sheet"
];

const STYLE_PROFILES = {
  Random: { hueRanges: [[0, 360]], saturation: [42, 82], lightness: [34, 78], contrast: "balanced", temperature: "neutral" },
  Warm: { hueRanges: [[0, 62], [318, 360]], saturation: [44, 84], lightness: [36, 76], contrast: "balanced", temperature: "warm" },
  Cool: { hueRanges: [[155, 270]], saturation: [38, 78], lightness: [34, 76], contrast: "balanced", temperature: "cool" },
  Earthy: { hueRanges: [[18, 58], [78, 138], [340, 360]], saturation: [22, 58], lightness: [28, 68], contrast: "soft", temperature: "warm" },
  Pastel: { hueRanges: [[0, 360]], saturation: [28, 56], lightness: [72, 91], contrast: "soft", temperature: "neutral" },
  Vintage: { hueRanges: [[12, 54], [92, 152], [188, 230], [316, 350]], saturation: [24, 58], lightness: [38, 76], contrast: "soft", temperature: "neutral" },
  Luxury: { hueRanges: [[18, 52], [212, 264], [286, 324], [338, 356]], saturation: [36, 82], lightness: [18, 70], contrast: "dramatic", temperature: "neutral" },
  Minimal: { hueRanges: [[0, 360]], saturation: [5, 34], lightness: [42, 94], contrast: "soft", temperature: "neutral" },
  "High Contrast": { hueRanges: [[0, 360]], saturation: [50, 92], lightness: [12, 91], contrast: "dramatic", temperature: "neutral" },
  Fashion: { hueRanges: [[330, 360], [0, 38], [210, 270], [285, 325]], saturation: [38, 88], lightness: [22, 84], contrast: "dramatic", temperature: "neutral" }
};

const MOOD_PROFILES = {
  luxury: { hueRanges: [[28, 50], [212, 254], [282, 318], [340, 358]], saturation: [42, 80], lightness: [16, 66], contrast: "dramatic", temperature: "neutral" },
  "coffee shop": { hueRanges: [[18, 48], [350, 360]], saturation: [20, 54], lightness: [22, 72], contrast: "soft", temperature: "warm" },
  minimal: { hueRanges: [[0, 360]], saturation: [4, 28], lightness: [42, 96], contrast: "soft", temperature: "neutral" },
  japanese: { hueRanges: [[0, 12], [340, 360], [32, 50], [205, 225]], saturation: [16, 58], lightness: [36, 92], contrast: "soft", temperature: "neutral" },
  scandinavian: { hueRanges: [[185, 220], [32, 52], [92, 126]], saturation: [10, 42], lightness: [58, 94], contrast: "soft", temperature: "cool" },
  cyberpunk: { hueRanges: [[178, 205], [285, 322], [330, 350], [52, 62]], saturation: [70, 96], lightness: [18, 72], contrast: "dramatic", temperature: "cool" },
  wedding: { hueRanges: [[0, 22], [330, 360], [35, 54], [92, 118]], saturation: [12, 46], lightness: [70, 96], contrast: "soft", temperature: "neutral" },
  nature: { hueRanges: [[70, 155], [178, 205], [24, 48]], saturation: [30, 70], lightness: [28, 76], contrast: "balanced", temperature: "neutral" },
  autumn: { hueRanges: [[8, 54], [345, 360], [64, 82]], saturation: [38, 82], lightness: [26, 72], contrast: "balanced", temperature: "warm" },
  summer: { hueRanges: [[24, 58], [168, 205], [205, 230], [330, 352]], saturation: [44, 86], lightness: [52, 86], contrast: "bright", temperature: "warm" },
  fashion: { hueRanges: [[330, 360], [0, 34], [215, 265], [286, 322]], saturation: [38, 88], lightness: [22, 84], contrast: "dramatic", temperature: "neutral" },
  editorial: { hueRanges: [[0, 360]], saturation: [10, 62], lightness: [18, 92], contrast: "dramatic", temperature: "neutral" },
  streetwear: { hueRanges: [[0, 360]], saturation: [36, 86], lightness: [14, 82], contrast: "dramatic", temperature: "neutral" }
};

const VISION_MATRICES = {
  Normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  Protanopia: [[0.56667, 0.43333, 0], [0.55833, 0.44167, 0], [0, 0.24167, 0.75833]],
  Deuteranopia: [[0.625, 0.375, 0], [0.7, 0.3, 0], [0, 0.3, 0.7]],
  Tritanopia: [[0.95, 0.05, 0], [0, 0.43333, 0.56667], [0, 0.475, 0.525]]
};

const SETTINGS_KEY = "offlinePaletteStudio.browser.settings";
const PALETTES_KEY = "offlinePaletteStudio.browser.palettes";

const defaultSettings = {
  theme: "Dark",
  accentColor: "#58C4DD",
  animationSpeed: 180,
  defaultColorCount: 5,
  defaultHarmonyMode: "Random",
  autoCopyHex: false
};

const state = {
  colors: [],
  selectedIndex: 0,
  visionMode: "Normal",
  settings: loadSettings()
};

const el = {
  paletteStrip: document.querySelector("#paletteStrip"),
  modeSelect: document.querySelector("#modeSelect"),
  countInput: document.querySelector("#countInput"),
  newPaletteBtn: document.querySelector("#newPaletteBtn"),
  imageExtractBtn: document.querySelector("#imageExtractBtn"),
  exportBtn: document.querySelector("#exportBtn"),
  savedBtn: document.querySelector("#savedBtn"),
  moodBtn: document.querySelector("#moodBtn"),
  brandBtn: document.querySelector("#brandBtn"),
  contrastBtn: document.querySelector("#contrastBtn"),
  settingsBtn: document.querySelector("#settingsBtn"),
  visionSelect: document.querySelector("#visionSelect"),
  hiddenImageInput: document.querySelector("#hiddenImageInput"),
  modalRoot: document.querySelector("#modalRoot"),
  toast: document.querySelector("#toast"),
  workspace: document.querySelector("#workspace")
};

function clamp(value, lower, upper) {
  return Math.max(lower, Math.min(upper, value));
}

function clampInt(value) {
  return Math.round(clamp(value, 0, 255));
}

function normalizeHue(hue) {
  return ((hue % 360) + 360) % 360;
}

function componentToHex(value) {
  return clampInt(value).toString(16).padStart(2, "0").toUpperCase();
}

function rgbToHex(rgb) {
  return `#${componentToHex(rgb[0])}${componentToHex(rgb[1])}${componentToHex(rgb[2])}`;
}

function normalizeHex(value) {
  const raw = String(value).trim().replace(/^#/, "");
  if (!/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(raw)) {
    throw new Error(`Invalid HEX color: ${value}`);
  }
  const expanded = raw.length === 3 ? raw.split("").map((part) => part + part).join("") : raw;
  return `#${expanded.toUpperCase()}`;
}

function hexToRgb(value) {
  const hex = normalizeHex(value).slice(1);
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16)
  ];
}

function hslToRgb(hue, saturation, lightness) {
  const h = normalizeHue(hue) / 360;
  const s = clamp(saturation, 0, 100) / 100;
  const l = clamp(lightness, 0, 100) / 100;

  if (s === 0) {
    const value = clampInt(l * 255);
    return [value, value, value];
  }

  const hueToRgb = (p, q, tValue) => {
    let t = tValue;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    clampInt(hueToRgb(p, q, h + 1 / 3) * 255),
    clampInt(hueToRgb(p, q, h) * 255),
    clampInt(hueToRgb(p, q, h - 1 / 3) * 255)
  ];
}

function rgbToHsl(rgb) {
  const r = rgb[0] / 255;
  const g = rgb[1] / 255;
  const b = rgb[2] / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const delta = max - min;
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    if (max === r) h = (g - b) / delta + (g < b ? 6 : 0);
    if (max === g) h = (b - r) / delta + 2;
    if (max === b) h = (r - g) / delta + 4;
    h /= 6;
  }

  return [normalizeHue(h * 360), s * 100, l * 100];
}

function hsvToRgb(hue, saturation, value) {
  const h = normalizeHue(hue) / 60;
  const s = clamp(saturation, 0, 100) / 100;
  const v = clamp(value, 0, 100) / 100;
  const c = v * s;
  const x = c * (1 - Math.abs((h % 2) - 1));
  const m = v - c;
  const sector = Math.floor(h);
  const parts = [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x]
  ][sector] || [c, 0, x];
  return parts.map((part) => clampInt((part + m) * 255));
}

function rgbToHsv(rgb) {
  const r = rgb[0] / 255;
  const g = rgb[1] / 255;
  const b = rgb[2] / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta !== 0) {
    if (max === r) h = 60 * (((g - b) / delta) % 6);
    if (max === g) h = 60 * ((b - r) / delta + 2);
    if (max === b) h = 60 * ((r - g) / delta + 4);
  }
  const s = max === 0 ? 0 : delta / max;
  return [normalizeHue(h), s * 100, max * 100];
}

function rgbToCmyk(rgb) {
  const r = rgb[0] / 255;
  const g = rgb[1] / 255;
  const b = rgb[2] / 255;
  const k = 1 - Math.max(r, g, b);
  if (k >= 0.999) return [0, 0, 0, 100];
  return [
    ((1 - r - k) / (1 - k)) * 100,
    ((1 - g - k) / (1 - k)) * 100,
    ((1 - b - k) / (1 - k)) * 100,
    k * 100
  ];
}

function srgbToLinear(channel) {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function rgbToLab(rgb) {
  const r = srgbToLinear(rgb[0]);
  const g = srgbToLinear(rgb[1]);
  const b = srgbToLinear(rgb[2]);

  let x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) * 100 / 95.047;
  let y = (r * 0.2126729 + g * 0.7151522 + b * 0.0721750) * 100 / 100.0;
  let z = (r * 0.0193339 + g * 0.1191920 + b * 0.9503041) * 100 / 108.883;

  const pivot = (value) => value > 0.008856 ? value ** (1 / 3) : 7.787 * value + 16 / 116;
  x = pivot(x);
  y = pivot(y);
  z = pivot(z);
  return [(116 * y) - 16, 500 * (x - y), 200 * (y - z)];
}

function labDistance(first, second) {
  const a = rgbToLab(first);
  const b = rgbToLab(second);
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

function relativeLuminance(rgb) {
  const r = srgbToLinear(rgb[0]);
  const g = srgbToLinear(rgb[1]);
  const b = srgbToLinear(rgb[2]);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(first, second) {
  const a = relativeLuminance(first);
  const b = relativeLuminance(second);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

function wcagRating(ratio) {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA Large";
  return "Fail";
}

function bestTextColor(background) {
  const black = [12, 12, 14];
  const white = [250, 250, 252];
  return contrastRatio(background, white) >= contrastRatio(background, black) ? white : black;
}

function simulateColorBlindness(rgb, mode) {
  const matrix = VISION_MATRICES[mode] || VISION_MATRICES.Normal;
  return [
    clampInt(rgb[0] * matrix[0][0] + rgb[1] * matrix[0][1] + rgb[2] * matrix[0][2]),
    clampInt(rgb[0] * matrix[1][0] + rgb[1] * matrix[1][1] + rgb[2] * matrix[1][2]),
    clampInt(rgb[0] * matrix[2][0] + rgb[1] * matrix[2][1] + rgb[2] * matrix[2][2])
  ];
}

function formatRgb(rgb) {
  return `RGB ${rgb[0]}, ${rgb[1]}, ${rgb[2]}`;
}

function formatHsl(hsl) {
  return `HSL ${Math.round(hsl[0])}, ${Math.round(hsl[1])}%, ${Math.round(hsl[2])}%`;
}

function formatHsv(hsv) {
  return `HSV ${Math.round(hsv[0])}, ${Math.round(hsv[1])}%, ${Math.round(hsv[2])}%`;
}

function formatCmyk(cmyk) {
  return `CMYK ${cmyk.map((value) => Math.round(value)).join(", ")}`;
}

function formatLab(lab) {
  return `LAB ${lab.map((value) => value.toFixed(1)).join(", ")}`;
}

function createColor(rgb, options = {}) {
  return {
    rgb: rgb.map(clampInt),
    locked: Boolean(options.locked),
    favorite: Boolean(options.favorite),
    name: options.name || ""
  };
}

function colorHex(color) {
  return rgbToHex(color.rgb);
}

function profileForMode(mode) {
  return STYLE_PROFILES[mode] || STYLE_PROFILES.Random;
}

function profileForMood(text) {
  const normalized = text.trim().toLowerCase();
  if (MOOD_PROFILES[normalized]) return MOOD_PROFILES[normalized];
  const directMatches = Object.entries(MOOD_PROFILES).filter(([key]) => normalized.includes(key)).map(([, profile]) => profile);
  if (directMatches.length) return blendProfiles(directMatches);
  const tokens = normalized.split(/\s+/).filter(Boolean);
  const tokenMatches = Object.entries(MOOD_PROFILES)
    .filter(([key]) => key.split(/\s+/).some((part) => tokens.includes(part)))
    .map(([, profile]) => profile);
  return tokenMatches.length ? blendProfiles(tokenMatches) : STYLE_PROFILES.Random;
}

function blendProfiles(profiles) {
  const result = {
    hueRanges: [],
    saturation: [0, 0],
    lightness: [0, 0],
    contrast: profiles.some((profile) => profile.contrast === "dramatic") ? "dramatic" : profiles[0].contrast,
    temperature: profiles[0].temperature
  };
  profiles.forEach((profile) => {
    result.hueRanges.push(...profile.hueRanges);
    result.saturation[0] += profile.saturation[0];
    result.saturation[1] += profile.saturation[1];
    result.lightness[0] += profile.lightness[0];
    result.lightness[1] += profile.lightness[1];
  });
  result.saturation[0] /= profiles.length;
  result.saturation[1] /= profiles.length;
  result.lightness[0] /= profiles.length;
  result.lightness[1] /= profiles.length;
  return result;
}

function randomInRange(low, high) {
  return low + Math.random() * (high - low);
}

function randomHue(profile) {
  const range = profile.hueRanges[Math.floor(Math.random() * profile.hueRanges.length)];
  return normalizeHue(randomInRange(range[0], range[1]));
}

function triangular(low, high, mode) {
  const u = Math.random();
  const c = (mode - low) / (high - low);
  if (u <= c) return low + Math.sqrt(u * (high - low) * (mode - low));
  return high - Math.sqrt((1 - u) * (high - low) * (high - mode));
}

function valueInRange(bounds, centerBias = 0.5) {
  const low = bounds[0];
  const high = bounds[1];
  return clamp(triangular(low, high, low + (high - low) * centerBias), low, high);
}

function circularMeanDegrees(values) {
  if (!values.length) return 0;
  const sin = values.reduce((sum, value) => sum + Math.sin(value * Math.PI / 180), 0);
  const cos = values.reduce((sum, value) => sum + Math.cos(value * Math.PI / 180), 0);
  return normalizeHue(Math.atan2(sin, cos) * 180 / Math.PI);
}

function harmonyOffsets(mode, count) {
  if (mode === "Analogous") {
    const span = Math.min(72, 18 + count * 10);
    if (count === 1) return [0];
    return Array.from({ length: count }, (_, index) => -span / 2 + span * index / Math.max(1, count - 1) + randomInRange(-5, 5));
  }
  if (mode === "Complementary") return Array.from({ length: count }, (_, index) => [0, 180][index % 2] + randomInRange(-10, 10));
  if (mode === "Split Complementary") return Array.from({ length: count }, (_, index) => [0, 150, 210][index % 3] + randomInRange(-9, 9));
  if (mode === "Triadic") return Array.from({ length: count }, (_, index) => [0, 120, 240][index % 3] + randomInRange(-8, 8));
  if (mode === "Tetradic") return Array.from({ length: count }, (_, index) => [0, 90, 180, 270][index % 4] + randomInRange(-7, 7));
  if (mode === "Monochromatic") return Array.from({ length: count }, () => randomInRange(-5, 5));
  if (["Warm", "Cool", "Earthy", "Pastel", "Vintage", "Luxury", "Minimal", "High Contrast", "Fashion"].includes(mode)) {
    return Array.from({ length: count }, (_, index) => index === 0 ? 0 : randomInRange(-18, 18));
  }
  return Array.from({ length: count }, () => randomInRange(0, 360));
}

function lightnessForIndex(profile, index, count) {
  const low = profile.lightness[0];
  const high = profile.lightness[1];
  if (count <= 1) return valueInRange(profile.lightness);
  const position = index / (count - 1);
  if (profile.contrast === "dramatic") {
    return clamp((index % 2 ? high : low) + randomInRange(-8, 8), low, high);
  }
  if (profile.contrast === "soft") {
    return clamp((low + high) / 2 + (position - 0.5) * (high - low) * 0.45 + randomInRange(-5, 5), low, high);
  }
  if (profile.contrast === "bright") {
    return clamp(high - position * (high - low) * 0.42 + randomInRange(-5, 5), low, high);
  }
  return clamp(low + position * (high - low) + randomInRange(-8, 8), low, high);
}

function modeForProfile(profile) {
  if (profile.contrast === "dramatic") return "Triadic";
  if (profile.contrast === "soft") return "Analogous";
  return "Random";
}

function generatePalette(count, mode, locked = [], mood = "") {
  const total = Math.round(clamp(count, 2, 12));
  const existing = Array.from({ length: total }, (_, index) => locked[index] || createColor([0, 0, 0]));
  const profile = mood.trim() ? profileForMood(mood) : profileForMode(mode);
  const lockedHues = existing.filter((color) => color.locked).map((color) => rgbToHsl(color.rgb)[0]);
  const baseHue = lockedHues.length ? circularMeanDegrees(lockedHues) : randomHue(profile);
  const harmonyMode = mood.trim() ? modeForProfile(profile) : mode;
  const offsets = harmonyOffsets(harmonyMode, total);
  const palette = [];

  for (let index = 0; index < total; index += 1) {
    const current = existing[index];
    if (current.locked) {
      palette.push({ ...current, rgb: [...current.rgb] });
      continue;
    }

    let hue;
    if (["Warm", "Cool", "Earthy", "Pastel", "Vintage", "Luxury", "Minimal", "High Contrast", "Fashion"].includes(mode)) {
      hue = index === 0 ? baseHue : normalizeHue(randomHue(profile) + offsets[index]);
    } else if (mode === "Random") {
      hue = normalizeHue(randomHue(profile) + offsets[index] * 0.18);
    } else {
      hue = normalizeHue(baseHue + offsets[index]);
    }

    let saturation = valueInRange(profile.saturation, 0.55);
    if (mode === "Monochromatic") saturation += (index - (total - 1) / 2) * 3.2;
    if (mode === "High Contrast") saturation += index % 2 ? 8 : -4;
    if (mode === "Minimal") saturation = Math.min(saturation, 28);
    saturation = clamp(saturation, profile.saturation[0], profile.saturation[1]);

    let lightness = lightnessForIndex(profile, index, total);
    if (mode === "Monochromatic") {
      const low = profile.lightness[0];
      const high = profile.lightness[1];
      lightness = low + (high - low) * (index / Math.max(1, total - 1));
    }
    if (mode === "Pastel") lightness = Math.max(lightness, 72);
    if (mode === "Luxury" && index === 0) lightness = Math.min(lightness, 28);
    lightness = clamp(lightness, 10, 94);

    palette.push(createColor(distinctRgb(hue, saturation, lightness, palette), {
      favorite: current.favorite,
      name: current.name
    }));
  }
  return palette;
}

function distinctRgb(hue, saturation, lightness, existing) {
  let rgb = hslToRgb(hue, saturation, lightness);
  let attempts = 0;
  while (attempts < 12 && existing.some((color) => labDistance(rgb, color.rgb) < 11)) {
    hue = normalizeHue(hue + randomInRange(9, 26));
    lightness = clamp(lightness + randomInRange(-10, 10), 12, 92);
    rgb = hslToRgb(hue, saturation, lightness);
    attempts += 1;
  }
  return rgb;
}

function generateBrandPalette(primaryHex) {
  const primary = hexToRgb(primaryHex);
  const [hue, saturation, lightness] = rgbToHsl(primary);
  const roles = [
    ["Primary", primary],
    ["Secondary", hslToRgb(hue + 34, clamp(saturation * 0.72, 24, 72), clamp(lightness + 6, 28, 76))],
    ["Accent", hslToRgb(hue + 178, clamp(saturation * 0.88, 36, 86), clamp(lightness + 3, 34, 76))],
    ["Background", hslToRgb(hue, 12, 98)],
    ["Surface", hslToRgb(hue, 10, 100)],
    ["Text", hslToRgb(hue, 16, 11)]
  ];
  const neutralLightness = { 50: 97, 100: 93, 200: 86, 300: 76, 400: 62, 500: 48, 600: 38, 700: 29, 800: 20, 900: 12 };
  Object.entries(neutralLightness).forEach(([step, value]) => {
    roles.push([`Neutral ${step}`, hslToRgb(hue, clamp(saturation * 0.08, 4, 14), value)]);
  });
  roles.push(["Success", hslToRgb(145, 58, 42)]);
  roles.push(["Warning", hslToRgb(42, 92, 54)]);
  roles.push(["Danger", hslToRgb(356, 76, 55)]);
  roles.push(["Information", hslToRgb(212, 78, 55)]);
  return roles.map(([name, rgb]) => createColor(rgb, { name }));
}

function loadSettings() {
  try {
    return { ...defaultSettings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") };
  } catch {
    return { ...defaultSettings };
  }
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
}

function getSavedPalettes() {
  try {
    const saved = JSON.parse(localStorage.getItem(PALETTES_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function setSavedPalettes(records) {
  localStorage.setItem(PALETTES_KEY, JSON.stringify(records));
}

function applySettings() {
  document.body.classList.toggle("light", state.settings.theme === "Light");
  document.documentElement.style.setProperty("--accent", state.settings.accentColor);
  document.documentElement.style.setProperty("--speed", `${state.settings.animationSpeed}ms`);
  el.modeSelect.value = state.settings.defaultHarmonyMode;
  el.countInput.value = String(state.settings.defaultColorCount);
}

function init() {
  MODES.forEach((mode) => {
    const option = document.createElement("option");
    option.value = mode;
    option.textContent = mode;
    el.modeSelect.appendChild(option);
  });
  applySettings();
  bindEvents();
  state.colors = generatePalette(Number(el.countInput.value), el.modeSelect.value);
  renderPalette();
}

function bindEvents() {
  el.newPaletteBtn.addEventListener("click", () => generateNewPalette());
  el.modeSelect.addEventListener("change", () => {
    state.settings.defaultHarmonyMode = el.modeSelect.value;
    saveSettings();
  });
  el.countInput.addEventListener("change", () => resizePalette(Number(el.countInput.value)));
  el.visionSelect.addEventListener("change", () => {
    state.visionMode = el.visionSelect.value;
    renderPalette(false);
  });
  el.imageExtractBtn.addEventListener("click", openImageExtractDialog);
  el.exportBtn.addEventListener("click", openExportDialog);
  el.savedBtn.addEventListener("click", openSavedDialog);
  el.moodBtn.addEventListener("click", openMoodDialog);
  el.brandBtn.addEventListener("click", openBrandDialog);
  el.contrastBtn.addEventListener("click", openContrastDialog);
  el.settingsBtn.addEventListener("click", openSettingsDialog);
  el.hiddenImageInput.addEventListener("change", () => {
    if (el.hiddenImageInput.files && el.hiddenImageInput.files[0]) {
      extractAndUseImage(el.hiddenImageInput.files[0], Number(el.countInput.value));
    }
    el.hiddenImageInput.value = "";
  });

  document.addEventListener("keydown", handleKeyboard);
  el.workspace.addEventListener("dragover", (event) => {
    event.preventDefault();
    el.workspace.classList.add("dragover");
  });
  el.workspace.addEventListener("dragleave", () => el.workspace.classList.remove("dragover"));
  el.workspace.addEventListener("drop", (event) => {
    event.preventDefault();
    el.workspace.classList.remove("dragover");
    const file = [...event.dataTransfer.files].find((item) => item.type.startsWith("image/"));
    if (file) extractAndUseImage(file, Number(el.countInput.value));
  });
}

function renderPalette(animate = true) {
  el.paletteStrip.style.setProperty("--color-count", String(state.colors.length));
  el.paletteStrip.textContent = "";
  state.selectedIndex = clamp(state.selectedIndex, 0, Math.max(0, state.colors.length - 1));

  state.colors.forEach((color, index) => {
    const displayRgb = simulateColorBlindness(color.rgb, state.visionMode);
    const displayHex = rgbToHex(displayRgb);
    const card = document.createElement("article");
    card.className = `color-card${index === state.selectedIndex ? " selected" : ""}${color.locked ? " locked" : ""}${animate ? " changed" : ""}`;
    card.tabIndex = 0;
    card.dataset.index = String(index);

    const preview = document.createElement("div");
    preview.className = "preview";
    preview.style.backgroundColor = displayHex;
    preview.title = "Open color editor";
    preview.addEventListener("click", (event) => {
      event.stopPropagation();
      selectColor(index);
      openColorEditor(index);
    });

    const badge = document.createElement("div");
    badge.className = "preview-badge";
    badge.textContent = color.locked ? "Locked" : state.visionMode;
    preview.appendChild(badge);

    const info = document.createElement("div");
    info.className = "card-info";
    const hex = document.createElement("div");
    hex.className = "hex-value";
    hex.textContent = colorHex(color);
    const rgb = document.createElement("div");
    rgb.className = "meta-value";
    rgb.textContent = formatRgb(color.rgb);
    const hsl = document.createElement("div");
    hsl.className = "meta-value";
    hsl.textContent = formatHsl(rgbToHsl(color.rgb));
    const actions = document.createElement("div");
    actions.className = "card-actions";
    actions.append(
      actionButton(color.locked ? "Unlock" : "Lock", () => toggleLock(index)),
      actionButton("Copy", () => copyColorHex(index)),
      actionButton(color.favorite ? "Saved" : "Fav", () => toggleFavorite(index))
    );
    info.append(hex, rgb, hsl, actions);
    card.append(preview, info);

    card.addEventListener("click", () => selectColor(index));
    card.addEventListener("dblclick", () => openColorEditor(index));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter") openColorEditor(index);
    });
    el.paletteStrip.appendChild(card);
  });
}

function actionButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    onClick();
  });
  return button;
}

function selectColor(index) {
  state.selectedIndex = clamp(index, 0, Math.max(0, state.colors.length - 1));
  renderPalette(false);
  if (state.settings.autoCopyHex) copyText(colorHex(state.colors[state.selectedIndex]), false);
}

function generateNewPalette(animate = true) {
  state.colors = generatePalette(Number(el.countInput.value), el.modeSelect.value, state.colors);
  renderPalette(animate);
  toast("Generated palette");
}

function resizePalette(nextCount) {
  const count = Math.round(clamp(nextCount || 5, 2, 12));
  el.countInput.value = String(count);
  state.settings.defaultColorCount = count;
  saveSettings();

  if (count < state.colors.length) {
    state.colors = state.colors.slice(0, count);
    state.selectedIndex = Math.min(state.selectedIndex, count - 1);
    renderPalette();
    return;
  }

  if (count > state.colors.length) {
    const locked = Array.from({ length: count }, (_, index) => {
      if (state.colors[index]) return { ...state.colors[index], rgb: [...state.colors[index].rgb], locked: true };
      return createColor([0, 0, 0]);
    });
    const generated = generatePalette(count, el.modeSelect.value, locked);
    state.colors.forEach((color, index) => {
      generated[index].locked = color.locked;
      generated[index].favorite = color.favorite;
      generated[index].name = color.name;
    });
    state.colors = generated;
    renderPalette();
  }
}

function toggleLock(index) {
  if (!state.colors[index]) return;
  state.colors[index].locked = !state.colors[index].locked;
  renderPalette(false);
}

function toggleFavorite(index) {
  if (!state.colors[index]) return;
  state.colors[index].favorite = !state.colors[index].favorite;
  renderPalette(false);
}

function removeSelectedColor() {
  if (state.colors.length <= 2) {
    toast("A palette needs at least 2 colors");
    return;
  }
  state.colors.splice(state.selectedIndex, 1);
  state.selectedIndex = Math.min(state.selectedIndex, state.colors.length - 1);
  el.countInput.value = String(state.colors.length);
  renderPalette();
}

function addColor() {
  resizePalette(Math.min(12, state.colors.length + 1));
}

function copyColorHex(index) {
  if (!state.colors[index]) return;
  copyText(colorHex(state.colors[index]));
}

function copySelectedRgb() {
  if (!state.colors[state.selectedIndex]) return;
  copyText(formatRgb(state.colors[state.selectedIndex].rgb));
}

function copyText(text, showToast = true) {
  const fallback = () => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(fallback);
  } else {
    fallback();
  }
  if (showToast) toast(`Copied ${text}`);
}

function handleKeyboard(event) {
  const tag = event.target.tagName;
  const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(tag);
  if (isTyping) return;

  if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "c") {
    event.preventDefault();
    copySelectedRgb();
    return;
  }
  if (event.ctrlKey && event.key.toLowerCase() === "c") {
    event.preventDefault();
    copyColorHex(state.selectedIndex);
    return;
  }
  if (event.ctrlKey && event.key.toLowerCase() === "s") {
    event.preventDefault();
    openSaveDialog();
    return;
  }
  if (event.ctrlKey && event.key.toLowerCase() === "e") {
    event.preventDefault();
    openExportDialog();
    return;
  }
  if (event.ctrlKey && event.key.toLowerCase() === "o") {
    event.preventDefault();
    openImageExtractDialog();
    return;
  }
  if (event.code === "Space") {
    event.preventDefault();
    generateNewPalette();
  } else if (event.key.toLowerCase() === "l") {
    toggleLock(state.selectedIndex);
  } else if (event.key === "Delete") {
    removeSelectedColor();
  } else if (event.key === "+" || event.key === "=") {
    addColor();
  } else if (event.key === "-") {
    removeSelectedColor();
  } else if (event.key === "ArrowRight") {
    selectColor(Math.min(state.colors.length - 1, state.selectedIndex + 1));
  } else if (event.key === "ArrowLeft") {
    selectColor(Math.max(0, state.selectedIndex - 1));
  }
}

function openModal(title, body, actions = [], options = {}) {
  el.modalRoot.textContent = "";
  el.modalRoot.classList.add("open");
  const modal = document.createElement("section");
  modal.className = `modal${options.small ? " small" : ""}`;
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");

  const header = document.createElement("header");
  header.className = "modal-header";
  const heading = document.createElement("h2");
  heading.className = "modal-title";
  heading.textContent = title;
  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.textContent = "Close";
  closeButton.addEventListener("click", closeModal);
  header.append(heading, closeButton);

  const content = document.createElement("div");
  content.className = "modal-body";
  content.append(body);

  const footer = document.createElement("footer");
  footer.className = "modal-actions";
  actions.forEach((action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action.label;
    if (action.primary) button.classList.add("primary-command");
    if (action.className) button.classList.add(action.className);
    button.addEventListener("click", () => action.onClick(closeModal));
    footer.appendChild(button);
  });

  modal.append(header, content, footer);
  el.modalRoot.appendChild(modal);
  el.modalRoot.addEventListener("click", closeOnBackdrop);
  closeButton.focus();
}

function closeOnBackdrop(event) {
  if (event.target === el.modalRoot) closeModal();
}

function closeModal() {
  el.modalRoot.classList.remove("open");
  el.modalRoot.textContent = "";
  el.modalRoot.removeEventListener("click", closeOnBackdrop);
}

function field(labelText, input) {
  const label = document.createElement("label");
  label.textContent = labelText;
  return [label, input];
}

function textInput(value = "") {
  const input = document.createElement("input");
  input.type = "text";
  input.value = value;
  return input;
}

function numberInput(value, min, max) {
  const input = document.createElement("input");
  input.type = "number";
  input.min = String(min);
  input.max = String(max);
  input.value = String(Math.round(value));
  return input;
}

function selectInput(options, value) {
  const select = document.createElement("select");
  options.forEach((optionValue) => {
    const option = document.createElement("option");
    option.value = optionValue;
    option.textContent = optionValue;
    select.appendChild(option);
  });
  select.value = value;
  return select;
}

function openColorEditor(index) {
  const original = state.colors[index];
  if (!original) return;
  let current = createColor(original.rgb, original);

  const body = document.createElement("div");
  body.className = "stack";
  const preview = document.createElement("div");
  preview.className = "editor-preview";
  const form = document.createElement("div");
  form.className = "form-grid";

  const hex = textInput(colorHex(current));
  const rgbInputs = current.rgb.map((value) => numberInput(value, 0, 255));
  const hslInputs = rgbToHsl(current.rgb).map((value, inputIndex) => numberInput(value, inputIndex === 0 ? 0 : 0, inputIndex === 0 ? 359 : 100));
  const hsvInputs = rgbToHsv(current.rgb).map((value, inputIndex) => numberInput(value, inputIndex === 0 ? 0 : 0, inputIndex === 0 ? 359 : 100));
  const cmyk = document.createElement("div");
  const lab = document.createElement("div");

  form.append(...field("HEX", hex));
  form.append(...field("RGB", inlineFields(["R", "G", "B"], rgbInputs)));
  form.append(...field("HSL", inlineFields(["H", "S", "L"], hslInputs)));
  form.append(...field("HSV", inlineFields(["H", "S", "V"], hsvInputs)));
  form.append(...field("CMYK", cmyk));
  form.append(...field("LAB", lab));
  body.append(preview, form);

  let syncing = false;
  const refresh = () => {
    syncing = true;
    preview.style.backgroundColor = colorHex(current);
    hex.value = colorHex(current);
    current.rgb.forEach((value, inputIndex) => { rgbInputs[inputIndex].value = String(value); });
    rgbToHsl(current.rgb).forEach((value, inputIndex) => { hslInputs[inputIndex].value = String(Math.round(value)); });
    rgbToHsv(current.rgb).forEach((value, inputIndex) => { hsvInputs[inputIndex].value = String(Math.round(value)); });
    cmyk.textContent = formatCmyk(rgbToCmyk(current.rgb));
    lab.textContent = formatLab(rgbToLab(current.rgb));
    syncing = false;
  };

  hex.addEventListener("change", () => {
    if (syncing) return;
    try {
      current = createColor(hexToRgb(hex.value), current);
      refresh();
    } catch {
      hex.value = colorHex(current);
    }
  });
  rgbInputs.forEach((input) => input.addEventListener("input", () => {
    if (syncing) return;
    current = createColor(rgbInputs.map((item) => Number(item.value)), current);
    refresh();
  }));
  hslInputs.forEach((input) => input.addEventListener("input", () => {
    if (syncing) return;
    current = createColor(hslToRgb(Number(hslInputs[0].value), Number(hslInputs[1].value), Number(hslInputs[2].value)), current);
    refresh();
  }));
  hsvInputs.forEach((input) => input.addEventListener("input", () => {
    if (syncing) return;
    current = createColor(hsvToRgb(Number(hsvInputs[0].value), Number(hsvInputs[1].value), Number(hsvInputs[2].value)), current);
    refresh();
  }));
  refresh();

  openModal("Color Editor", body, [
    { label: "Cancel", onClick: (close) => close() },
    { label: "Save Color", primary: true, onClick: (close) => {
      state.colors[index] = createColor(current.rgb, { locked: original.locked, favorite: original.favorite, name: original.name });
      renderPalette();
      close();
    } }
  ], { small: false });
}

function inlineFields(labels, inputs) {
  const wrapper = document.createElement("div");
  wrapper.className = "inline-grid";
  labels.forEach((labelText, index) => {
    const item = document.createElement("label");
    item.textContent = labelText;
    item.appendChild(inputs[index]);
    wrapper.appendChild(item);
  });
  return wrapper;
}

function openSaveDialog() {
  const body = document.createElement("div");
  body.className = "form-grid";
  const name = textInput("Untitled Palette");
  const tags = textInput("");
  const favorite = document.createElement("input");
  favorite.type = "checkbox";
  body.append(...field("Name", name));
  body.append(...field("Tags", tags));
  body.append(...field("Favorite", favorite));
  openModal("Save Palette", body, [
    { label: "Cancel", onClick: (close) => close() },
    { label: "Save", primary: true, onClick: (close) => {
      saveCurrentPalette(name.value, tags.value, favorite.checked);
      close();
    } }
  ], { small: true });
}

function saveCurrentPalette(name, tagsText, favorite) {
  const now = new Date().toISOString();
  const records = getSavedPalettes();
  records.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    name: name.trim() || "Untitled Palette",
    colors: state.colors.map(colorHex),
    tags: tagsText.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean),
    favorite: Boolean(favorite),
    createdAt: now,
    updatedAt: now,
    usedAt: now
  });
  setSavedPalettes(records);
  toast("Saved palette");
}

function openSavedDialog() {
  const body = document.createElement("div");
  body.className = "stack";
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Search by name, tag, or color";
  const list = document.createElement("div");
  list.className = "list";
  body.append(search, list);

  const render = () => {
    const query = search.value.trim().toLowerCase();
    const records = getSavedPalettes()
      .filter((record) => {
        if (!query) return true;
        return [record.name, record.colors.join(" "), (record.tags || []).join(" ")].join(" ").toLowerCase().includes(query);
      })
      .sort((a, b) => Number(Boolean(b.favorite)) - Number(Boolean(a.favorite)) || String(b.updatedAt).localeCompare(String(a.updatedAt)));
    list.textContent = "";
    if (!records.length) {
      const empty = document.createElement("div");
      empty.className = "muted";
      empty.textContent = "No saved palettes found.";
      list.appendChild(empty);
      return;
    }
    records.forEach((record) => {
      const item = document.createElement("div");
      item.className = "list-item";
      const swatch = document.createElement("div");
      swatch.className = "swatch";
      swatch.style.backgroundColor = record.colors[0] || "#FFFFFF";
      const copy = document.createElement("div");
      const title = document.createElement("div");
      title.className = "item-title";
      title.textContent = `${record.favorite ? "* " : ""}${record.name}`;
      const meta = document.createElement("div");
      meta.className = "item-meta";
      meta.textContent = record.colors.join(" ");
      const tagRow = document.createElement("div");
      tagRow.className = "tag-row";
      (record.tags || []).forEach((tagText) => {
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = tagText;
        tagRow.appendChild(tag);
      });
      copy.append(title, meta, tagRow);
      const actions = document.createElement("div");
      actions.className = "card-actions";
      actions.append(
        actionButton("Load", () => loadSavedPalette(record.id)),
        actionButton("Rename", () => renameSavedPalette(record.id, render)),
        actionButton(record.favorite ? "Unfav" : "Fav", () => favoriteSavedPalette(record.id, render)),
        actionButton("Delete", () => deleteSavedPalette(record.id, render))
      );
      item.append(swatch, copy, actions);
      list.appendChild(item);
    });
  };

  search.addEventListener("input", render);
  render();
  openModal("Saved Palettes", body, [
    { label: "Close", onClick: (close) => close() }
  ]);
}

function loadSavedPalette(id) {
  const records = getSavedPalettes();
  const record = records.find((item) => item.id === id);
  if (!record) return;
  record.usedAt = new Date().toISOString();
  setSavedPalettes(records);
  state.colors = record.colors.map((hex, index) => createColor(hexToRgb(hex), { name: `Color ${index + 1}` }));
  el.countInput.value = String(state.colors.length);
  state.selectedIndex = 0;
  renderPalette();
  closeModal();
  toast("Loaded palette");
}

function renameSavedPalette(id, rerender) {
  const records = getSavedPalettes();
  const record = records.find((item) => item.id === id);
  if (!record) return;
  const next = prompt("Palette name", record.name);
  if (!next) return;
  record.name = next.trim() || record.name;
  record.updatedAt = new Date().toISOString();
  setSavedPalettes(records);
  rerender();
}

function favoriteSavedPalette(id, rerender) {
  const records = getSavedPalettes();
  const record = records.find((item) => item.id === id);
  if (!record) return;
  record.favorite = !record.favorite;
  record.updatedAt = new Date().toISOString();
  setSavedPalettes(records);
  rerender();
}

function deleteSavedPalette(id, rerender) {
  if (!confirm("Delete this palette?")) return;
  setSavedPalettes(getSavedPalettes().filter((record) => record.id !== id));
  rerender();
}

function openMoodDialog() {
  const body = document.createElement("div");
  body.className = "form-grid";
  const mood = selectInput([
    "Luxury",
    "Coffee Shop",
    "Minimal",
    "Japanese",
    "Scandinavian",
    "Cyberpunk",
    "Wedding",
    "Nature",
    "Autumn",
    "Summer",
    "Fashion",
    "Editorial",
    "Streetwear"
  ], "Luxury");
  mood.contentEditable = "true";
  body.append(...field("Mood", mood));
  openModal("Mood Generator", body, [
    { label: "Cancel", onClick: (close) => close() },
    { label: "Generate", primary: true, onClick: (close) => {
      state.colors = generatePalette(Number(el.countInput.value), "Random", state.colors, mood.value);
      renderPalette();
      close();
      toast(`Generated ${mood.value} palette`);
    } }
  ], { small: true });
}

function openBrandDialog() {
  let brandColors = [];
  const body = document.createElement("div");
  body.className = "stack";
  const row = document.createElement("div");
  row.className = "inline-grid";
  const primary = textInput("#5B7CFA");
  const picker = document.createElement("input");
  picker.type = "color";
  picker.value = "#5B7CFA";
  const generate = document.createElement("button");
  generate.type = "button";
  generate.textContent = "Generate";
  row.append(primary, picker, generate);
  const list = document.createElement("div");
  list.className = "list";
  body.append(row, list);

  const render = () => {
    list.textContent = "";
    try {
      brandColors = generateBrandPalette(primary.value);
    } catch (error) {
      const message = document.createElement("div");
      message.className = "danger";
      message.textContent = error.message;
      list.appendChild(message);
      return;
    }
    brandColors.forEach((color) => list.appendChild(colorListItem(color.name, color)));
  };
  picker.addEventListener("input", () => {
    primary.value = picker.value.toUpperCase();
    render();
  });
  primary.addEventListener("change", () => {
    try {
      primary.value = normalizeHex(primary.value);
      picker.value = primary.value;
    } catch {
      primary.value = picker.value.toUpperCase();
    }
    render();
  });
  generate.addEventListener("click", render);
  render();

  openModal("Brand Palette", body, [
    { label: "Cancel", onClick: (close) => close() },
    { label: "Use First 12", primary: true, onClick: (close) => {
      state.colors = brandColors.slice(0, 12);
      el.countInput.value = String(state.colors.length);
      state.selectedIndex = 0;
      renderPalette();
      close();
    } }
  ]);
}

function openSettingsDialog() {
  const body = document.createElement("div");
  body.className = "form-grid";
  const theme = selectInput(["Dark", "Light"], state.settings.theme);
  const accent = document.createElement("input");
  accent.type = "color";
  accent.value = state.settings.accentColor;
  const speed = numberInput(state.settings.animationSpeed, 0, 420);
  const count = numberInput(state.settings.defaultColorCount, 2, 12);
  const mode = selectInput(MODES, state.settings.defaultHarmonyMode);
  const autoCopy = document.createElement("input");
  autoCopy.type = "checkbox";
  autoCopy.checked = state.settings.autoCopyHex;
  body.append(...field("Mode", theme));
  body.append(...field("Accent", accent));
  body.append(...field("Animation speed", speed));
  body.append(...field("Default colors", count));
  body.append(...field("Default harmony", mode));
  body.append(...field("Auto copy HEX", autoCopy));

  openModal("Settings", body, [
    { label: "Cancel", onClick: (close) => close() },
    { label: "Save", primary: true, onClick: (close) => {
      state.settings = {
        theme: theme.value,
        accentColor: accent.value.toUpperCase(),
        animationSpeed: Math.round(clamp(Number(speed.value), 0, 420)),
        defaultColorCount: Math.round(clamp(Number(count.value), 2, 12)),
        defaultHarmonyMode: mode.value,
        autoCopyHex: autoCopy.checked
      };
      saveSettings();
      applySettings();
      renderPalette(false);
      close();
      toast("Settings saved");
    } }
  ], { small: true });
}

function openContrastDialog() {
  const body = document.createElement("div");
  body.className = "stack";
  const form = document.createElement("div");
  form.className = "form-grid";
  const fg = selectInput(state.colors.map((color, index) => `${index + 1}: ${colorHex(color)}`), `1: ${colorHex(state.colors[0])}`);
  const bg = selectInput(state.colors.map((color, index) => `${index + 1}: ${colorHex(color)}`), `${Math.min(2, state.colors.length)}: ${colorHex(state.colors[Math.min(1, state.colors.length - 1)])}`);
  const report = document.createElement("div");
  form.append(...field("Foreground", fg));
  form.append(...field("Background", bg));
  form.append(...field("Result", report));
  const list = document.createElement("div");
  list.className = "list";
  body.append(form, list);

  const selectedIndex = (select) => Number(select.value.split(":")[0]) - 1;
  const render = () => {
    const foreground = state.colors[selectedIndex(fg)];
    const background = state.colors[selectedIndex(bg)];
    const ratio = contrastRatio(foreground.rgb, background.rgb);
    report.textContent = `${ratio.toFixed(2)}:1 ${wcagRating(ratio)}`;
    list.textContent = "";
    Object.keys(VISION_MATRICES).forEach((mode) => {
      const simFg = simulateColorBlindness(foreground.rgb, mode);
      const simBg = simulateColorBlindness(background.rgb, mode);
      const simRatio = contrastRatio(simFg, simBg);
      const item = colorListItem(`${mode}: ${simRatio.toFixed(2)}:1 ${wcagRating(simRatio)}`, createColor(simBg));
      list.appendChild(item);
    });
  };
  fg.addEventListener("change", render);
  bg.addEventListener("change", render);
  render();
  openModal("Contrast Checker", body, [
    { label: "Close", onClick: (close) => close() }
  ]);
}

function colorListItem(label, color) {
  const item = document.createElement("div");
  item.className = "list-item";
  const swatch = document.createElement("div");
  swatch.className = "swatch";
  swatch.style.backgroundColor = colorHex(color);
  const copy = document.createElement("div");
  const title = document.createElement("div");
  title.className = "item-title";
  title.textContent = label;
  const meta = document.createElement("div");
  meta.className = "item-meta";
  meta.textContent = `${colorHex(color)}  ${formatRgb(color.rgb)}  ${formatHsl(rgbToHsl(color.rgb))}`;
  copy.append(title, meta);
  const button = actionButton("Copy", () => copyText(colorHex(color)));
  item.append(swatch, copy, button);
  return item;
}

function openImageExtractDialog() {
  const body = document.createElement("div");
  body.className = "stack";
  const controls = document.createElement("div");
  controls.className = "inline-grid";
  const count = selectInput(["3", "5", "8", "10"], String([3, 5, 8, 10].includes(Number(el.countInput.value)) ? Number(el.countInput.value) : 5));
  const choose = document.createElement("button");
  choose.type = "button";
  choose.textContent = "Choose Image";
  controls.append(count, choose);
  const drop = document.createElement("div");
  drop.className = "drop-zone";
  drop.textContent = "Drop an image here";
  const result = document.createElement("div");
  result.className = "list";
  body.append(controls, drop, result);

  let extracted = [];
  const useFile = (file) => {
    result.textContent = "";
    const loading = document.createElement("div");
    loading.className = "muted";
    loading.textContent = "Extracting colors...";
    result.appendChild(loading);
    extractImagePalette(file, Number(count.value)).then((data) => {
      extracted = data.palette;
      result.textContent = "";
      [["Dominant", data.dominant], ["Accent", data.accent], ["Neutral", data.neutral], ["Palette", data.palette]].forEach(([group, colors]) => {
        const header = document.createElement("div");
        header.className = "item-title";
        header.textContent = group;
        result.appendChild(header);
        colors.forEach((color) => result.appendChild(colorListItem(" ", color)));
      });
    }).catch((error) => {
      result.textContent = "";
      const message = document.createElement("div");
      message.className = "danger";
      message.textContent = `Could not extract colors: ${error.message}`;
      result.appendChild(message);
    });
  };

  choose.addEventListener("click", () => el.hiddenImageInput.click());
  drop.addEventListener("dragover", (event) => {
    event.preventDefault();
    drop.classList.add("dragover");
  });
  drop.addEventListener("dragleave", () => drop.classList.remove("dragover"));
  drop.addEventListener("drop", (event) => {
    event.preventDefault();
    drop.classList.remove("dragover");
    const file = [...event.dataTransfer.files].find((item) => item.type.startsWith("image/"));
    if (file) useFile(file);
  });

  const localInput = document.createElement("input");
  localInput.type = "file";
  localInput.accept = "image/*";
  localInput.hidden = true;
  localInput.addEventListener("change", () => {
    if (localInput.files && localInput.files[0]) useFile(localInput.files[0]);
  });
  body.appendChild(localInput);
  choose.addEventListener("click", () => localInput.click());

  openModal("Image Palette Extraction", body, [
    { label: "Cancel", onClick: (close) => close() },
    { label: "Use Palette", primary: true, onClick: (close) => {
      if (!extracted.length) {
        toast("Extract an image first");
        return;
      }
      state.colors = extracted;
      el.countInput.value = String(state.colors.length);
      state.selectedIndex = 0;
      renderPalette();
      close();
    } }
  ]);
}

function extractAndUseImage(file, count) {
  toast("Extracting image palette");
  extractImagePalette(file, count).then((data) => {
    state.colors = data.palette;
    el.countInput.value = String(state.colors.length);
    state.selectedIndex = 0;
    renderPalette();
    toast("Extracted image palette");
  }).catch((error) => toast(`Image extraction failed: ${error.message}`));
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The image could not be loaded"));
    image.src = URL.createObjectURL(file);
  });
}

async function extractImagePalette(file, count) {
  const image = await loadImage(file);
  const canvas = document.createElement("canvas");
  const maxSize = 560;
  const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight));
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(image.src);

  const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const pixels = [];
  const step = Math.max(1, Math.floor(data.length / 4 / 9000));
  for (let index = 0; index < data.length; index += 4 * step) {
    const alpha = data[index + 3];
    if (alpha < 180) continue;
    pixels.push([data[index], data[index + 1], data[index + 2]]);
  }
  if (pixels.length < 3) throw new Error("Not enough visible pixels");

  const clusterCount = Math.min(Math.max(count * 2, 8), 16, pixels.length);
  const clusters = kmeans(pixels, clusterCount, 18);
  const ordered = clusters
    .filter((cluster) => cluster.count > 0)
    .sort((a, b) => b.count - a.count)
    .map((cluster) => createColor(cluster.center));

  const dominant = uniqueColors(ordered, 10).slice(0, count);
  const accent = uniqueColors(ordered.filter((color) => {
    const hsl = rgbToHsl(color.rgb);
    return hsl[1] >= 38 && hsl[2] >= 24 && hsl[2] <= 78;
  }), 12).slice(0, count);
  const neutral = uniqueColors(ordered.filter((color) => {
    const hsl = rgbToHsl(color.rgb);
    return hsl[1] <= 18 && hsl[2] >= 12 && hsl[2] <= 94;
  }), 7).slice(0, count);
  const palette = uniqueColors([
    ...dominant.slice(0, Math.max(1, Math.floor(count / 2))),
    ...accent.slice(0, Math.max(1, Math.floor(count / 3))),
    ...neutral.slice(0, 2),
    ...dominant,
    ...accent,
    ...neutral
  ], 8).slice(0, count);
  return { dominant, accent, neutral, palette };
}

function kmeans(pixels, count, iterations) {
  const centers = Array.from({ length: count }, (_, index) => [...pixels[Math.floor(index * pixels.length / count)]]);
  let labels = new Array(pixels.length).fill(0);
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const sums = Array.from({ length: count }, () => [0, 0, 0, 0]);
    pixels.forEach((pixel, pixelIndex) => {
      let best = 0;
      let bestDistance = Infinity;
      centers.forEach((center, centerIndex) => {
        const distance = (pixel[0] - center[0]) ** 2 + (pixel[1] - center[1]) ** 2 + (pixel[2] - center[2]) ** 2;
        if (distance < bestDistance) {
          bestDistance = distance;
          best = centerIndex;
        }
      });
      labels[pixelIndex] = best;
      sums[best][0] += pixel[0];
      sums[best][1] += pixel[1];
      sums[best][2] += pixel[2];
      sums[best][3] += 1;
    });
    sums.forEach((sum, index) => {
      if (sum[3] > 0) {
        centers[index] = [sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3]];
      }
    });
  }
  const counts = new Array(count).fill(0);
  labels.forEach((label) => { counts[label] += 1; });
  return centers.map((center, index) => ({
    center: center.map(clampInt),
    count: counts[index]
  }));
}

function uniqueColors(colors, minimumDistance) {
  const unique = [];
  colors.forEach((color) => {
    if (unique.every((existing) => labDistance(color.rgb, existing.rgb) >= minimumDistance)) {
      unique.push(color);
    }
  });
  return unique;
}

function openExportDialog() {
  const body = document.createElement("div");
  body.className = "form-grid";
  const name = textInput("Palette");
  const format = selectInput(EXPORT_FORMATS, "CSS Variables");
  const filename = textInput("palette.css");
  body.append(...field("Name", name));
  body.append(...field("Format", format));
  body.append(...field("File", filename));
  format.addEventListener("change", () => {
    filename.value = withExtension(filename.value || "palette", extensionFor(format.value));
  });

  openModal("Export Palette", body, [
    { label: "Cancel", onClick: (close) => close() },
    { label: "Download", primary: true, onClick: async (close) => {
      const file = withExtension(filename.value || "palette", extensionFor(format.value));
      const blob = await exportBlob(format.value, state.colors, name.value || "Palette");
      downloadBlob(blob, file);
      close();
      toast(`Exported ${file}`);
    } }
  ], { small: true });
}

function extensionFor(format) {
  return {
    "CSS Variables": ".css",
    SCSS: ".scss",
    "Tailwind Config": ".js",
    JSON: ".json",
    SVG: ".svg",
    PNG: ".png",
    "Adobe ASE": ".ase",
    "PDF Palette Sheet": ".pdf"
  }[format];
}

function withExtension(name, extension) {
  const clean = name.trim() || "palette";
  return clean.replace(/\.[a-z0-9]+$/i, "") + extension;
}

async function exportBlob(format, colors, paletteName) {
  if (format === "CSS Variables") return new Blob([toCss(colors)], { type: "text/css" });
  if (format === "SCSS") return new Blob([toScss(colors)], { type: "text/plain" });
  if (format === "Tailwind Config") return new Blob([toTailwind(colors)], { type: "text/javascript" });
  if (format === "JSON") return new Blob([toJson(colors, paletteName)], { type: "application/json" });
  if (format === "SVG") return new Blob([toSvg(colors, paletteName)], { type: "image/svg+xml" });
  if (format === "PNG") return canvasToBlob(paletteCanvas(colors, paletteName));
  if (format === "Adobe ASE") return new Blob([toAse(colors)], { type: "application/octet-stream" });
  if (format === "PDF Palette Sheet") return new Blob([toPdf(colors, paletteName)], { type: "application/pdf" });
  throw new Error(`Unsupported format: ${format}`);
}

function cssName(index, color) {
  const raw = color.name ? color.name.toLowerCase() : `color-${index + 1}`;
  return raw.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `color-${index + 1}`;
}

function toCss(colors) {
  return `:root {\n${colors.map((color, index) => `  --${cssName(index, color)}: ${colorHex(color)};`).join("\n")}\n}\n`;
}

function toScss(colors) {
  return `${colors.map((color, index) => `$${cssName(index, color)}: ${colorHex(color)};`).join("\n")}\n`;
}

function toTailwind(colors) {
  const entries = colors.map((color, index) => `        '${cssName(index, color)}': '${colorHex(color)}'`).join(",\n");
  return `module.exports = {\n  theme: {\n    extend: {\n      colors: {\n${entries}\n      }\n    }\n  }\n};\n`;
}

function toJson(colors, paletteName) {
  return JSON.stringify({
    name: paletteName,
    colors: colors.map((color, index) => ({
      name: color.name || `Color ${index + 1}`,
      hex: colorHex(color),
      rgb: color.rgb,
      hsl: rgbToHsl(color.rgb).map((value) => Number(value.toFixed(2))),
      hsv: rgbToHsv(color.rgb).map((value) => Number(value.toFixed(2))),
      cmyk: rgbToCmyk(color.rgb).map((value) => Number(value.toFixed(2))),
      lab: rgbToLab(color.rgb).map((value) => Number(value.toFixed(2)))
    }))
  }, null, 2);
}

function xmlEscape(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&apos;" }[char]));
}

function toSvg(colors, paletteName) {
  const width = Math.max(640, colors.length * 160);
  const height = 260;
  const swatchWidth = width / colors.length;
  const rects = colors.map((color, index) => {
    const x = index * swatchWidth;
    const text = rgbToHex(bestTextColor(color.rgb));
    return [
      `<rect x="${x.toFixed(2)}" y="0" width="${swatchWidth.toFixed(2)}" height="${height}" fill="${colorHex(color)}" />`,
      `<text x="${(x + 18).toFixed(2)}" y="${height - 54}" fill="${text}" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="700">${colorHex(color)}</text>`,
      `<text x="${(x + 18).toFixed(2)}" y="${height - 28}" fill="${text}" font-family="Inter, Arial, sans-serif" font-size="13">${formatRgb(color.rgb)}</text>`
    ].join("\n  ");
  }).join("\n  ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${xmlEscape(paletteName)}">\n  ${rects}\n</svg>\n`;
}

function paletteCanvas(colors, paletteName) {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 900;
  const context = canvas.getContext("2d");
  context.fillStyle = "#F8F8F8";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#121214";
  context.font = "700 54px Segoe UI, Arial";
  context.fillText(paletteName, 60, 90);
  const top = 150;
  const swatchWidth = (canvas.width - 120) / colors.length;
  const swatchHeight = canvas.height - top - 90;
  colors.forEach((color, index) => {
    const x = 60 + index * swatchWidth;
    context.fillStyle = colorHex(color);
    context.fillRect(x, top, swatchWidth, swatchHeight);
    context.fillStyle = rgbToHex(bestTextColor(color.rgb));
    context.font = "700 30px Segoe UI, Arial";
    context.fillText(colorHex(color), x + 22, top + swatchHeight - 72);
    context.font = "20px Segoe UI, Arial";
    context.fillText(formatRgb(color.rgb), x + 22, top + swatchHeight - 36);
  });
  return canvas;
}

function canvasToBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}

function toAse(colors) {
  const bytes = [];
  const pushByte = (value) => bytes.push(value & 0xff);
  const pushU16 = (value) => { pushByte(value >> 8); pushByte(value); };
  const pushU32 = (value) => { pushByte(value >> 24); pushByte(value >> 16); pushByte(value >> 8); pushByte(value); };
  const pushAscii = (text) => [...text].forEach((char) => pushByte(char.charCodeAt(0)));
  const pushFloat = (value) => {
    const buffer = new ArrayBuffer(4);
    new DataView(buffer).setFloat32(0, value, false);
    new Uint8Array(buffer).forEach(pushByte);
  };

  pushAscii("ASEF");
  pushU16(1);
  pushU16(0);
  pushU32(colors.length);
  colors.forEach((color, index) => {
    const payload = [];
    const pByte = (value) => payload.push(value & 0xff);
    const pU16 = (value) => { pByte(value >> 8); pByte(value); };
    const pAscii = (text) => [...text].forEach((char) => pByte(char.charCodeAt(0)));
    const pFloat = (value) => {
      const buffer = new ArrayBuffer(4);
      new DataView(buffer).setFloat32(0, value, false);
      new Uint8Array(buffer).forEach(pByte);
    };
    const name = color.name || `Color ${index + 1}`;
    pU16(name.length + 1);
    [...name].forEach((char) => pU16(char.charCodeAt(0)));
    pU16(0);
    pAscii("RGB ");
    pFloat(color.rgb[0] / 255);
    pFloat(color.rgb[1] / 255);
    pFloat(color.rgb[2] / 255);
    pU16(0);
    pushU16(0x0001);
    pushU32(payload.length);
    payload.forEach(pushByte);
  });
  return new Uint8Array(bytes);
}

function pdfEscape(value) {
  return String(value).replace(/[\\()]/g, "\\$&");
}

function toPdf(colors, paletteName) {
  const pageW = 792;
  const pageH = 612;
  const swatchW = (pageW - 80) / colors.length;
  let content = `BT /F1 28 Tf 40 ${pageH - 52} Td (${pdfEscape(paletteName)}) Tj ET\n`;
  colors.forEach((color, index) => {
    const x = 40 + index * swatchW;
    const y = 190;
    const [r, g, b] = color.rgb.map((value) => (value / 255).toFixed(4));
    content += `${r} ${g} ${b} rg ${x.toFixed(2)} ${y} ${swatchW.toFixed(2)} 330 re f\n`;
    const text = bestTextColor(color.rgb).map((value) => (value / 255).toFixed(4));
    content += `${text[0]} ${text[1]} ${text[2]} rg BT /F1 13 Tf ${(x + 10).toFixed(2)} ${y + 42} Td (${pdfEscape(colorHex(color))}) Tj ET\n`;
    content += `${text[0]} ${text[1]} ${text[2]} rg BT /F1 9 Tf ${(x + 10).toFixed(2)} ${y + 22} Td (${pdfEscape(formatRgb(color.rgb))}) Tj ET\n`;
  });
  content += "0.07 0.07 0.08 rg\n";
  colors.forEach((color, index) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    const x = 40 + col * 250;
    const y = 145 - row * 32;
    const details = `${colorHex(color)}  ${formatHsl(rgbToHsl(color.rgb))}  ${formatCmyk(rgbToCmyk(color.rgb))}`;
    content += `BT /F1 9 Tf ${x} ${y} Td (${pdfEscape(details)}) Tj ET\n`;
  });

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>`,
    `<< /Length ${content.length} >>\nstream\n${content}endstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return pdf;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function toast(message) {
  el.toast.textContent = message;
  el.toast.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.toast.classList.remove("show"), 2200);
}

init();
