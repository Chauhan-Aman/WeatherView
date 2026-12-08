# WeatherView — Startup Guide

This guide covers how to run, build, and configure the **WeatherView** React application locally in this workspace.

## Prerequisites & Workspace Setup

- **Node.js & npm:** Verified on Node.js `v24.19.0` and npm `11.17.0`.
- **Dependencies:** Installed in `node_modules/`. To reinstall from scratch:
  ```powershell
  npm install
  ```

### Tooling Note (Vite & Vitest)
The project uses **Vite** (`vite` + `@vitejs/plugin-react`) and **Vitest** (`vitest` + `@testing-library/react`), replacing legacy `react-scripts` (`create-react-app`) and resolving all transitive npm audit/Dependabot vulnerabilities.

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
3. Restart `npm start` whenever `.env` is modified (`vite.config.js` exposes `REACT_APP_*` variables via `envPrefix: "REACT_APP_"`).

> **Note:** On initial load, `src/App.jsx` calls `fetchCurrentUserLocationData()` (`navigator.geolocation.getCurrentPosition`), falling back to WeatherAPI IP auto-lookup (`q=auto:ip`) if geolocation is denied or unavailable.

---

## Running the App (Development)

From `c:\Users\Aman Chauhan\Desktop\WorkSpace\WeatherView`:

```powershell
npm start
```

- Starts the Vite dev server at [http://localhost:3000](http://localhost:3000).
- To run on a different port (for example, `3001`):
  ```powershell
  npx vite --port 3001
  ```

---

## Building & Previewing Production

1. Create an optimized production bundle in `build/`:
   ```powershell
   npm run build
   ```
2. Preview the production build locally:
   ```powershell
   npm run preview
   ```
   (Or serve `build/` statically with `npx serve -s build`.)

---

## Troubleshooting & Notes

- **City dropdown autocomplete:** Uses GeoDB Cities via RapidAPI when a valid `REACT_APP_RAPID_API_KEY` is configured in `.env`, and automatically falls back to WeatherAPI's built-in location search when no RapidAPI key is set or GeoDB fails.
- **Desktop layout:** As noted in `README.md`, `public/css/style.css` is styled for a desktop viewport (`100vw` × `100vh` split layout).
- **Test suite (`src/App.test.jsx`):** Includes Vitest + React Testing Library tests wrapped in `WeatherProvider` (with mocked `fetch` and `navigator.geolocation`); run `npm test`.
