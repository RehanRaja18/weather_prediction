function getDayOfYear(month, day) {
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let doy = day;
  for (let i = 0; i < month - 1; i++) doy += daysInMonth[i];
  return doy;
}

function getSeason(month) {
  if ([12, 1, 2].includes(month)) return 0;
  if ([3, 4, 5].includes(month)) return 1;
  if ([6, 7, 8].includes(month)) return 2;
  return 3;
}

export function buildFeatures(inputs) {
  const precip = parseFloat(inputs.precipitation) || 0;
  const tmax = parseFloat(inputs.temp_max) || 0;
  const tmin = parseFloat(inputs.temp_min) || 0;
  const wind = parseFloat(inputs.wind) || 0;
  const month = parseInt(inputs.month) || 1;
  const day = parseInt(inputs.day) || 15;
  return {
    precipitation: precip,
    precip_log: Math.log1p(precip),
    has_precip: precip > 0 ? 1 : 0,
    precip_light: precip > 0 && precip <= 2 ? 1 : 0,
    precip_moderate: precip > 2 && precip <= 10 ? 1 : 0,
    precip_heavy: precip > 10 ? 1 : 0,
    temp_max: tmax,
    temp_min: tmin,
    temp_range: tmax - tmin,
    wind,
    month,
    day_of_year: getDayOfYear(month, day),
    season: getSeason(month),
    is_cold: tmax < 5 ? 1 : 0,
    is_warm: tmax > 18 ? 1 : 0,
  };
}

export function predictWeather(features) {
  const {
    precipitation, temp_max, temp_min,
    precip_light, precip_moderate, precip_heavy,
    wind, season,
  } = features;

  const scores = { sun: 0, rain: 0, "fog/drizzle": 0, snow: 0 };

  if (precipitation === 0) {
    scores.sun += 60;
    scores["fog/drizzle"] += 20;
    if (wind < 2 && temp_max < 15) scores["fog/drizzle"] += 15;
  } else if (precip_light) {
    scores.rain += 28;
    scores["fog/drizzle"] += 38;
    scores.sun += 5;
  } else if (precip_moderate) {
    scores.rain += 70;
    scores.snow += 5;
  } else if (precip_heavy) {
    scores.rain += 80;
    scores.snow += 10;
  }

  if (temp_max > 18) {
    scores.sun += 40;
    scores.rain -= 10;
  } else if (temp_max > 12) {
    scores.sun += 15;
    scores.rain += 5;
  } else if (temp_max > 5) {
    scores.rain += 20;
    scores["fog/drizzle"] += 15;
  } else {
    scores.snow += 30;
    scores.rain += 10;
    scores["fog/drizzle"] += 10;
    scores.sun -= 10;
  }

  if (temp_max < 3 && precipitation > 0) {
    scores.snow += 35;
    scores.rain -= 20;
  }
  if (temp_min < 0 && precipitation > 0) scores.snow += 20;

  if (season === 2) {
    scores.sun += 25;
    scores.snow -= 50;
    scores.rain -= 5;
  }
  if (season === 0) {
    scores.rain += 15;
    scores.sun -= 15;
    scores.snow += 10;
  }
  if (season === 3) {
    scores.rain += 10;
    scores["fog/drizzle"] += 10;
    scores.sun -= 5;
  }

  if (wind > 5) scores.rain += 10;
  if (wind > 8) scores.rain += 10;

  if ([7, 8].includes(parseInt(features.month))) scores.sun += 20;
  if ([11, 12, 1, 2].includes(parseInt(features.month))) {
    scores.rain += 15;
    scores["fog/drizzle"] += 10;
  }

  Object.keys(scores).forEach((k) => {
    if (scores[k] < 0) scores[k] = 0;
  });

  const total = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
  const proba = {};
  Object.keys(scores).forEach((k) => {
    proba[k] = scores[k] / total;
  });

  const prediction = Object.keys(proba).reduce((a, b) =>
    proba[a] > proba[b] ? a : b
  );
  return { prediction, proba };
}

