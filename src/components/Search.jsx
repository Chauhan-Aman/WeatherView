import React, { useRef, useState } from "react";
import { AsyncPaginate } from "react-select-async-paginate";
import { geoApiOptions, GEO_API_URL, hasRapidApiKey } from "../api/geoapi";
import { searchLocations } from "../api/index";
import Button from "./Button";
import { useWeather } from "../context/Weather";

const mapWeatherApiOptions = (items) =>
  Array.isArray(items)
    ? items.map((city) => ({
        value: `${city.lat},${city.lon}`,
        label: [city.name, city.region, city.country].filter(Boolean).join(", "),
      }))
    : [];

const Search = () => {
  const [search, setSearch] = useState(null);
  const typedInputRef = useRef("");

  const weather = useWeather();

  const loadOptions = async (inputValue) => {
    const trimmed = typeof inputValue === "string" ? inputValue.trim() : "";
    if (!trimmed) {
      return { options: [], hasMore: false };
    }

    if (hasRapidApiKey()) {
      try {
        const response = await fetch(
          `${GEO_API_URL}/cities?namePrefix=${encodeURIComponent(
            trimmed
          )}&sort=-population&limit=10`,
          geoApiOptions
        );
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data?.data) && data.data.length > 0) {
            return {
              options: data.data.map((city) => ({
                value: `${city.latitude},${city.longitude}`,
                label: `${city.name}, ${city.countryCode}`,
              })),
              hasMore: false,
            };
          }
        }
      } catch (error) {
        console.error("GeoDB request failed, falling back to WeatherAPI:", error);
      }
    }

    try {
      const results = await searchLocations(trimmed);
      return {
        options: mapWeatherApiOptions(results),
        hasMore: false,
      };
    } catch (error) {
      console.error("Error during city search:", error);
      return { options: [], hasMore: false };
    }
  };

  const handleOnChange = (searchData) => {
    setSearch(searchData);
    typedInputRef.current = "";
    weather?.setError?.(null);
    weather?.setSearchCity?.(searchData?.value ?? null);
  };

  const handleInputChange = (newValue, actionMeta) => {
    if (actionMeta?.action === "input-change") {
      typedInputRef.current = newValue;
      if (newValue.trim()) {
        setSearch(null);
      }
      weather?.setError?.(null);
    }
  };

  const handleSearchClick = () => {
    const targetQuery = search?.value || typedInputRef.current.trim();
    if (!targetQuery) {
      weather?.fetchData?.("");
      return;
    }
    weather?.setSearchCity?.(targetQuery);
    weather?.fetchData?.(targetQuery);
  };

  const customStyles = {
    container: (provided) => ({
      ...provided,
      maxWidth: "240px",
    }),
    control: (provided, state) => ({
      ...provided,
      borderRadius: "5px",
      border: "2px solid #ccc",
      boxShadow: state.isFocused ? "0 0 0 2px #D2AE6D" : null,
      textAlign: "left",
    }),
    menu: (provided) => ({
      ...provided,
      zIndex: 9999,
      textAlign: "left",
    }),
    option: (provided, state) => ({
      ...provided,
      textAlign: "left",
      backgroundColor: state.isFocused ? "#D2AE6D" : null,
      color: state.isFocused ? "white" : "#222",
    }),
  };

  return (
    <>
      <AsyncPaginate
        placeholder="Search for City"
        debounceTimeout={600}
        value={search}
        onChange={handleOnChange}
        onInputChange={handleInputChange}
        loadOptions={loadOptions}
        styles={customStyles}
      />
      <Button onClick={handleSearchClick} value="Search" />
    </>
  );
};

export default Search;