# MovieVerse 2.0

MovieVerse 2.0 is a full-stack movie discovery platform built with a decoupled React frontend and Express backend. Phase 1 established the secure project foundation, Phase 2 implemented the backend integration with The Movie Database (TMDB) v3 API, and Phase 3 delivers the responsive React interface featuring trending discovery, movie search, detailed movie pages, a persistent Wishlist, and Viewing History.

## Features

### Frontend (`client/`)
- **Trending Movies Homepage:** Displays a featured weekly movie hero section alongside a responsive poster grid powered by the backend trending endpoint.
- **Movie Search:** Lets users search films by title with client-side empty-query validation, loading skeletons, error retry handling, and an empty-results state.
- **Movie Details:** Shows backdrop artwork, uncropped poster artwork (preserving original aspect ratio via `object-contain` with missing/error fallbacks), release date, runtime, rating, vote count, genres, and overview, with context-aware back navigation and browser Back/Forward hash support.
- **Wishlist:** Add or remove movies from cards or the details view, view saved titles in a dedicated Wishlist view, prevent duplicate entries by TMDB ID, and persist selections across refreshes using `localStorage`.
- **Viewing History:** Automatically records opened movie details with timestamps, orders the most recently viewed titles first without duplicates, hydrates missing movie data via the backend when needed, and supports individual entry removal as well as a **Clear History** action with inline confirmation.
- **Responsive Design:** Adapts across desktop, tablet, and mobile viewports with a dark charcoal and subtle gold palette.

### Backend (`server/`)
- **TMDB Proxy & Normalization:** Centralizes all authenticated TMDB v3 requests on the server, returning consistent JSON responses without exposing credentials.
- **Validation, Rate Limiting & Error Handling:** Validates search queries and movie IDs, applies per-IP rate limiting on `/api/movies/*`, enforces local CORS origin restriction, and handles missing credentials or upstream failures cleanly.

## Technologies Used

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, browser `fetch` API, and `localStorage`
- **Backend:** Node.js (native `fetch` and `AbortSignal.timeout`), Express.js, JavaScript (ES Modules), `dotenv`, `cors`
- **External Data & Media:** TMDB API v3 (`https://api.themoviedb.org/3` accessed strictly from the backend) and TMDB public image CDN (`https://image.tmdb.org/t/p/`)

## Architecture & Request Flow

1. The React app communicates exclusively through `client/src/services/movieApi.js` with the Express backend (`http://localhost:5000/api` by default, or `VITE_API_BASE_URL` if configured).
2. Express routes (`/api/movies/*`) apply rate limiting (`server/src/middleware/rateLimiter.js`) and validate parameters in `server/src/controllers/movieController.js`.
3. `server/src/services/tmdbService.js` reads `process.env.TMDB_ACCESS_TOKEN` on the server, sends authenticated requests (`Authorization: Bearer <token>`) to TMDB API v3 with an 8-second timeout, and maps responses into normalized `{ success: true, data: ... }` payloads.
4. Poster and backdrop `<img>` elements load public artwork directly from TMDB's image CDN (`w500` posters and `original` backdrops) without any credentials.
5. Wishlist entries and Viewing History records (`id` + `viewedAt`) are persisted locally in the browser via `localStorage` (`client/src/utils/storage.js`).

## Project Structure

```text
MovieVerse/
  client/
    src/
      components/
        HeroSection.jsx       # Featured weekly trending movie banner
        HistoryView.jsx       # Viewing History view with removal and Clear History confirmation
        MovieCard.jsx         # Poster card with Wishlist toggle and optional History actions
        MovieDetails.jsx      # Full movie details page with uncropped poster and back navigation
        MovieGrid.jsx         # Responsive multi-column movie grid
        Navbar.jsx            # Sticky header with Home, Wishlist, History nav, and search form
        PosterArtwork.jsx     # Shared poster frame with object-contain and missing/error fallback
        StateFeedback.jsx     # Loading skeletons, error/retry states, and empty collection states
        WishlistView.jsx      # Saved Wishlist collection view
      services/
        movieApi.js           # Centralized backend API client and TMDB public image URL helpers
      utils/
        formatters.js         # Date, year, rating, runtime, and viewed-time formatting helpers
        storage.js            # localStorage persistence and deduplication for Wishlist & History
      App.jsx                 # Application state, hash-based navigation, and view routing
      index.css               # Tailwind CSS import and base typography/theme styles
      main.jsx                # React entry point
    index.html
    package.json
    vite.config.js
  server/
    src/
      config/
        env.js                # Loads server/.env and exports non-secret server configuration
      controllers/
        healthController.js   # Health check handler
        movieController.js    # Input validation and response formatting for movie routes
      middleware/
        errorHandler.js       # AppError, 404 handler, and centralized JSON error handler
        rateLimiter.js        # In-memory per-IP rate limiting for public movie endpoints
      routes/
        healthRoutes.js       # /api/health route
        movieRoutes.js        # /api/movies/* routes with rate limiting
      services/
        tmdbService.js        # Centralized TMDB v3 client (auth, timeouts, error normalization)
      app.js                  # Express setup, CORS, JSON parsing, routes, error middleware
      server.js               # HTTP server entry point
    .env.example              # Tracked template with placeholder variable names only
    package.json
  .gitignore
  README.md
```

## API Endpoints

