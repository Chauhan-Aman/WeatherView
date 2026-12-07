# WeatherView — Startup Guide

This guide covers how to run, build, and configure the **WeatherView** React application locally in this workspace.

## Prerequisites & Workspace Setup

- **Node.js & npm:** Verified on Node.js `v24.19.0` and npm `11.17.0`.
- **Dependencies:** Already installed in `node_modules/`. To reinstall from scratch:
  ```powershell
  npm install
  ```

### Setup Note (`react-scripts`)
Upstream `package.json` previously pinned `"react-scripts": "^0.0.0"` (from an automated `npm audit fix` commit), which installed an empty stub package and broke `npm start` / `npm run build`. During workspace setup, `"react-scripts"` was restored to `"5.0.1"` and `package-lock.json` was regenerated.

---

## Environment Configuration

1. Copy `.env.example` to `.env` in the `WeatherView/` root:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Add your RapidAPI key for the **GeoDB Cities** autocomplete search (`src/api/geoapi.js`):
   ```env
   REACT_APP_RAPID_API_KEY=your_rapidapi_key_here
   ```
3. Restart `npm start` whenever `.env` is modified (Create React App reads `REACT_APP_*` variables at build/startup time).

> **Note:** On initial load, `src/App.js` calls `fetchCurrentUserLocationData()` (`navigator.geolocation.getCurrentPosition`), so allow location permission in your browser to automatically load local weather from WeatherAPI (`src/api/index.js`).

---

## Running the App (Development)

From `c:\Users\Aman Chauhan\Desktop\WorkSpace\WeatherView`:

```powershell
npm start
```

- Opens in development mode at [http://localhost:3000](http://localhost:3000).
- To run on a different port (for example, `3001`) without opening a browser tab automatically:
  ```powershell
  $env:PORT=3001; $env:BROWSER="none"; npm start
  ```

---

## Building & Previewing Production

1. Create an optimized production bundle in `build/`:
   ```powershell
   npm run build
   ```
2. Serve the built static site locally:
   ```powershell
   npx serve -s build
   ```

---

## Troubleshooting & Notes

- **City dropdown autocomplete:** Uses GeoDB Cities via RapidAPI when a valid `REACT_APP_RAPID_API_KEY` is configured in `.env`, and automatically falls back to WeatherAPI's built-in location search when no RapidAPI key is set or GeoDB fails.
- **Desktop layout:** As noted in `README.md`, `public/css/style.css` is styled for a desktop viewport (`100vw` × `100vh` split layout).
- **Node.js deprecation warnings:** Running `react-scripts@5.0.1` on Node 24 logs `DEP0176` (`fs.F_OK`) and `DEP_WEBPACK_DEV_SERVER_ON_*_MIDDLEWARE` warnings in the console; these are benign and do not stop compilation or serving.
- **Test suite (`src/App.test.js`):** Includes Jest / React Testing Library tests wrapped in `WeatherProvider` (with mocked `fetch` and `navigator.geolocation`); run `$env:CI="true"; npm test -- --watchAll=false`.

