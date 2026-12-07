import React from "react";
import { useWeather } from "../context/Weather";

const ForeCastCard = () => {
  const weather = useWeather();
  const current = weather?.data?.current;
  const airQuality = current?.air_quality;

  return (
    <>
      <div className="texts airquality">
        <p className="airq-index">
          <span className="text-head">AirQuality:</span>
        </p>
        <p className="airq-index">
          <span className="text-head">CO:</span> {airQuality?.co}
        </p>
        <p className="airq-index">
          <span className="text-head">NO2:</span> {airQuality?.no2}
        </p>
        <p className="airq-index">
          <span className="text-head">O3:</span> {airQuality?.o3}
        </p>
        <p className="airq-index">
          <span className="text-head">SO2:</span> {airQuality?.so2}
        </p>
        <p className="airq-index">
          <span className="text-head">PM2_5:</span> {airQuality?.pm2_5}
        </p>
      </div>

      <div className="forecast-card-container">
        <div className="forecast-card">
          <div className="texts">
            <span className="text-head">Temp &#176; C:</span> {current?.temp_c}
          </div>
          <div className="texts">
            <span className="text-head">Feels Like Temp &#176; C:</span>{" "}
            {current?.feelslike_c}
          </div>
          <div className="texts">
            <span className="text-head">Humidity:</span> {current?.humidity}
          </div>
          <div className="texts">
            <span className="text-head">Wind Gust(kph):</span>{" "}
            {current?.gust_kph}
          </div>
          <div className="texts">
            <span className="text-head">Visibility(km):</span> {current?.vis_km}
          </div>
        </div>
        <div className="forecast-card">
          <div className="texts">
            <span className="text-head">Temp &#176; F:</span> {current?.temp_f}
          </div>
          <div className="texts">
            <span className="text-head">Feels Like Temp &#176; F:</span>{" "}
            {current?.feelslike_f}
          </div>
          <div className="texts">
            <span className="text-head">Wind Direction:</span>{" "}
            {current?.wind_dir}
          </div>
          <div className="texts">
            <span className="text-head">Wind Gust(mph):</span>{" "}
            {current?.gust_mph}
          </div>
          <div className="texts">
            <span className="text-head">Visibility(miles):</span>{" "}
            {current?.vis_miles}
          </div>
        </div>
      </div>
      {weather?.error ? (
        <p
          className="texts last-update"
          role="alert"
          style={{ color: "#f8cf82" }}
        >
          {weather.error}
        </p>
      ) : (
        <p className="texts last-update">
          {weather?.isLoading && !current
            ? "Loading weather..."
            : `Last Updated: ${current?.last_updated ?? ""}`}
        </p>
      )}
    </>
  );
};

export default ForeCastCard;