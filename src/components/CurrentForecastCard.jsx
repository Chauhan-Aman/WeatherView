import React from "react";
import Card from "./Card";
import Search from "./Search";
import Button from "./Button";
import ForeCastCard from "./ForeCastCard";
import { useWeather } from "../context/Weather";

const CurrentForecastCard = () => {
  const weather = useWeather();

  return (
    <>
      <h1 className="heading">Weather Forecast</h1>
      <div className="input-container">
        <Search />
      </div>
      <Card />
      <ForeCastCard />
      <Button value="Refresh" onClick={() => weather?.refreshData?.()} />
    </>
  );
};

export default CurrentForecastCard;