import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_INPUTS, WEATHER_EXAMPLES } from "../constants/weatherConstants";
import { mapWeatherCode } from "../utils/weatherModel";

export const useWeatherStore = create(
  persist(
    (set, get) => ({
  colorMode: "dark",
  inputs: { ...DEFAULT_INPUTS },
  result: null,
  loading: false,
  errors: {},
  showHistory: true,
  history: [],
  locationName: "Seattle",
  isFetchingWeather: false,
  forecast: null,
  selectedDayIndex: 0,
  hourlyDetailOpen: false,
  searchQuery: "",
  searchResults: [],
  isSearching: false,
  toasts: [],

  addToast: (message, type = "error") => {
    const id = Date.now() + Math.random();
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }));
    setTimeout(() => {
      const current = get().toasts;
      if (current.some((t) => t.id === id)) {
        set({ toasts: current.filter((t) => t.id !== id) });
      }
    }, 5500);
  },

  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  toggleColorMode: () =>
    set((s) => ({ colorMode: s.colorMode === "dark" ? "light" : "dark" })),

  setInputs: (updater) =>
    set((state) => ({
      inputs: typeof updater === "function" ? updater(state.inputs) : updater,
    })),

  setResult: (result) => set({ result }),
  setLoading: (loading) => set({ loading }),
  setErrors: (updater) =>
    set((state) => ({
      errors: typeof updater === "function" ? updater(state.errors) : updater,
    })),
  setShowHistory: (showHistory) => set({ showHistory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSearchResults: (searchResults) => set({ searchResults }),
  setIsSearching: (isSearching) => set({ isSearching }),
  setSelectedDayIndex: (selectedDayIndex) => set({ selectedDayIndex }),

  updateInputField: (key, value) =>
    set((state) => {
      const updated = { ...state.inputs, [key]: value };
      delete updated.weathercode;
      return {
        inputs: updated,
        errors: { ...state.errors, [key]: undefined },
      };
    }),

  selectForecastDay: (idx, dayInputs) => {
    const { selectedDayIndex, hourlyDetailOpen } = get();
    const isSameDay = idx === selectedDayIndex;
    set({
      selectedDayIndex: idx,
      inputs: dayInputs,
      hourlyDetailOpen: isSameDay ? !hourlyDetailOpen : true,
    });
  },

  closeHourlyDetail: () => set({ hourlyDetailOpen: false }),

  clearSearch: () => set({ searchQuery: "", searchResults: [] }),

  handleSaveToHistory: () => {
    const { result } = get();
    if (!result) return;
    set((state) => ({
      history: [result, ...state.history]
        .filter(
          (item, index, self) =>
            index ===
            self.findIndex(
              (t) =>
                t.inputs.precipitation === item.inputs.precipitation &&
                t.inputs.temp_max === item.inputs.temp_max &&
                t.inputs.temp_min === item.inputs.temp_min &&
                t.inputs.wind === item.inputs.wind &&
                t.inputs.month === item.inputs.month &&
                t.inputs.day === item.inputs.day
            )
        )
        .slice(0, 5),
    }));
  },

  handleReset: () =>
    set({
      inputs: { ...DEFAULT_INPUTS },
      result: null,
      errors: {},
      forecast: null,
      selectedDayIndex: 0,
      hourlyDetailOpen: false,
    }),

  handleExample: async (type) => {
    const { inputs } = get();
    set({ loading: true, result: null });
    await new Promise((r) => setTimeout(r, 450));
    set({
      inputs: WEATHER_EXAMPLES[type] || inputs,
      loading: false,
      errors: {},
      forecast: null,
      selectedDayIndex: 0,
      hourlyDetailOpen: false,
    });
  },

  loadHistoryItem: async (h) => {
    set({ loading: true, result: null });
    await new Promise((r) => setTimeout(r, 450));
    set({
      inputs: { ...h.inputs },
      loading: false,
      errors: {},
      forecast: null,
      selectedDayIndex: 0,
      hourlyDetailOpen: false,
    });
  },

  fetchWeatherForLocation: async (lat, lon, cityName) => {
    set({ isFetchingWeather: true, errors: {}, locationName: cityName });
    try {
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
          `&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max` +
          `&hourly=temperature_2m,precipitation,wind_speed_10m,weathercode` +
          `&timezone=auto`
      );
      if (!weatherRes.ok) throw new Error("Failed to fetch weather data.");

      const weatherData = await weatherRes.json();
      const daily = weatherData.daily;
      const hourlyByDate = {};

      if (weatherData.hourly?.time) {
        weatherData.hourly.time.forEach((timeStr, i) => {
          const dateKey = timeStr.split("T")[0];
          if (!hourlyByDate[dateKey]) {
            hourlyByDate[dateKey] = { times: [], temperature: [], precipitation: [], wind: [] };
          }
          const hourLabel = new Date(timeStr).toLocaleTimeString("en-US", {
            hour: "numeric",
            hour12: true,
          });
          hourlyByDate[dateKey].times.push(hourLabel);
          hourlyByDate[dateKey].temperature.push(weatherData.hourly.temperature_2m[i] ?? 0);
          hourlyByDate[dateKey].precipitation.push(weatherData.hourly.precipitation[i] ?? 0);
          hourlyByDate[dateKey].wind.push(
            parseFloat(((weatherData.hourly.wind_speed_10m[i] ?? 0) / 3.6).toFixed(1))
          );
        });
      }

      const newForecast = [];

      for (let i = 0; i < daily.time.length; i++) {
        const dateStr = daily.time[i];
        const [, month, day] = dateStr.split("-");
        const dateObj = new Date(
          parseInt(dateStr.split("-")[0]),
          parseInt(month) - 1,
          parseInt(day)
        );
        const dayOfWeek =
          i === 0 ? "Today" : dateObj.toLocaleDateString("en-US", { weekday: "short" });

        const dayInputs = {
          weathercode: String(daily.weathercode[i]),
          precipitation: String(daily.precipitation_sum[i] || 0),
          temp_max: String(daily.temperature_2m_max[i] || 0),
          temp_min: String(daily.temperature_2m_min[i] || 0),
          wind: String(((daily.wind_speed_10m_max[i] || 0) / 3.6).toFixed(1)),
          month: String(parseInt(month, 10)),
          day: String(parseInt(day, 10)),
        };

        const { pred: prediction } = mapWeatherCode(daily.weathercode[i]);
        newForecast.push({
          dateStr,
          dayOfWeek,
          inputs: dayInputs,
          prediction,
          hourly: hourlyByDate[dateStr] || null,
        });
      }

      set({
        forecast: newForecast,
        selectedDayIndex: 0,
        hourlyDetailOpen: true,
        inputs: newForecast[0].inputs,
      });
      get().addToast(`Loaded 7-day forecast for ${cityName}`, "success");
    } catch (err) {
      console.error(err);
      get().addToast("Failed to fetch weather data from API.", "error");
      set((state) => ({
        errors: { ...state.errors, api: "Failed to fetch weather data from API." },
      }));
    } finally {
      set({ isFetchingWeather: false });
    }
  },

  fetchRealWeather: async () => {
    const { fetchWeatherForLocation } = get();
    set({ isFetchingWeather: true, errors: {} });

    if (!navigator.geolocation) {
      get().addToast("Geolocation is not supported by your browser.", "error");
      set({
        errors: { geolocation: "Geolocation is not supported by your browser." },
        isFetchingWeather: false,
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        try {
          const geoRes = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
          );
          let cityName = "Detected Location";
          if (geoRes.ok) {
            const geoData = await geoRes.json();
            cityName =
              geoData.city ||
              geoData.locality ||
              geoData.principalSubdivision ||
              "Detected Location";
          }
          await fetchWeatherForLocation(lat, lon, cityName);
        } catch (err) {
          console.error(err);
          get().addToast("Failed to geocode location.", "error");
          set((state) => ({
            errors: { ...state.errors, api: "Failed to geocode location." },
            isFetchingWeather: false,
          }));
        }
      },
      (err) => {
        get().addToast(`Location access denied: ${err.message}`, "error");
        set((state) => ({
          errors: {
            ...state.errors,
            geolocation: `Location access denied: ${err.message}`,
          },
          isFetchingWeather: false,
        }));
      }
    );
  },
}),
    {
      name: "aetheria-settings",
      partialize: (state) => ({ colorMode: state.colorMode }),
    }
  )
);
