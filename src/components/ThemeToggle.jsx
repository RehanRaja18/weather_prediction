import { useWeatherStore } from "../store/weatherStore";

export default function ThemeToggle() {
  const colorMode = useWeatherStore((s) => s.colorMode);
  const toggleColorMode = useWeatherStore((s) => s.toggleColorMode);

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleColorMode}
      aria-label={colorMode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={colorMode === "dark" ? "Light mode" : "Dark mode"}
    >
      <span className="theme-toggle-icon" aria-hidden="true">
        {colorMode === "dark" ? "☀️" : "🌙"}
      </span>
      <span className="theme-toggle-label">
        {colorMode === "dark" ? "Light" : "Dark"}
      </span>
    </button>
  );
}