### Health Check
- `GET /api/health`
  - Returns `200 OK`:
    ```json
    {
      "status": "ok",
      "message": "MovieVerse 2.0 backend is running",
      "timestamp": "2026-12-17T00:00:00.000Z"
    }
    ```

### Movies (`/api/movies`, rate-limited to 60 requests / 60s per IP)
- `GET /api/movies/trending`
  - Fetches weekly trending movies via TMDB `GET /3/trending/movie/week`.
  - Returns `{ "success": true, "data": [...] }` with `id`, `title`, `overview`, `poster_path`, `backdrop_path`, `release_date`, `vote_average`, `vote_count`, `genre_ids`, and `popularity`.
- `GET /api/movies/search?query=movie_name`
  - Searches movies via TMDB `GET /3/search/movie`.
  - Validation: `query` is required, whitespace-trimmed, non-empty, and max 100 characters (`400 Bad Request` on invalid input). Zero results return `{ "success": true, "data": [] }`.
- `GET /api/movies/:id`
  - Fetches movie details via TMDB `GET /3/movie/{movie_id}`.
  - Validation: `:id` must be a positive integer (`400 Bad Request` on invalid IDs; `404 Not Found` if TMDB reports the movie does not exist).

### Error Response Format
All movie, routing, and server errors return consistent JSON with no stack traces or credentials:
```json
{
  "success": false,
  "message": "Descriptive error message."
}
```

## Installation

Install backend and frontend dependencies separately (from the project root):

```powershell
# Backend dependencies
cd server
npm install

# Frontend dependencies
cd ..\client
npm install
```

## Environment Configuration

### Backend (`server/.env`)
1. Copy `server/.env.example` to `server/.env` (PowerShell from `server/`):
   ```powershell
   Copy-Item .env.example .env
   ```
   *(Bash: `cp .env.example .env`)*
2. Set your values in `server/.env`:
   - `PORT=5000` (port for the Express server)
   - `TMDB_ACCESS_TOKEN=` (your TMDB API Read Access Token for v3 Bearer authentication)
   - `CLIENT_ORIGIN=http://localhost:5173` (allowed frontend origin(s) for CORS; supports a comma-separated list such as `https://your-app.vercel.app,http://localhost:5173` and defaults to `http://localhost:5173`)

### Optional Frontend API URL (`VITE_API_BASE_URL`)
By default, the frontend sends API requests to `http://localhost:5000/api`. To point to a different non-secret backend URL during development or build, set `VITE_API_BASE_URL` (for example in `client/.env.local`, which is ignored by `.gitignore`):

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Never place API keys, tokens, or secrets in `VITE_*` variables.

## Running the Application

Run the backend and frontend in separate terminal windows.

### 1. Start the Backend (from `server/`)
```powershell
npm run dev
```
Or without file watching:
```powershell
npm start
```
The backend listens on `http://localhost:5000` (or the configured `PORT`).

### 2. Start the Frontend (from `client/`)
```powershell
npm run dev
```
The frontend runs on `http://localhost:5173`.

To create a production build of the frontend (from `client/`):
```powershell
npm run build
```

## Testing the Backend Endpoints

With the backend running on `http://localhost:5000` (using `curl.exe` in PowerShell or `curl` in Bash):

```powershell
# Health check
curl.exe http://localhost:5000/api/health

# Trending movies
curl.exe http://localhost:5000/api/movies/trending

# Search movies
curl.exe "http://localhost:5000/api/movies/search?query=inception"

# Movie details
curl.exe http://localhost:5000/api/movies/27205

# Validation checks (expected 400)
curl.exe "http://localhost:5000/api/movies/search?query="
curl.exe http://localhost:5000/api/movies/abc
```

## Deployment Overview (Render & Vercel)

### Backend on Render (`server/`)
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `TMDB_ACCESS_TOKEN`: Your TMDB API Read Access Token (never commit to GitHub).
  - `CLIENT_ORIGIN`: Your deployed Vercel frontend origin (for example `https://your-app.vercel.app`). Multiple origins can be comma-separated (`https://your-app.vercel.app,http://localhost:5173`); invalid or wildcard (`*`) entries are ignored, falling back to `http://localhost:5173`.
  - `PORT`: Provided automatically by Render.
- `server/src/app.js` enables `app.set('trust proxy', 1)` so per-IP rate limiting resolves client IPs accurately behind Render's reverse proxy.

### Frontend on Vercel (`client/`)
- **Framework Preset:** `Vite`
- **Root Directory:** `client`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_BASE_URL`: Your Render backend API base URL (for example `https://your-service.onrender.com/api`). Never place TMDB tokens in Vercel or `VITE_*` variables.

## Security Precautions

- **Never commit API secrets to GitHub.** `server/.env` is ignored by `.gitignore` (`.env` and `.env.*`), while `!.env.example` remains trackable with empty placeholder variable names only.
- **Never store secrets in the frontend** (`client/`), HTML, public files, or `VITE_*` environment variables. All authenticated TMDB requests must pass through the backend.
- **Never log or return credentials.** `server/src/services/tmdbService.js` and `server/src/middleware/errorHandler.js` never log `Authorization` headers, token values, or raw upstream error objects.
- **CORS is not authentication.** Restricting CORS to the origins configured in `CLIENT_ORIGIN` prevents unauthorized browser origins from reading responses, while rate limiting and strict input validation protect the public endpoints from direct HTTP abuse.
