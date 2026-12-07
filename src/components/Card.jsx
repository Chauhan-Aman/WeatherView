import React from "react";
import { useWeather } from "../context/Weather";

const normalizeIconUrl = (icon) => {
  if (!icon) return null;
  return icon.startsWith("//") ? `https:${icon}` : icon;
};

const Card = () => {
  const weather = useWeather();
  const current = weather?.data?.current;
  const location = weather?.data?.location;

  const iconUrl = normalizeIconUrl(current?.condition?.icon);
  const regionAndCountry = [location?.region, location?.country]
    .filter(Boolean)
    .join(" ");
  const locationLabel = [location?.name, regionAndCountry]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="card">
      {iconUrl && (
        <img
          src={iconUrl}
          alt={current?.condition?.text || "weather-status-img"}
        />
      )}
      <h2>{current?.temp_c != null ? current.temp_c : "--"} &#176; C</h2>
      <h5 style={{ margin: "1rem" }}>{locationLabel}</h5>
    </div>
  );
};

export default Card;
