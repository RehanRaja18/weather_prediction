import { Chart } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { WEATHER_CONFIG } from "./constants/weatherConstants";
import { useWeatherStore } from "./store/weatherStore";
import { getChartTheme } from "./utils/chartTheme";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function HourlyForecastChart({ dayData, onClose }) {
  const colorMode = useWeatherStore((s) => s.colorMode);
  const chartTheme = getChartTheme(colorMode);

  if (!dayData?.hourly) return null;

  const { times, temperature, precipitation, wind } = dayData.hourly;
  const cfg = WEATHER_CONFIG[dayData.prediction];

  const data = {
    labels: times,
    datasets: [
      {
        type: "line",
        label: "Temperature (°C)",
        data: temperature,
        borderColor: "#f59e0b",
        backgroundColor: "rgba(245, 158, 11, 0.15)",
        tension: 0.35,
        pointRadius: 2,
        pointHoverRadius: 5,
        yAxisID: "y",
        order: 1,
      },
      {
        type: "bar",
        label: "Precipitation (mm)",
        data: precipitation,
        backgroundColor: "rgba(59, 130, 246, 0.55)",
        borderRadius: 4,
        yAxisID: "y1",
        order: 2,
      },
      {
        type: "line",
        label: "Wind (m/s)",
        data: wind,
        borderColor: "#34d399",
        backgroundColor: "rgba(52, 211, 153, 0.1)",
        borderDash: [4, 4],
        tension: 0.35,
        pointRadius: 0,
        pointHoverRadius: 4,
        yAxisID: "y1",
        order: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        position: "top",
        labels: { color: chartTheme.legend, font: { size: 11 }, usePointStyle: true },
      },
      title: { display: false },
      tooltip: {
        backgroundColor: chartTheme.tooltipBg,
        borderColor: chartTheme.tooltipBorder,
        borderWidth: 1,
        titleColor: chartTheme.tooltipTitle,
        bodyColor: chartTheme.tooltipBody,
      },
    },
    scales: {
      x: {
        ticks: {
          color: chartTheme.ticks,
          font: { size: 9 },
          maxRotation: 45,
          autoSkip: true,
          maxTicksLimit: 12,
        },
        grid: { color: chartTheme.grid },
      },
      y: {
        type: "linear",
        position: "left",
        title: {
          display: true,
          text: "°C",
          color: "#f59e0b",
          font: { size: 10 },
        },
        ticks: { color: chartTheme.ticks, font: { size: 10 } },
        grid: { color: chartTheme.grid },
      },
      y1: {
        type: "linear",
        position: "right",
        title: {
          display: true,
          text: "mm / m/s",
          color: "#0284c7",
          font: { size: 10 },
        },
        ticks: { color: chartTheme.ticks, font: { size: 10 } },
        grid: { drawOnChartArea: false },
      },
    },
  };

  const dateLabel = dayData.dateStr
    ? new Date(dayData.dateStr + "T12:00:00").toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      })
    : dayData.dayOfWeek;

  return (
    <div
      className="glass-card fade-in-entry hourly-detail-panel"
      style={{
        marginTop: "1rem",
        padding: "1.25rem",
        borderColor: `${cfg.accent}30`,
        boxShadow: `0 8px 24px ${cfg.accent}15`,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1rem",
          flexWrap: "wrap",
          gap: "8px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "28px" }}>{cfg.icon}</span>
          <div>
            <h4
              style={{
                fontSize: "15px",
                fontWeight: 700,
                color: "var(--text-primary)",
                margin: 0,
              }}
            >
              Hourly Breakdown — {dateLabel}
            </h4>
            <p style={{ fontSize: "12px", color: "var(--text-secondary)", margin: "2px 0 0" }}>
              Temperature, precipitation & wind by hour
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
            style={{ padding: "6px 12px", fontSize: "12px" }}
          >
            Hide ✕
          </button>
        )}
      </div>
      <div style={{ height: "260px" }}>
        <Chart type="line" data={data} options={options} />
      </div>
    </div>
  );
}
