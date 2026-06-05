// src/ClimateTrendChart.jsx
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { SEATTLE_AVERAGES } from './constants/weatherConstants';
import { useWeatherStore } from './store/weatherStore';
import { getChartTheme } from './utils/chartTheme';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function ClimateTrendChart() {
  const month = parseInt(useWeatherStore((s) => s.inputs.month), 10);
  const colorMode = useWeatherStore((s) => s.colorMode);
  const chartTheme = getChartTheme(colorMode);

  const months = [];
  for (let i = 5; i >= 0; i--) {
    const m = ((month - i - 1 + 12) % 12) + 1;
    months.push(m);
  }

  const labels = months.map((m) => SEATTLE_AVERAGES[m].label);
  const maxTemps = months.map((m) => SEATTLE_AVERAGES[m].temp_max);
  const minTemps = months.map((m) => SEATTLE_AVERAGES[m].temp_min);

  const data = {
    labels,
    datasets: [
      {
        label: 'Max Temp (°C)',
        data: maxTemps,
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245,158,11,0.2)',
        tension: 0.3,
        fill: false,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Min Temp (°C)',
        data: minTemps,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59,130,246,0.2)',
        tension: 0.3,
        fill: false,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: chartTheme.legend, font: { size: 11 } },
      },
      title: {
        display: true,
        text: '6-Month Climate Trend',
        color: chartTheme.title,
        font: { size: 14, weight: '600' },
      },
    },
    scales: {
      x: {
        ticks: { color: chartTheme.ticks, font: { size: 10 } },
        grid: { color: chartTheme.grid },
      },
      y: {
        ticks: { color: chartTheme.ticks, font: { size: 10 } },
        grid: { color: chartTheme.grid },
      },
    },
  };

  return (
    <div className="glass-card" style={{ height: '280px', padding: '1rem' }}>
      <Line data={data} options={options} />
    </div>
  );
}
