import { useRef, useState, useEffect } from 'react';
import { Tooltip } from 'react-tooltip';

import WeatherCanvas from "./WeatherCanvas";
import ClimateTrendChart from "./ClimateTrendChart";
import HourlyForecastChart from "./HourlyForecastChart";
import ToastContainer from "./components/ToastContainer";
import ThemeToggle from "./components/ThemeToggle";
import { ResultSkeleton, ForecastSkeleton } from "./components/SkeletonLoader";
import { WEATHER_CONFIG, SEATTLE_AVERAGES, MONTHS, FIELD_CONFIG } from "./constants/weatherConstants";
import { useWeatherStore } from "./store/weatherStore";
import { useWeatherEffects } from "./hooks/useWeatherEffects";

/* UI Helper Subcomponents */

function ConfidenceGauge({ value, color }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - value * circumference;

  return (
    <div style={{ position: 'relative', width: 110, height: 110, margin: '0 auto' }}>
      <svg width="110" height="110" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.04)"
          strokeWidth="8"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="circular-gauge-path"
          style={{
            transition: 'stroke-dashoffset 1s cubic-bezier(0.16, 1, 0.3, 1)',
            filter: `drop-shadow(0 0 8px ${color}60)`
          }}
        />
      </svg>
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>
          {Math.round(value * 100)}%
        </span>
        <span style={{ fontSize: '9px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 3 }}>
          Match
        </span>
      </div>
    </div>
  );
}

function ActivityCard({ title, score, icon, description }) {
  const getScoreColor = (val) => {
    if (val >= 75) return '#34d399';
    if (val >= 45) return '#fbbf24';
    return '#f87171';
  };
  const getTier = (val) => {
    if (val >= 75) return { label: 'Great', cls: 'activity-tier--great' };
    if (val >= 45) return { label: 'OK', cls: 'activity-tier--ok' };
    return { label: 'Avoid', cls: 'activity-tier--avoid' };
  };
  const color = getScoreColor(score);
  const tier = getTier(score);
  
  return (
    <div style={{
      background: 'rgba(255, 255, 255, 0.02)',
      border: '1px solid rgba(255, 255, 255, 0.04)',
      borderRadius: '16px',
      padding: '14px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      transition: 'transform 0.2s',
    }}
      onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>{icon}</span> {title}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span className={`activity-tier ${tier.cls}`}>{tier.label}</span>
          <span style={{ fontSize: '13px', fontWeight: 700, color: color }}>{score}%</span>
        </div>
      </div>
      <div style={{ height: 5, background: 'rgba(255, 255, 255, 0.06)', borderRadius: '3px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${score}%`, background: color, borderRadius: '3px', transition: 'width 1s ease' }} />
      </div>
      <span style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.3, marginTop: '2px' }}>{description}</span>
    </div>
  );
}

function ClimateComparison({ month, tempMax, precip }) {
  const avg = SEATTLE_AVERAGES[month];
  if (!avg) return null;

  const tempDiff = parseFloat(tempMax) - avg.temp_max;
  const isWarmer = tempDiff >= 0;
  
  const daysInMonth = month === 2 ? 28 : [4, 6, 9, 11].includes(month) ? 30 : 31;
  const dailyAvgPrecip = avg.precipitation / daysInMonth;
  const precipDiff = parseFloat(precip) - dailyAvgPrecip;
  const isWetter = precipDiff >= 0;

  return (
    <div style={{ marginTop: '0.75rem' }}>
      <h4 style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.8px', opacity: 0.9 }}>
        ⚖️ VS Seattle Climate Averages ({avg.label})
      </h4>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }}>
        {/* Temp Compare */}
        <div style={{ background: 'rgba(255,255,255,0.015)', padding: '12px 14px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Max Temperature</span>
            <span style={{ fontWeight: 600, color: isWarmer ? '#f59e0b' : '#3b82f6' }}>
              {isWarmer ? `+${tempDiff.toFixed(1)}°C warmer` : `${tempDiff.toFixed(1)}°C cooler`}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>
            <span>Typical: {avg.temp_max.toFixed(1)}°C</span>
            <div style={{ flex: 1, height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: '3px', position: 'relative', overflow: 'hidden' }}>
              <div style={{
                position: 'absolute',
                left: '50%',
                right: isWarmer ? 'auto' : '50%',
                width: `${Math.min(Math.abs(tempDiff) * 3, 50)}%`,
                height: '100%',
                background: isWarmer ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'linear-gradient(90deg, #3b82f6, #60a5fa)',
                transform: isWarmer ? 'none' : 'scaleX(-1)',
                transformOrigin: 'left',
                borderRadius: '3px'
              }} />
              <div style={{ position: 'absolute', left: '50%', top: 0, width: '2px', height: '100%', background: '#f8fafc' }} />
            </div>
            <span>Input: {parseFloat(tempMax).toFixed(1)}°C</span>
          </div>
        </div>

        {/* Precip Compare */}
        <div style={{ background: 'rgba(255,255,255,0.015)', padding: '12px 14px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Daily Precipitation</span>
            <span style={{ fontWeight: 600, color: isWetter ? '#60a5fa' : '#34d399' }}>
              {isWetter ? `+${precipDiff.toFixed(1)} mm wetter` : `${Math.abs(precipDiff).toFixed(1)} mm drier`}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>
            <span>Typical: {dailyAvgPrecip.toFixed(1)} mm</span>
            <div style={{ flex: 1, height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: '3px', position: 'relative', overflow: 'hidden' }}>
              <div style={{
                position: 'absolute',
                left: '50%',
                right: isWetter ? 'auto' : '50%',
                width: `${Math.min(Math.abs(precipDiff) * 4, 50)}%`,
                height: '100%',
                background: isWetter ? 'linear-gradient(90deg, #3b82f6, #1d4ed8)' : 'linear-gradient(90deg, #34d399, #10b981)',
                transform: isWetter ? 'none' : 'scaleX(-1)',
                transformOrigin: 'left',
                borderRadius: '3px'
              }} />
              <div style={{ position: 'absolute', left: '50%', top: 0, width: '2px', height: '100%', background: '#f8fafc' }} />
            </div>
            <span>Input: {parseFloat(precip).toFixed(1)} mm</span>
          </div>
          <Tooltip id="dt-tooltip" /></div>
      </div>
    </div>
  );
}

function WeatherGraphic({ type }) {
  // Renders animated SVGs based on prediction type
  if (type === "sun") {
    return (
      <svg viewBox="0 0 100 100" width="100" height="100" style={{ display: "block" }}>
        <defs>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FBBF24" stopOpacity="1" />
            <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="35" fill="url(#sunGlow)" className="animate-sun-glow" />
        <circle cx="50" cy="50" r="16" fill="#FBBF24" stroke="#F59E0B" strokeWidth="1.5" className="animate-sun-glow" />
        <g className="animate-sun" style={{ transformOrigin: "50px 50px" }}>
          {[...Array(8)].map((_, i) => {
            const angle = (i * 360) / 8;
            return (
              <line
                key={i}
                x1="50"
                y1="18"
                x2="50"
                y2="8"
                stroke="#F59E0B"
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${angle} 50 50)`}
              />
            );
          })}
        </g>
      </svg>
    );
  }

  if (type === "rain") {
    return (
      <svg viewBox="0 0 100 100" width="100" height="100" style={{ display: "block" }}>
        <defs>
          <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="rainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
        <g className="animate-cloud" style={{ transformOrigin: "50px 45px" }}>
          <path
            d="M32 58 A 12 12 0 0 1 35 34 A 16 16 0 0 1 65 34 A 12 12 0 0 1 67 58 Z"
            fill="url(#cloudGrad)"
            filter="drop-shadow(0 3px 5px rgba(0,0,0,0.35))"
          />
        </g>
        <g>
          {[
            { x: 38, y: 62, delay: "0s" },
            { x: 48, y: 64, delay: "0.4s" },
            { x: 58, y: 62, delay: "0.8s" }
          ].map((r, i) => (
            <line
              key={i}
              x1={r.x}
              y1={r.y}
              x2={r.x - 3}
              y2={r.y + 12}
              stroke="url(#rainGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="rain-drop"
              style={{ animationDelay: r.delay }}
            />
          ))}
        </g>
      </svg>
    );
  }

  if (type === "snow") {
    return (
      <svg viewBox="0 0 100 100" width="100" height="100" style={{ display: "block" }}>
        <defs>
          <linearGradient id="snowCloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
        </defs>
        <g className="animate-cloud" style={{ transformOrigin: "50px 45px" }}>
          <path
            d="M32 58 A 12 12 0 0 1 35 34 A 16 16 0 0 1 65 34 A 12 12 0 0 1 67 58 Z"
            fill="url(#snowCloudGrad)"
            filter="drop-shadow(0 3px 5px rgba(0,0,0,0.25))"
          />
        </g>
        <g>
          {[
            { x: 38, y: 62, delay: "0s", size: 1.5 },
            { x: 48, y: 65, delay: "0.7s", size: 2.0 },
            { x: 58, y: 61, delay: "1.4s", size: 1.7 }
          ].map((s, i) => (
            <circle
              key={i}
              cx={s.x}
              cy={s.y}
              r={s.size}
              fill="#FFFFFF"
              filter="drop-shadow(0 0 2px rgba(255,255,255,0.7))"
              className="snow-particle"
              style={{ animationDelay: s.delay }}
            />
          ))}
        </g>
      </svg>
    );
  }

  if (type === "fog/drizzle") {
    return (
      <svg viewBox="0 0 100 100" width="100" height="100" style={{ display: "block" }}>
        <defs>
          <linearGradient id="fogCloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
        </defs>
        <g className="animate-cloud-slow" style={{ transformOrigin: "50px 40px" }}>
          <path
            d="M35 55 A 10 10 0 0 1 37 32 A 14 14 0 0 1 63 32 A 10 10 0 0 1 65 55 Z"
            fill="url(#fogCloudGrad)"
            opacity="0.85"
          />
        </g>
        <g className="animate-fog" style={{ transformOrigin: "50px 65px" }}>
          <line x1="22" y1="60" x2="78" y2="60" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          <line x1="30" y1="67" x2="70" y2="67" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          <line x1="18" y1="74" x2="62" y2="74" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
        </g>
        <g>
          {[
            { x: 34, y: 56, delay: "0.2s" },
            { x: 50, y: 57, delay: "1.0s" }
          ].map((d, i) => (
            <line
              key={i}
              x1={d.x}
              y1={d.y}
              x2={d.x - 2}
              y2={d.y + 5}
              stroke="#cbd5e1"
              strokeWidth="1.2"
              strokeLinecap="round"
              className="rain-drop"
              style={{ animationDelay: d.delay, animationDuration: "1.8s" }}
            />
          ))}
        </g>
      </svg>
    );
  }

  // Idle SVG logo
  return (
    <svg viewBox="0 0 100 100" width="130" height="130" style={{ display: "block", margin: "0 auto" }}>
      <defs>
        <radialGradient id="sunGlowIdle" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="65" cy="35" r="22" fill="url(#sunGlowIdle)" />
      <circle cx="65" cy="35" r="12" fill="#FBBF24" className="animate-sun" style={{ transformOrigin: "65px 35px" }} />
      <path
        d="M25 65 A 14 14 0 0 1 30 38 A 18 18 0 0 1 65 38 A 14 14 0 0 1 67 65 Z"
        fill="rgba(255, 255, 255, 0.08)"
        stroke="rgba(255, 255, 255, 0.15)"
        strokeWidth="1.5"
        className="animate-cloud"
      />
      <circle cx="35" cy="74" r="1.5" fill="#60a5fa" className="rain-drop" style={{ animationDelay: "0s" }} />
      <circle cx="50" cy="76" r="1.5" fill="#FFFFFF" className="snow-particle" style={{ animationDelay: "0.5s" }} />
      <circle cx="62" cy="73" r="1.5" fill="#60a5fa" className="rain-drop" style={{ animationDelay: "1s" }} />
    </svg>
  );
}

export default function WeatherApp() {
  useWeatherEffects();
  const resultRef = useRef(null);
  const prevPrediction = useRef(null);
  const wasLoading = useRef(false);
  const [showAbout, setShowAbout] = useState(false);

  const inputs = useWeatherStore((s) => s.inputs);
  const result = useWeatherStore((s) => s.result);
  const loading = useWeatherStore((s) => s.loading);
  const errors = useWeatherStore((s) => s.errors);
  const showHistory = useWeatherStore((s) => s.showHistory);
  const history = useWeatherStore((s) => s.history);
  const locationName = useWeatherStore((s) => s.locationName);
  const isFetchingWeather = useWeatherStore((s) => s.isFetchingWeather);
  const forecast = useWeatherStore((s) => s.forecast);
  const selectedDayIndex = useWeatherStore((s) => s.selectedDayIndex);
  const hourlyDetailOpen = useWeatherStore((s) => s.hourlyDetailOpen);
  const searchQuery = useWeatherStore((s) => s.searchQuery);
  const searchResults = useWeatherStore((s) => s.searchResults);
  const isSearching = useWeatherStore((s) => s.isSearching);

  const updateInputField = useWeatherStore((s) => s.updateInputField);
  const setShowHistory = useWeatherStore((s) => s.setShowHistory);
  const setSearchQuery = useWeatherStore((s) => s.setSearchQuery);
  const handleSaveToHistory = useWeatherStore((s) => s.handleSaveToHistory);
  const handleReset = useWeatherStore((s) => s.handleReset);
  const handleExample = useWeatherStore((s) => s.handleExample);
  const loadHistoryItem = useWeatherStore((s) => s.loadHistoryItem);
  const fetchWeatherForLocation = useWeatherStore((s) => s.fetchWeatherForLocation);
  const fetchRealWeather = useWeatherStore((s) => s.fetchRealWeather);
  const selectForecastDay = useWeatherStore((s) => s.selectForecastDay);
  const closeHourlyDetail = useWeatherStore((s) => s.closeHourlyDetail);
  const clearSearch = useWeatherStore((s) => s.clearSearch);

  const cfg = result ? WEATHER_CONFIG[result.prediction] : null;
  const sortedProba = result ? Object.entries(result.proba).sort((a, b) => b[1] - a[1]) : [];
  const probaLead =
    sortedProba.length >= 2
      ? Math.round((sortedProba[0][1] - sortedProba[1][1]) * 100)
      : 0;

  useEffect(() => {
    if (wasLoading.current && !loading && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    wasLoading.current = loading;
  }, [loading]);

  useEffect(() => {
    const pred = result?.prediction ?? null;
    if (!pred) {
      prevPrediction.current = null;
      return;
    }
    if (
      prevPrediction.current &&
      prevPrediction.current !== pred &&
      !loading &&
      resultRef.current
    ) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    prevPrediction.current = pred;
  }, [result?.prediction, loading]);

  return (
    <>
      <ToastContainer />
      <ThemeToggle />
      <div className="app-bg-wrapper" />
      <div className="app-bg-radial" />
      <WeatherCanvas prediction={result ? result.prediction : 'sun'} />

      {/* Main Header */}
      <header className="app-header">
        <div className="app-badge">
          <span>🛰️</span> Machine Learning Predictor
        </div>
        <h1 className="app-title">
          Aetheria <span className="app-title-accent">{locationName} Weather</span>
        </h1>

        <button
          type="button"
          className="about-model-toggle"
          onClick={() => setShowAbout(!showAbout)}
          aria-expanded={showAbout}
        >
          {showAbout ? "Hide model info ▲" : "About the model ▼"}
        </button>
        {showAbout && (
          <p className="about-model-panel fade-in-entry">
            Simulating a Random Forest classifier (500 decision trees) trained on historical
            Seattle climate data, reaching 84.6% model accuracy.
          </p>
        )}

        <div className="preset-grid">
          <button
            onClick={fetchRealWeather}
            disabled={isFetchingWeather}
            className="btn-preset btn-preset--primary"
          >
            {isFetchingWeather ? "⏳ Locating..." : "📍 Auto-Detect Location"}
          </button>
          {[
            ["☀️ Sunny", "sunny"],
            ["🌧️ Rainy", "rainy"],
            ["❄️ Snowy", "snowy"],
            ["🌫️ Foggy", "foggy"],
          ].map(([label, type]) => (
            <button key={type} onClick={() => handleExample(type)} className="btn-preset">
              {label}
            </button>
          ))}
        </div>

        <div className="search-wrapper">
          <input
            type="text"
            placeholder="🔍 Search any city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-control search-input"
            aria-label="Search for a city"
          />
          {isSearching && (
            <div className="search-loading">...</div>
          )}

          {searchResults.length > 0 && (
            <div className="search-dropdown" role="listbox">
              {searchResults.map((loc) => (
                <div
                  key={loc.id}
                  role="option"
                  tabIndex={0}
                  className="search-result-item"
                  onClick={() => {
                    clearSearch();
                    fetchWeatherForLocation(
                      loc.latitude,
                      loc.longitude,
                      `${loc.name}${loc.country ? `, ${loc.country}` : ''}`
                    );
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      clearSearch();
                      fetchWeatherForLocation(
                        loc.latitude,
                        loc.longitude,
                        `${loc.name}${loc.country ? `, ${loc.country}` : ''}`
                      );
                    }
                  }}
                >
                  <div className="search-result-name">{loc.name}</div>
                  <div className="search-result-meta">
                    {loc.admin1 ? `${loc.admin1}, ` : ''}{loc.country}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* 7-Day Forecast Ribbon */}
      {isFetchingWeather && !forecast && (
        <div style={{ maxWidth: '1000px', margin: '0 auto 2rem', padding: '0 1.5rem' }}>
          <h3 className="section-title" style={{ marginBottom: '1rem' }}>
            <span>📅</span> Loading Forecast...
          </h3>
          <ForecastSkeleton />
        </div>
      )}

      {forecast && forecast.length > 0 && (
        <div style={{ maxWidth: '1000px', margin: '0 auto 2rem', padding: '0 1.5rem' }} className="fade-in-entry">
          <h3 className="section-title" style={{ marginBottom: '0.35rem' }}>
            <span>📅</span> 7-Day Outlook
          </h3>
          <p className="section-hint">
            Tap a day to view hourly temperature, precipitation &amp; wind
          </p>
          <div className="forecast-ribbon">
            {forecast.map((dayData, idx) => {
              const dCfg = WEATHER_CONFIG[dayData.prediction];
              const isActive = idx === selectedDayIndex;
              const isExpanded = isActive && hourlyDetailOpen;
              return (
                <div
                  key={idx}
                  onClick={() => selectForecastDay(idx, dayData.inputs)}
                  className={`glass-card forecast-day-card${isActive ? ' forecast-day-card--active' : ''}`}
                  style={{
                    cursor: 'pointer',
                    padding: '12px 8px',
                    textAlign: 'center',
                    border: isActive ? `1px solid ${dCfg.accent}` : '1px solid rgba(255,255,255,0.05)',
                    background: isActive ? dCfg.badge : 'rgba(255,255,255,0.02)',
                    transform: isActive ? 'translateY(-2px)' : 'none',
                    transition: 'all 0.2s',
                    boxShadow: isActive ? `0 4px 12px ${dCfg.accent}20` : 'none',
                    ['--day-accent']: dCfg.accent,
                  }}
                >
                  {isExpanded && <span className="forecast-day-check">▼</span>}
                  {isActive && !isExpanded && <span className="forecast-day-check">✓</span>}
                  <div style={{ fontSize: '12.5px', fontWeight: 600, color: isActive ? '#f8fafc' : '#94a3b8', marginBottom: '6px' }}>
                    {dayData.dayOfWeek}
                  </div>
                  <div style={{ fontSize: '28px', marginBottom: '6px' }}>{dCfg.icon}</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {Math.round(parseFloat(dayData.inputs.temp_max))}°
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {Math.round(parseFloat(dayData.inputs.temp_min))}°
                  </div>
                </div>
              );
            })}
          </div>

          {hourlyDetailOpen && selectedDayIndex >= 0 && forecast[selectedDayIndex]?.hourly && (
            <HourlyForecastChart
              dayData={forecast[selectedDayIndex]}
              onClose={closeHourlyDetail}
            />
          )}
        </div>
      )}

      {/* Dashboard Grid */}
      <div className="dashboard-grid">
        
        {/* Left Column - Controls & History */}
        <div className="dashboard-sidebar">
          
          {/* Configurator Card */}
          <div className="glass-card fade-in-entry">
            <h2 className="card-title">
              <span>🎛️</span> Parameter Controls
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {FIELD_CONFIG.map(f => (
                <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="input-label" style={{ marginBottom: 0 }}>
                      <span>{f.icon}</span> {f.label} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({f.unit})</span>
                    </label>
                    <input
                      type="number"
                      min={f.min}
                      max={f.max}
                      step={f.step}
                      placeholder={f.placeholder}
                      value={inputs[f.key]}
                      onChange={e => updateInputField(f.key, e.target.value)}
                      className={`form-control ${errors[f.key] ? 'form-control-error' : ''}`}
                      style={{ width: '80px', padding: '4px 8px', height: '28px', fontSize: '13px', textAlign: 'right' }}
                    />
                  </div>
                  <input
                    type="range"
                    min={f.min}
                    max={f.max}
                    step={f.step}
                    value={inputs[f.key] === "" ? (f.min + f.max)/2 : inputs[f.key]}
                    onChange={e => updateInputField(f.key, e.target.value)}
                  />
                  {errors[f.key] && <span className="error-text" style={{ marginTop: '2px' }}>{errors[f.key]}</span>}
                </div>
              ))}

              {/* Month & Day selector */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="input-label">
                    <span>📅</span> Month
                  </label>
                  <select
                    value={inputs.month}
                    onChange={e => updateInputField("month", e.target.value)}
                    className="form-control"
                    style={{ cursor: 'pointer' }}
                  >
                    {MONTHS.map((m, i) => <option key={i + 1} value={i + 1} style={{ background: '#12141c', color: 'var(--text-primary)' }}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="input-label">
                    <span>📆</span> Day
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    placeholder="Day"
                    value={inputs.day}
                    onChange={e => updateInputField("day", e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              {/* Status Indicator */}
              <div className="status-bar">
                <span style={{ color: 'var(--text-secondary)' }}>Predictor Status:</span>
                {Object.keys(errors).filter(k => !['api', 'geolocation'].includes(k)).length > 0 ? (
                  <span style={{ color: '#f87171', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="status-dot status-dot--error" />
                    Invalid parameters
                  </span>
                ) : result ? (
                  <span style={{ color: '#34d399', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="status-dot status-dot--live" />
                    Live Predicting
                  </span>
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="status-dot status-dot--idle" />
                    Awaiting inputs
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button
                  onClick={handleSaveToHistory}
                  disabled={!result}
                  className="btn-primary"
                  style={{ flex: 1 }}
                >
                  📌 Pin Scenario
                </button>
                <button
                  onClick={handleReset}
                  className="btn-secondary"
                  title="Reset inputs"
                  style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  ↺ Reset
                </button>
              </div>
            </div>
          </div>

          {/* History Card */}
          {history.length > 0 && (
            <div className="glass-card fade-in-entry" style={{ padding: '1.25rem' }}>
              <div
                onClick={() => setShowHistory(!showHistory)}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
              >
                <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🕐</span> Prediction History ({history.length})
                </h3>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{showHistory ? "Hide ▲" : "Show ▼"}</span>
              </div>
              
              {showHistory && (
                <div className="history-list">
                  {history.map((h, i) => {
                    const hcfg = WEATHER_CONFIG[h.prediction];
                    const active = result && result.timestamp === h.timestamp;
                    return (
                      <div
                        key={i}
                        onClick={() => loadHistoryItem(h)}
                        className="history-card"
                        style={{
                          borderColor: active ? hcfg?.accent : 'rgba(255, 255, 255, 0.04)',
                          background: active ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.02)'
                        }}
                      >
                        <span style={{ fontSize: '20px' }}>{hcfg?.icon}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', justifyContent: 'space-between' }}>
                            <span>{hcfg?.label}</span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>{h.timestamp}</span>
                          </div>
                          <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {h.inputs.temp_max}°C / {h.inputs.temp_min}°C · {h.inputs.precipitation}mm · {h.inputs.wind}m/s
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column - Results Dashboard */}
        <div className="dashboard-results">
          
          {/* Loading skeleton */}
          {loading && <ResultSkeleton />}

          {/* Initial State / Welcome screen */}
          {!result && !loading && (
            <div className="glass-card fade-in-entry empty-state">
              <WeatherGraphic type="idle" />
              <div>
                <h3 className="empty-state-title">
                  Awaiting Input Parameters
                </h3>
                <p className="empty-state-desc">
                  Fill in the weather values on the left, or use a quick action below to get started.
                </p>
              </div>
              <div className="empty-state-actions">
                <button
                  onClick={fetchRealWeather}
                  disabled={isFetchingWeather}
                  className="btn-preset btn-preset--primary"
                >
                  {isFetchingWeather ? "⏳ Locating..." : "📍 Auto-Detect Location"}
                </button>
                <button onClick={() => handleExample('sunny')} className="btn-preset">
                  ☀️ Try Sunny Preset
                </button>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <div className="feature-chip">🧠 Input-driven predictions</div>
                <div className="feature-chip">🌍 Dynamic location support</div>
              </div>
            </div>
          )}

          {/* Prediction Result Panel */}
          {result && !loading && (
            <div ref={resultRef} id="results-panel" className="fade-in-entry" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Main Weather Hero Card */}
              <div className="glass-card" style={{
                background: cfg.bg,
                borderColor: `${cfg.accent}30`,
                boxShadow: `0 8px 32px 0 ${cfg.accent}12`
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', position: 'relative' }}>
                  
                  {/* Hero Layout */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                    <div style={{ background: 'rgba(0,0,0,0.15)', borderRadius: '24px', padding: '10px', border: '1px solid rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                       <span data-tooltip-id="dt-tooltip" data-tooltip-content="Decision path: ... (feature contributions)" style={{ cursor: 'help', display: 'inline-block' }}>
                        <WeatherGraphic type={result.prediction} />
                      </span>
                    </div>
                    
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'inline-flex', background: cfg.badge, color: cfg.text, padding: '4px 12px', borderRadius: '30px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '6px' }}>
                        Model Prediction
                      </div>
                      <h2 style={{ fontSize: '30px', fontWeight: 800, color: 'var(--text-primary)', margin: 0, lineHeight: 1.1 }}>
                        {cfg.label}
                      </h2>
                      <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: 1.3 }}>
                        {cfg.desc}
                      </p>
                    </div>
                  </div>
                  
                  {/* Quick Tip */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    <span>💡</span> <span><b>Tip:</b> {cfg.tip}</span>
                  </div>
                </div>
              </div>

              {/* Gauges & Probabilities Breakdown Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                {/* Gauge and Breakdown Card Combined */}
                <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
                  
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
                    {/* circular progress dial */}
                    <div style={{ flexShrink: 0 }}>
                      <ConfidenceGauge value={result.proba[result.prediction] || 0} color={cfg.accent} />
                    </div>
                    
                    {/* probabilities bar list */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Probability Matrix
                      </h3>
                      {probaLead > 0 && sortedProba.length >= 2 && (
                        <p className="proba-insight">
                          {cfg.label} leads {WEATHER_CONFIG[sortedProba[1][0]]?.label} by{' '}
                          <strong style={{ color: cfg.accent }}>{probaLead}%</strong>
                        </p>
                      )}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {sortedProba.map(([cls, prob]) => {
                          const isTop = cls === result.prediction;
                          const pct = Math.round(prob * 100);
                          const clsCfg = WEATHER_CONFIG[cls];
                          return (
                            <div key={cls} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                                <span style={{ fontWeight: isTop ? 600 : 400, color: isTop ? '#f8fafc' : '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <span>{clsCfg?.icon}</span> {clsCfg?.label || cls}
                                </span>
                                <span style={{ fontWeight: 600, color: isTop ? cfg.accent : '#64748b' }}>{pct}%</span>
                              </div>
                              <div style={{ height: 6, background: 'rgba(255,255,255,0.04)', borderRadius: 3, overflow: 'hidden' }}>
                                <div style={{
                                  height: '100%',
                                  width: `${pct}%`,
                                  background: isTop ? cfg.accent : '#475569',
                                  borderRadius: 3,
                                  transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
                                }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rich Predicted Weather Metrics */}
              <div className="glass-card">
                <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>📊</span> Advanced Meteorological Insights
                </h3>
                
                <div className="metrics-grid">
                  
                  <div className="metric-card">
                    <div className="metric-label">🌡️ Feels Like</div>
                    <div className="metric-value">
                      {result.enriched.feelsLike.toFixed(1)}°C
                    </div>
                    <div className="metric-desc">
                      Max Temp adjusted for wind chill / humidity index.
                    </div>
                  </div>

                  <div className="metric-card">
                    <div className="metric-label">☀️ Est. UV Index</div>
                    <div className="metric-value">
                      {result.enriched.uvIndex}{' '}
                      <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                        ({result.enriched.uvIndex >= 6 ? "High" : result.enriched.uvIndex >= 3 ? "Moderate" : "Low"})
                      </span>
                    </div>
                    <div className="metric-desc">
                      Solar index derived from season and predicted sky cover.
                    </div>
                  </div>

                  <div className="metric-card">
                    <div className="metric-label">💦 Comfort & Humidity</div>
                    <div className="metric-value" style={{ fontSize: '18px' }}>
                      {result.enriched.comfort}
                    </div>
                    <div className="metric-desc">
                      Atmospheric moisture feel based on rain load.
                    </div>
                  </div>

                  <div className="metric-card">
                    <div className="metric-label">🚗 Road Condition / Safety</div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: result.enriched.safety.color, marginTop: '6px' }}>
                      {result.enriched.safety.level}
                    </div>
                    <div className="metric-desc" style={{ color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.2 }}>
                      {result.enriched.safety.text}
                    </div>
                  </div>
                </div>

                {/* Clothing recommendation bar */}
                <div style={{ marginTop: '14px', padding: '12px 14px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                    👚 Suggested Attire Guide
                  </div>
                  <div style={{ fontSize: '13.5px', color: 'var(--text-primary)', fontWeight: 500 }}>
                    {result.enriched.clothing}
                  </div>
                </div>
              </div>

              {/* Outdoor activity suitability ratings */}
              <div className="glass-card">
                <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🛹</span> Daily Activities Planner
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                  {result.enriched.activities.map((act, idx) => (
                    <ActivityCard
                      key={idx}
                      title={act.title}
                      score={act.score}
                      icon={act.icon}
                      description={act.desc}
                    />
                  ))}
                </div>
              </div>

              {/* Historical averages card */}
              <div className="glass-card">
                <ClimateComparison
                  month={parseInt(result.inputs.month)}
                  tempMax={result.inputs.temp_max}
                  precip={result.inputs.precipitation}
                />
              </div>
                <ClimateTrendChart />

            </div>
          )}

          {/* Model Statistics Footer */}
          <div style={{ textAlign: "center", marginTop: "1rem", color: "#64748b", fontSize: "11.5px", padding: '0 1rem' }}>
            <p>
              Disclaimer: Weather predictions are synthesized using statistical approximations mirroring Random Forest logic.
            </p>
            <p style={{ marginTop: "4px" }}>
              Training Parameters: 1461 Seattle Airport samples · 500 Decision Tree estimators · Max depth = 12.
            </p>
          </div>

        </div>

      </div>
    </>
  );
}
