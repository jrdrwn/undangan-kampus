export type ThemeKey = "terang-resmi" | "gelap-resmi" | "kampus-hangat";

export interface ThemePalette {
  id: ThemeKey;
  label: string;
  description: string;
  vars: Record<string, string>;
}

export const THEMES: Record<ThemeKey, ThemePalette> = {
  "terang-resmi": {
    id: "terang-resmi",
    label: "Ivory Classic",
    description: "Putih gading dan biru navy dengan bingkai lengkung. Paling pas untuk wisuda atau acara keluarga.",
    vars: {
      "--bg-page": "#F7F4EE",
      "--bg-surface": "#FCFBF8",
      "--bg-subtle": "#EFEAE0",
      "--bg-tint": "#E9E3D7",
      "--text-primary": "#16181D",
      "--text-secondary": "#474B54",
      "--text-muted": "#72767F",
      "--accent": "#1B324D",
      "--accent-hover": "#122337",
      "--accent-text": "#FAF8F4",
      "--accent-soft": "#E7ECF2",
      "--gold": "#9A7B4F",
      "--border": "#DDD5C7",
      "--hairline": "rgba(22, 24, 29, 0.13)",
      "--danger": "#A62626",
      "--danger-soft": "#FBEAEA",
      "--success": "#1F5E3B",
      "--success-soft": "#E6F3EC",
      "--cover-bg": "#15263B",
      "--cover-surface": "#1A2E47",
      "--cover-text": "#F7F4EE",
      "--cover-muted": "#C4CCD6",
      "--cover-accent": "#D4B684",
      "--cover-hairline": "rgba(212, 182, 132, 0.32)",
      "--cover-btn-bg": "#F7F4EE",
      "--cover-btn-text": "#15263B",
    },
  },
  "gelap-resmi": {
    id: "gelap-resmi",
    label: "Midnight Gold",
    description: "Hitam pekat dengan garis sudut emas. Cocok buat yang mau undangan terlihat elegan dan beda.",
    vars: {
      "--bg-page": "#101214",
      "--bg-surface": "#16191D",
      "--bg-subtle": "#1E2228",
      "--bg-tint": "#232830",
      "--text-primary": "#F3EFE6",
      "--text-secondary": "#C2BFB8",
      "--text-muted": "#8C8B87",
      "--accent": "#CFA968",
      "--accent-hover": "#BC9654",
      "--accent-text": "#101214",
      "--accent-soft": "#262118",
      "--gold": "#CFA968",
      "--border": "#2A2E35",
      "--hairline": "rgba(243, 239, 230, 0.14)",
      "--danger": "#F28B82",
      "--danger-soft": "#341B1B",
      "--success": "#6DD59C",
      "--success-soft": "#162E22",
      "--cover-bg": "#0B0D0F",
      "--cover-surface": "#121519",
      "--cover-text": "#F4F0E7",
      "--cover-muted": "#A6A39C",
      "--cover-accent": "#CFA968",
      "--cover-hairline": "rgba(207, 169, 104, 0.34)",
      "--cover-btn-bg": "#CFA968",
      "--cover-btn-text": "#0B0D0F",
    },
  },
  "kampus-hangat": {
    id: "kampus-hangat",
    label: "Almamater Maroon",
    description: "Krem linen hangat dan merah marun dengan foto gaya polaroid. Pas untuk sempro, semhas, atau sidang.",
    vars: {
      "--bg-page": "#F4EDE1",
      "--bg-surface": "#FAF6EE",
      "--bg-subtle": "#EAE0CE",
      "--bg-tint": "#E2D5BF",
      "--text-primary": "#241A15",
      "--text-secondary": "#54433A",
      "--text-muted": "#7D6B60",
      "--accent": "#6B1D26",
      "--accent-hover": "#51131B",
      "--accent-text": "#FAF6EE",
      "--accent-soft": "#F1E2E4",
      "--gold": "#A17138",
      "--border": "#DCCFBC",
      "--hairline": "rgba(36, 26, 21, 0.14)",
      "--danger": "#A62626",
      "--danger-soft": "#FBEAEA",
      "--success": "#1F5E3B",
      "--success-soft": "#E6F3EC",
      "--cover-bg": "#4D131A",
      "--cover-surface": "#5B1820",
      "--cover-text": "#FAF6EE",
      "--cover-muted": "#E3CDD0",
      "--cover-accent": "#DFBA82",
      "--cover-hairline": "rgba(223, 186, 130, 0.34)",
      "--cover-btn-bg": "#FAF6EE",
      "--cover-btn-text": "#4D131A",
    },
  },
};

export function getTheme(tema?: string): ThemePalette {
  if (tema && tema in THEMES) {
    return THEMES[tema as ThemeKey];
  }
  return THEMES["terang-resmi"];
}