export function mapWeatherCode(code) {
  let pred = "sun";
  if ([0, 1, 2].includes(code)) pred = "sun";
  else if ([3, 45, 48, 51, 53, 55].includes(code)) pred = "fog/drizzle";
  else if ([61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code)) pred = "rain";
  else if ([56, 57, 71, 73, 75, 77, 85, 86].includes(code)) pred = "snow";

  const proba = { sun: 0.05, rain: 0.05, "fog/drizzle": 0.05, snow: 0.05 };
  proba[pred] = 0.85;
  return { pred, probs: proba };
}

export function calculateFeelsLike(tmax, wind, precip) {
  const vKmh = wind * 3.6;
  if (tmax <= 10 && vKmh > 4.8) {
    return 13.12 + 0.6215 * tmax - 11.37 * Math.pow(vKmh, 0.16) + 0.3965 * tmax * Math.pow(vKmh, 0.16);
  }
  if (tmax >= 25) {
    const rh = precip > 0 ? 80 : 45;
    return 0.5 * (tmax + 61.0 + (tmax - 68.0) * 1.2 + rh * 0.094);
  }
  return tmax - wind * 0.22;
}

export function estimateUVIndex(month, prediction) {
  const season = getSeason(month);
  if (season === 2) return prediction === "sun" ? 8 : prediction === "rain" ? 3 : 5;
  if (season === 1 || season === 3) return prediction === "sun" ? 5 : prediction === "rain" ? 2 : 3;
  return prediction === "sun" ? 2 : 1;
}

export function getComfortDescription(precip, tmax, wind) {
  if (precip === 0) {
    if (wind > 8) return "Breezy & Dry";
    if (tmax > 22) return "Warm & Pleasant";
    if (tmax < 5) return "Cold & Crisp";
    return "Comfortable & Calm";
  }
  if (precip <= 2) return "Damp & Cool";
  if (precip <= 10) return "Wet & Humid";
  return "Soggy & Heavy Rain";
}

export function getClothingAdvisory(prediction, tmax) {
  if (prediction === "snow") return "🧣 Heavy coat, winter boots, gloves & thick scarf.";
  if (prediction === "rain") return "🧥 Raincoat, waterproof boots & sturdy umbrella.";
  if (prediction === "fog/drizzle") return "🧥 Water-resistant windbreaker, hoodie & closed shoes.";
  if (tmax > 22) return "👕 Light t-shirt, shorts, sunglasses & sunscreen.";
  if (tmax > 12) return "🧥 Comfortable sweater, sneakers & long pants.";
  return "🧥 Layered knitwear, warm jacket & long pants.";
}

export function getTravelSafety(prediction, temp_min, wind, precip) {
  if (temp_min <= 0 && precip > 0) {
    return { level: "High Risk", text: "❄️ Ice & black ice hazards. Slipped roads possible.", color: "#f87171" };
  }
  if (prediction === "fog/drizzle") {
    return { level: "Medium Risk", text: "🌫️ Low visibility. Use fog lights & keep distance.", color: "#fbbf24" };
  }
  if (precip > 12) {
    return { level: "Medium Risk", text: "🌊 Heavy pooling. High hydroplaning hazard.", color: "#fbbf24" };
  }
  if (wind > 9) {
    return { level: "Medium Risk", text: "💨 Strong crosswinds. Take care on highways.", color: "#fbbf24" };
  }
  return { level: "Safe", text: "☀️ Clear roads. Excellent driving conditions.", color: "#34d399" };
}

