export const CLASSES = ["fog/drizzle", "rain", "snow", "sun"];

export const WEATHER_CONFIG = {
  sun: {
    icon: "☀️",
    label: "Sunny",
    bg: "linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(245, 158, 11, 0.04) 100%)",
    accent: "#F59E0B",
    text: "#FBBF24",
    badge: "rgba(251, 191, 36, 0.12)",
    desc: "Clear skies and sunshine expected. Perfect conditions to step outside!",
    tip: "No umbrella needed today. Soak in the sun!",
  },
  rain: {
    icon: "🌧️",
    label: "Rainy",
    bg: "linear-gradient(135deg, rgba(59, 130, 246, 0.18) 0%, rgba(37, 99, 235, 0.04) 100%)",
    accent: "#3B82F6",
    text: "#60A5FA",
    badge: "rgba(59, 130, 246, 0.12)",
    desc: "Steady rain showers predicted. Wet conditions ahead.",
    tip: "Don't forget your raincoat, boots, and umbrella!",
  },
  "fog/drizzle": {
    icon: "🌫️",
    label: "Fog / Drizzle",
    bg: "linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.04) 100%)",
    accent: "#10B981",
    text: "#34D399",
    badge: "rgba(16, 185, 129, 0.12)",
    desc: "Misty drizzle and low visibility expected. Cool, damp air.",
    tip: "Drive with extra caution and turn on your headlights.",
  },
  snow: {
    icon: "❄️",
    label: "Snowy",
    bg: "linear-gradient(135deg, rgba(165, 180, 252, 0.2) 0%, rgba(99, 102, 241, 0.04) 100%)",
    accent: "#A5B4FC",
    text: "#C7D2FE",
    badge: "rgba(165, 180, 252, 0.15)",
    desc: "Freezing temperatures and snowfall anticipated. Slippery conditions.",
    tip: "Wrap up in multiple warm layers and keep roads checked.",
  },
};

export const SEATTLE_AVERAGES = {
  1: { temp_max: 8.4, temp_min: 3.1, precipitation: 142.0, label: "January" },
  2: { temp_max: 9.9, temp_min: 3.2, precipitation: 89.0, label: "February" },
  3: { temp_max: 12.1, temp_min: 4.1, precipitation: 94.0, label: "March" },
  4: { temp_max: 14.8, temp_min: 5.9, precipitation: 74.0, label: "April" },
  5: { temp_max: 18.2, temp_min: 8.9, precipitation: 49.0, label: "May" },
  6: { temp_max: 21.1, temp_min: 11.2, precipitation: 41.0, label: "June" },
  7: { temp_max: 24.3, temp_min: 13.3, precipitation: 15.0, label: "July" },
  8: { temp_max: 24.4, temp_min: 13.4, precipitation: 25.0, label: "August" },
  9: { temp_max: 21.3, temp_min: 11.2, precipitation: 38.0, label: "September" },
  10: { temp_max: 15.4, temp_min: 7.9, precipitation: 88.0, label: "October" },
  11: { temp_max: 10.5, temp_min: 4.9, precipitation: 167.0, label: "November" },
  12: { temp_max: 7.6, temp_min: 2.3, precipitation: 137.0, label: "December" },
};

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const FIELD_CONFIG = [
  { key: "precipitation", label: "Precipitation", unit: "mm", min: 0, max: 100, step: 0.1, icon: "💧", placeholder: "e.g. 5.2" },
  { key: "temp_max", label: "Max Temperature", unit: "°C", min: -20, max: 50, step: 0.1, icon: "🌡️", placeholder: "e.g. 18" },
  { key: "temp_min", label: "Min Temperature", unit: "°C", min: -20, max: 50, step: 0.1, icon: "🌡️", placeholder: "e.g. 8" },
  { key: "wind", label: "Wind Speed", unit: "m/s", min: 0, max: 30, step: 0.1, icon: "💨", placeholder: "e.g. 3.5" },
];

export const DEFAULT_INPUTS = {
  precipitation: "0.0",
  temp_max: "15.0",
  temp_min: "8.0",
  wind: "3.2",
  month: "6",
  day: "15",
};

export const WEATHER_EXAMPLES = {
  sunny: { precipitation: "0", temp_max: "24", temp_min: "13", wind: "2.1", month: "7", day: "15" },
  rainy: { precipitation: "12.5", temp_max: "10", temp_min: "6", wind: "4.8", month: "11", day: "20" },
  snowy: { precipitation: "3.2", temp_max: "1.5", temp_min: "-3", wind: "3.5", month: "1", day: "10" },
  foggy: { precipitation: "0.2", temp_max: "13", temp_min: "8", wind: "1.2", month: "4", day: "5" },
};
