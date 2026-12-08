import React from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { WeatherProvider } from "./context/Weather";
import Input from "./components/Input";

const makeForecastPayload = ({
  name = "New Delhi",
  region = "Delhi",
  country = "India",
  temp_c = 16,
  temp_f = 60.9,
  last_updated = "2026-12-07 23:15",
  date = "2026-12-07",
  conditionText = "Smoky haze",
} = {}) => ({
  location: { name, region, country, lat: 28.6, lon: 77.2 },
  current: {
    last_updated,
    temp_c,
    temp_f,
    feelslike_c: 13.6,
    feelslike_f: 56.5,
    humidity: 52,
    wind_dir: "WNW",
    gust_kph: 17.1,
    gust_mph: 10.6,
    vis_km: 10,
    vis_miles: 6,
    condition: {
      text: "Partly Cloudy",
      icon: "//cdn.weatherapi.com/weather/64x64/night/116.png",
    },
    air_quality: {
      co: 874,
      no2: 27.8,
      o3: 58,
      so2: 25.2,
      pm2_5: 53.7,
    },
  },
  forecast: {
    forecastday: [
      {
        date,
        astro: {
          sunrise: "07:00 AM",
          sunset: "05:24 PM",
          moonrise: "05:38 AM",
          moonset: "03:39 PM",
          moon_phase: "New Moon",
        },
        day: {
          avghumidity: 53,
          avgtemp_c: 17.5,
          avgtemp_f: 64.3,
          maxwind_kph: 15.8,
          avgvis_km: 9.9,
          daily_chance_of_rain: 5,
          daily_chance_of_snow: 0,
          condition: {
            text: conditionText,
            icon: "//cdn.weatherapi.com/weather/64x64/day/149.png",
          },
        },
      },
    ],
  },
});

const jsonResponse = (body, ok = true, status = 200) =>
  Promise.resolve({
    ok,
    status,
    json: () => Promise.resolve(body),
  });

describe("WeatherView App", () => {
  const originalGeolocation = navigator.geolocation;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: originalGeolocation,
    });
    globalThis.fetch = originalFetch;
  });

  test("falls back to auto:ip when browser geolocation is unavailable and renders without broken alt text", async () => {
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: undefined,
    });

    globalThis.fetch = vi.fn(() => jsonResponse(makeForecastPayload()));

    render(
      <WeatherProvider>
        <App />
      </WeatherProvider>
    );

    expect(screen.getByText(/Weather Forecast/i)).toBeInTheDocument();
    expect(screen.queryByAltText("weather-status-img")).not.toBeInTheDocument();
    expect(screen.queryByAltText("condition")).not.toBeInTheDocument();

    expect(await screen.findByText("16 ° C")).toBeInTheDocument();
    expect(screen.getByText("New Delhi, Delhi India")).toBeInTheDocument();
    expect(screen.getByText("Date: 2026-12-07")).toBeInTheDocument();
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("q=auto%3Aip"),
      expect.any(Object)
    );
  });

  test("works cleanly under React.StrictMode and handles geolocation permission denial", async () => {
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((_, errorCb) => {
          errorCb({ code: 1, message: "User denied Geolocation" });
        }),
      },
    });

    globalThis.fetch = vi.fn(() =>
      jsonResponse(
        makeForecastPayload({
          name: "Singapore",
          region: "",
          country: "Singapore",
          temp_c: 29,
        })
      )
    );

    render(
      <React.StrictMode>
        <WeatherProvider>
          <App />
        </WeatherProvider>
      </React.StrictMode>
    );

    expect(await screen.findByText("29 ° C")).toBeInTheDocument();
    // Empty region should not produce "Singapore,  Singapore"
    expect(screen.getByText("Singapore, Singapore")).toBeInTheDocument();
  });

  test("supports autocomplete selection via WeatherAPI fallback, preserves city on Refresh, and guards empty/failed searches", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((successCb) => {
          successCb({ coords: { latitude: 28.6, longitude: 77.2 } });
        }),
      },
    });

    let refreshCount = 0;
    globalThis.fetch = vi.fn((url) => {
      if (url.includes("/search.json")) {
        if (url.includes("q=InvalidCity")) {
          return jsonResponse([]);
        }
        return jsonResponse([
          {
            id: 1,
            name: "Tokyo",
            region: "Tokyo",
            country: "Japan",
            lat: 35.69,
            lon: 139.69,
          },
        ]);
      }
      if (url.includes("q=35.69%2C139.69")) {
        refreshCount += 1;
        return jsonResponse(
          makeForecastPayload({
            name: "Tokyo",
            region: "Tokyo",
            country: "Japan",
            temp_c: refreshCount > 1 ? 12 : 11,
            last_updated: "2026-12-08 02:30",
          })
        );
      }
      if (url.includes("q=InvalidCity")) {
        return jsonResponse(
          { error: { code: 1006, message: "No matching location found." } },
          false,
          400
        );
      }
      return jsonResponse(makeForecastPayload());
    });

    render(
      <WeatherProvider>
        <App />
      </WeatherProvider>
    );

    expect(await screen.findByText("16 ° C")).toBeInTheDocument();

    // Clicking Search with nothing selected or typed should not wipe weather data
    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(screen.getByText("16 ° C")).toBeInTheDocument();
    expect(
      screen.getByText("Please select or enter a city first.")
    ).toBeInTheDocument();

    // Type into AsyncPaginate dropdown and pick Tokyo
    const combobox = screen.getByRole("combobox");
    await user.type(combobox, "Tokyo");

    const tokyoOption = await screen.findByText(
      "Tokyo, Tokyo, Japan",
      {},
      { timeout: 3000 }
    );
    await user.click(tokyoOption);
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("11 ° C")).toBeInTheDocument();
    expect(screen.getByText("Tokyo, Tokyo Japan")).toBeInTheDocument();

    // Clicking Refresh re-fetches Tokyo coordinates in-place instead of reloading page
    await user.click(screen.getByRole("button", { name: "Refresh" }));
    expect(await screen.findByText("12 ° C")).toBeInTheDocument();
    expect(
      globalThis.fetch.mock.calls[globalThis.fetch.mock.calls.length - 1][0]
    ).toContain("q=35.69%2C139.69");

    // Typing an invalid city directly and clicking Search shows error without wiping Tokyo
    await user.type(combobox, "InvalidCity");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No matching location found."
    );
    expect(screen.getByText("12 ° C")).toBeInTheDocument();
    expect(screen.getByText("Tokyo, Tokyo Japan")).toBeInTheDocument();

    // Wait for AsyncPaginate debounce to finish before teardown
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 650));
    });

    // Clicking Refresh after an error recovers by refreshing the last valid city (Tokyo)
    await user.click(screen.getByRole("button", { name: "Refresh" }));
    expect(
      await screen.findByText("Last Updated: 2026-12-08 02:30")
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test("Input component handles null initial searchCity without React warnings", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <WeatherProvider>
        <Input />
      </WeatherProvider>
    );

    const input = screen.getByPlaceholderText("Search here");
    expect(input).toHaveValue("");
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
