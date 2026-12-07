import React from "react";
import { useWeather } from "../context/Weather";

const normalizeIconUrl = (icon) => {
  if (!icon) return null;
  return icon.startsWith("//") ? `https:${icon}` : icon;
};

const FutureForeCastCard = () => {
  const weather = useWeather();
  const forecastDay = weather?.forecastData?.forecast?.forecastday?.[0];
  const astro = forecastDay?.astro;
  const day = forecastDay?.day;
  const conditionIcon = normalizeIconUrl(day?.condition?.icon);

  return (
    <>
      <div className="weather-forecast-card date-card">
        Date: {forecastDay?.date}
      </div>
      <p className="texts forecast-headings">Astro :</p>
      <div className="forecast-container">
        <div className="texts weather-forecast-card value-card">
          Sunrise: {astro?.sunrise}
        </div>
        <div className="texts weather-forecast-card value-card">
          Sunset: {astro?.sunset}
        </div>
        <div className="texts weather-forecast-card value-card">
          Moonrise: {astro?.moonrise}
        </div>
        <div className="texts weather-forecast-card value-card">
          Moonset: {astro?.moonset}
        </div>
        <div className="texts weather-forecast-card value-card-grtr">
          Moon Phase: {astro?.moon_phase}
        </div>
      </div>

      <p className="texts forecast-headings">Condition :</p>
      <div className="forecast-container">
        <div className="texts weather-forecast-card value-card">
          Weather: {day?.condition?.text}
          {conditionIcon && (
            <img
              src={conditionIcon}
              alt={day?.condition?.text || "condition"}
            />
          )}
        </div>
        <div className="forecast-inner-container">
          <div className="texts weather-forecast-card value-card">
            RainChance: {day?.daily_chance_of_rain}
          </div>
          <div className="texts weather-forecast-card value-card">
            SnowChance: {day?.daily_chance_of_snow}
          </div>
        </div>
      </div>

      <p className="texts forecast-headings">Temperature :</p>
      <div className="forecast-container">
        <div className="texts weather-forecast-card value-card">
          AvgHumidity: {day?.avghumidity}
        </div>
        <div className="texts weather-forecast-card value-card">
          AvgTemp &#176; C: {day?.avgtemp_c}
        </div>
        <div className="texts weather-forecast-card value-card">
          AvgTemp &#176; F: {day?.avgtemp_f}
        </div>
        <div className="texts weather-forecast-card value-card">
          Max Wind(kph): {day?.maxwind_kph}
        </div>
        <div className="texts weather-forecast-card value-card-grtr">
          Avg Visibility(km): {day?.avgvis_km}
        </div>
      </div>
    </>
  );
};

export default FutureForeCastCard;