const THEMES = {
  dark: {
    default: {
      g1: "#0a0f14",
      g2: "#0f1620",
      g3: "#152030",
      accent: "#0ea5e9",
      glow: "rgba(14, 165, 233, 0.12)",
    },
    sun: {
      g1: "#17120a",
      g2: "#241b0b",
      g3: "#120f0a",
      accent: "#f59e0b",
      glow: "rgba(245, 158, 11, 0.12)",
    },
    rain: {
      g1: "#070f1a",
      g2: "#0d182b",
      g3: "#09101d",
      accent: "#3b82f6",
      glow: "rgba(59, 130, 246, 0.12)",
    },
    "fog/drizzle": {
      g1: "#090f0c",
      g2: "#111b16",
      g3: "#0a120e",
      accent: "#10b981",
      glow: "rgba(16, 185, 129, 0.12)",
    },
    snow: {
      g1: "#090d1a",
      g2: "#141a33",
      g3: "#0a0d1a",
      accent: "#a5b4fc",
      glow: "rgba(165, 180, 252, 0.15)",
    },
  },
  light: {
    default: {
      g1: "#e8eef4",
      g2: "#dde4ec",
      g3: "#d3dce6",
      accent: "#0284c7",
      glow: "rgba(14, 165, 233, 0.22)",
    },
    sun: {
      g1: "#fef6eb",
      g2: "#fdecd4",
      g3: "#fae4c8",
      accent: "#d97706",
      glow: "rgba(245, 158, 11, 0.28)",
    },
    rain: {
      g1: "#e5eef8",
      g2: "#d8e6f4",
      g3: "#ccdcee",
      accent: "#2563eb",
      glow: "rgba(37, 99, 235, 0.2)",
    },
    "fog/drizzle": {
      g1: "#eaf3ef",
      g2: "#dfece6",
      g3: "#d4e5dd",
      accent: "#059669",
      glow: "rgba(5, 150, 105, 0.2)",
    },
    snow: {
      g1: "#eef1f9",
      g2: "#e4e9f5",
      g3: "#dadeef",
      accent: "#6366f1",
      glow: "rgba(99, 102, 241, 0.22)",
    },
  },
};

export function applyWeatherTheme(root, colorMode, prediction) {
  const mode = THEMES[colorMode] || THEMES.dark;
  const key = prediction || "default";
  const t = mode[key] || mode.default;

  root.style.setProperty("--theme-grad-1", t.g1);
  root.style.setProperty("--theme-grad-2", t.g2);
  root.style.setProperty("--theme-grad-3", t.g3);
  root.style.setProperty("--accent-color", t.accent);
  root.style.setProperty("--accent-glow", t.glow);
}
