import { useEffect } from "react";
import { useWeatherStore } from "../store/weatherStore";
import { computePredictionResult, validateInputs } from "../utils/weatherModel";
import { applyWeatherTheme } from "../utils/weatherThemes";

export function useWeatherEffects() {
  const inputs = useWeatherStore((s) => s.inputs);
  const result = useWeatherStore((s) => s.result);
  const forecast = useWeatherStore((s) => s.forecast);
  const selectedDayIndex = useWeatherStore((s) => s.selectedDayIndex);
  const searchQuery = useWeatherStore((s) => s.searchQuery);
  const colorMode = useWeatherStore((s) => s.colorMode);

  const setResult = useWeatherStore((s) => s.setResult);
  const setErrors = useWeatherStore((s) => s.setErrors);
  const setSelectedDayIndex = useWeatherStore((s) => s.setSelectedDayIndex);
  const setSearchResults = useWeatherStore((s) => s.setSearchResults);
  const setIsSearching = useWeatherStore((s) => s.setIsSearching);

  // Apply light/dark mode to document
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", colorMode);
  }, [colorMode]);

  // Debounced city search
  useEffect(() => {
    if (!searchQuery) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=5&language=en&format=json`
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, setSearchResults, setIsSearching]);

  // Unlink selected forecast day when inputs are edited manually
  useEffect(() => {
    if (forecast && selectedDayIndex >= 0 && selectedDayIndex < forecast.length) {
      const fInputs = forecast[selectedDayIndex].inputs;
      if (
        inputs.precipitation !== fInputs.precipitation ||
        inputs.temp_max !== fInputs.temp_max ||
        inputs.temp_min !== fInputs.temp_min ||
        inputs.wind !== fInputs.wind ||
        inputs.month !== fInputs.month ||
        inputs.day !== fInputs.day
      ) {
        setSelectedDayIndex(-1);
      }
    }
  }, [inputs, forecast, selectedDayIndex, setSelectedDayIndex]);

  // Dynamic background theme based on prediction + color mode
  useEffect(() => {
    applyWeatherTheme(
      document.documentElement,
      colorMode,
      result?.prediction ?? null
    );
  }, [result, colorMode]);

  // Real-time prediction and validation
  useEffect(() => {
    const hasEmpty =
      inputs.precipitation === "" ||
      inputs.temp_max === "" ||
      inputs.temp_min === "" ||
      inputs.wind === "";

    if (hasEmpty) {
      const allEmpty =
        inputs.precipitation === "" &&
        inputs.temp_max === "" &&
        inputs.temp_min === "" &&
        inputs.wind === "";
      if (allEmpty) setResult(null);
      setErrors({});
      return;
    }

    const errs = validateInputs(inputs);
    setErrors(errs);

    if (Object.keys(errs).length === 0) {
      setResult(computePredictionResult(inputs));
    }
  }, [inputs, setResult, setErrors]);
}
