export function getChartTheme(colorMode) {
  const isLight = colorMode === "light";
  return {
    legend: isLight ? "#475569" : "#94a3b8",
    title: isLight ? "#0f172a" : "#f8fafc",
    ticks: isLight ? "#64748b" : "#64748b",
    grid: isLight ? "rgba(15, 23, 42, 0.08)" : "rgba(255, 255, 255, 0.04)",
    tooltipBg: isLight ? "rgba(255, 255, 255, 0.98)" : "rgba(18, 20, 28, 0.95)",
    tooltipBorder: isLight ? "rgba(15, 23, 42, 0.1)" : "rgba(255, 255, 255, 0.08)",
    tooltipTitle: isLight ? "#0f172a" : "#f8fafc",
    tooltipBody: isLight ? "#475569" : "#94a3b8",
  };
}
