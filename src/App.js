import { useEffect } from "react";
import { useWeather } from "./context/Weather";

import "./App.css";
import CurrentForecastCard from "./components/CurrentForecastCard";
import FutureForeCastCard from "./components/FutureForeCastCard";

function App() {
  const weather = useWeather();
  const fetchCurrentUserLocationData = weather?.fetchCurrentUserLocationData;

  useEffect(() => {
    fetchCurrentUserLocationData?.();
  }, [fetchCurrentUserLocationData]);

  return (
    <>
      <div className="weather-container">
        <div className="inner-container CurrentForecastCard">
          <CurrentForecastCard />
        </div>
        <div className="inner-container FutureForeCastCard">
          <FutureForeCastCard />
        </div>
      </div>
    </>
  );
}

export default App;
