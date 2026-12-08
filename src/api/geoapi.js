const RAPID_API_KEY =
  import.meta.env.REACT_APP_RAPID_API_KEY ??
  (typeof process !== "undefined"
    ? process.env?.REACT_APP_RAPID_API_KEY
    : undefined);

/**
 * Returns true only when a non-placeholder RapidAPI key is configured.
 */
export const hasRapidApiKey = () =>
  Boolean(
    RAPID_API_KEY &&
      RAPID_API_KEY.trim() &&
      RAPID_API_KEY.trim() !== "your_rapidapi_key_here"
  );

export const geoApiOptions = {
  method: "GET",
  headers: {
    "X-RapidAPI-Key": hasRapidApiKey() ? RAPID_API_KEY.trim() : "",
    "X-RapidAPI-Host": "wft-geo-db.p.rapidapi.com",
  },
};

export const GEO_API_URL = "https://wft-geo-db.p.rapidapi.com/v1/geo";