export function calculateActivities(prediction, precip, tmax, wind) {
  const is_cold = tmax < 5;
  const is_hot = tmax > 30;

  let runScore = 100;
  if (prediction === "rain") runScore -= 45;
  if (precip > 10) runScore -= 35;
  if (prediction === "snow") runScore -= 75;
  if (prediction === "fog/drizzle") runScore -= 20;
  runScore -= wind * 2.5;
  if (is_cold) runScore -= 20;
  if (is_hot) runScore -= 15;
  runScore = Math.max(0, Math.min(100, Math.round(runScore)));

  let hikeScore = 100;
  if (prediction === "rain") hikeScore -= 35;
  if (precip > 10) hikeScore -= 30;
  if (prediction === "snow") hikeScore -= 70;
  if (prediction === "fog/drizzle") hikeScore -= 40;
  hikeScore -= wind * 2;
  if (is_cold) hikeScore -= 20;
  if (is_hot) hikeScore -= 10;
  hikeScore = Math.max(0, Math.min(100, Math.round(hikeScore)));

  let gardenScore;
  if (precip === 0) gardenScore = tmax > 28 ? 40 : 80;
  else if (precip > 0 && precip <= 5) gardenScore = 95;
  else if (precip > 5 && precip <= 15) gardenScore = 70;
  else gardenScore = 30;
  if (prediction === "snow" || tmax < 1) gardenScore = 10;
  gardenScore = Math.max(0, Math.min(100, Math.round(gardenScore)));

  let laundryScore = 100;
  if (precip > 0) laundryScore = 0;
  else if (prediction === "fog/drizzle") laundryScore = 10;
  else {
    if (tmax < 10) laundryScore -= 40;
    if (wind > 1.5 && wind < 7) laundryScore += 10;
    if (wind >= 7) laundryScore -= 30;
  }
  laundryScore = Math.max(0, Math.min(100, Math.round(laundryScore)));

  return [
    { title: "Running & Cycling", score: runScore, icon: "🏃", desc: runScore >= 75 ? "Excellent outdoor cardio weather." : runScore >= 45 ? "Decent. Watch out for winds/dampness." : "Indoor workouts highly recommended." },
    { title: "Hiking & Sightseeing", score: hikeScore, icon: "🥾", desc: hikeScore >= 75 ? "Clear views and reliable trails." : hikeScore >= 45 ? "Reduced visibility/slippery patches." : "Hazardous trail conditions expected." },
    { title: "Gardening & Plant Care", score: gardenScore, icon: "🌱", desc: gardenScore >= 75 ? "Perfect day for potting and mowing." : gardenScore >= 45 ? "Prune plants, but check soil dampness." : "Protect plants from severe weather/frost." },
    { title: "Outdoor Laundry Drying", score: laundryScore, icon: "👕", desc: laundryScore >= 75 ? "Quick drying with active breeze." : laundryScore >= 45 ? "Humid air will delay drying times." : "Rain or fog will make clothes wet." },
  ];
}

export function validateInputs(inputs) {
  const errs = {};
  const tmax = parseFloat(inputs.temp_max);
  const tmin = parseFloat(inputs.temp_min);
  const precip = parseFloat(inputs.precipitation);
  const wind = parseFloat(inputs.wind);

  if (isNaN(tmax)) errs.temp_max = "Must be a number";
  if (isNaN(tmin)) errs.temp_min = "Must be a number";
  if (isNaN(precip)) errs.precipitation = "Must be a number";
  if (isNaN(wind)) errs.wind = "Must be a number";

  if (!errs.temp_max && !errs.temp_min && tmin > tmax) {
    errs.temp_min = "Must be ≤ Max Temp";
  }
  if (!errs.precipitation && precip < 0) errs.precipitation = "Must be ≥ 0";
  if (!errs.wind && wind < 0) errs.wind = "Must be ≥ 0";

  return errs;
}

export function computePredictionResult(inputs) {
  const features = buildFeatures(inputs);
  const { prediction, proba } = predictWeather(features);
  const month = parseInt(inputs.month);
  const tmax = parseFloat(inputs.temp_max);
  const tmin = parseFloat(inputs.temp_min);
  const precip = parseFloat(inputs.precipitation);
  const wind = parseFloat(inputs.wind);

  return {
    prediction,
    proba,
    features,
    inputs: { ...inputs },
    enriched: {
      feelsLike: calculateFeelsLike(tmax, wind, precip),
      uvIndex: estimateUVIndex(month, prediction),
      comfort: getComfortDescription(precip, tmax, wind),
      clothing: getClothingAdvisory(prediction, tmax),
      safety: getTravelSafety(prediction, tmin, wind, precip),
      activities: calculateActivities(prediction, precip, tmax, wind),
    },
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };
}
