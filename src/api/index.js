const API_KEY =
  import.meta.env.REACT_APP_WEATHER_API_KEY ||
  (typeof process !== "undefined"
    ? process.env?.REACT_APP_WEATHER_API_KEY
    : undefined) ||
  "f577aaf1208f4e7e9d825104230211";
const BASE_API_URL = "https://api.weatherapi.com/v1";

const fetchWeatherJson = async (endpoint, query, { includeAqi = true, signal } = {}) => {
  const trimmedQuery = typeof query === "string" ? query.trim() : "";
  if (!trimmedQuery) {
    throw new Error("Please enter or select a city first.");
  }

  const params = new URLSearchParams({
    key: API_KEY,
    q: trimmedQuery,
  });
  if (includeAqi) {
    params.set("aqi", "yes");
  }

  const url = `${BASE_API_URL}/${endpoint}?${params.toString()}`;
  const response = signal ? await fetch(url, { signal }) : await fetch(url);

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.error) {
    throw new Error(
      payload?.error?.message || `Weather request failed (HTTP ${response.status})`
    );
  }

  if (!payload) {
    throw new Error("Received an empty response from the weather service.");
  }

  return payload;
};

const formatCoordinates = (lat, lon) => {
  const parsedLat = Number(lat);
  const parsedLon = Number(lon);
  if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLon)) {
    throw new Error("Invalid location coordinates.");
  }
  return `${parsedLat},${parsedLon}`;
};

export const getWeatherDataForCity = async (city, signal) => {
  return fetchWeatherJson("current.json", city, { signal });
};

export const getForecastDataForCity = async (city, signal) => {
  return fetchWeatherJson("forecast.json", city, { signal });
};

export const getWeatherDataForLocation = async (lat, lon, signal) => {
  return fetchWeatherJson("current.json", formatCoordinates(lat, lon), { signal });
};

export const getForecastDataForLocation = async (lat, lon, signal) => {
  return fetchWeatherJson("forecast.json", formatCoordinates(lat, lon), { signal });
};

export const searchLocations = async (query, signal) => {
  return fetchWeatherJson("search.json", query, { includeAqi: false, signal });
};