import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  getWeatherDataForCity,
  getWeatherDataForLocation,
  getForecastDataForCity,
  getForecastDataForLocation,
} from "../api/index";

const WeatherContext = createContext(null);

export const useWeather = () => {
  return useContext(WeatherContext);
};

export const WeatherProvider = (props) => {
  const [data, setData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [searchCity, setSearchCity] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const latestRequestIdRef = useRef(0);
  const abortControllerRef = useRef(null);
  const lastTargetRef = useRef(null);

  useEffect(() => {
    return () => {
      latestRequestIdRef.current += 1;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const executeFetch = useCallback(async (fetchForecastFn, fetchCurrentFn, targetMeta) => {
    const requestId = ++latestRequestIdRef.current;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    abortControllerRef.current = controller;
    const signal = controller?.signal;

    setError(null);
    setIsLoading(true);

    try {
      const forecastResponse = await fetchForecastFn(signal);
      if (requestId !== latestRequestIdRef.current) {
        return;
      }

      const currentResponse =
        forecastResponse?.current && forecastResponse?.location
          ? forecastResponse
          : await fetchCurrentFn(signal);

      if (requestId !== latestRequestIdRef.current) {
        return;
      }

      lastTargetRef.current = targetMeta;
      setData(currentResponse);
      setForecastData(forecastResponse);
    } catch (err) {
      if (
        err?.name === "AbortError" ||
        requestId !== latestRequestIdRef.current
      ) {
        return;
      }
      setError(err?.message || "Unable to load weather data.");
    } finally {
      if (requestId === latestRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const fetchByQuery = useCallback(
    (query) => {
      const trimmed = typeof query === "string" ? query.trim() : "";
      if (!trimmed) {
        setError("Please select or enter a city first.");
        return Promise.resolve();
      }
      return executeFetch(
        (signal) => getForecastDataForCity(trimmed, signal),
        (signal) => getWeatherDataForCity(trimmed, signal),
        { kind: "query", query: trimmed }
      );
    },
    [executeFetch]
  );

  const fetchByCoordinates = useCallback(
    (lat, lon) => {
      return executeFetch(
        (signal) => getForecastDataForLocation(lat, lon, signal),
        (signal) => getWeatherDataForLocation(lat, lon, signal),
        { kind: "coords", lat, lon }
      );
    },
    [executeFetch]
  );

  const fetchData = useCallback(
    (cityOverride) => {
      const targetQuery =
        typeof cityOverride === "string" ? cityOverride : searchCity;
      return fetchByQuery(targetQuery);
    },
    [fetchByQuery, searchCity]
  );

  const fetchCurrentUserLocationData = useCallback(() => {
    const geoToken = latestRequestIdRef.current;

    if (
      typeof navigator === "undefined" ||
      !navigator.geolocation ||
      typeof navigator.geolocation.getCurrentPosition !== "function"
    ) {
      fetchByQuery("auto:ip");
      return;
    }

    setError(null);
    setIsLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (latestRequestIdRef.current !== geoToken) {
          return;
        }
        fetchByCoordinates(position.coords.latitude, position.coords.longitude);
      },
      () => {
        if (latestRequestIdRef.current !== geoToken) {
          return;
        }
        fetchByQuery("auto:ip");
      },
      { timeout: 10000 }
    );
  }, [fetchByCoordinates, fetchByQuery]);

  const refreshData = useCallback(() => {
    const target = lastTargetRef.current;
    if (target?.kind === "coords") {
      return fetchByCoordinates(target.lat, target.lon);
    }
    if (target?.kind === "query") {
      return fetchByQuery(target.query);
    }
    if (typeof searchCity === "string" && searchCity.trim()) {
      return fetchByQuery(searchCity);
    }
    return fetchCurrentUserLocationData();
  }, [fetchByCoordinates, fetchByQuery, fetchCurrentUserLocationData, searchCity]);

  return (
    <WeatherContext.Provider
      value={{
        searchCity,
        data,
        forecastData,
        error,
        isLoading,
        setSearchCity,
        setError,
        fetchData,
        fetchCurrentUserLocationData,
        refreshData,
      }}
    >
      {props.children}
    </WeatherContext.Provider>
  );
};
