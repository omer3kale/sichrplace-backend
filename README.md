# SichrPlace Backend

Spring Boot backend for the SichrPlace apartment rental platform.

## Frontend layout

- `frontend/` — Active React SPA used in development and production.
  - Built by `./gradlew build` (npm install + Vite build, output copied to `src/main/resources/static/`).
  - Served by Spring Boot from `/` in production.
  - Dev workflow: `cd frontend && npm run dev` (Vite on port 5173, proxies `/api` to :8080).

- `frontend-legacy/` — Old or experimental React code kept for reference only.
  - Not part of the build.
  - Not deployed.
  - Safe to browse for inspiration, but do not wire into Gradle or backend routes.
  - Remove in a single commit once no longer useful (zero build impact).

## Build

```bash
# Full build (backend JAR + frontend SPA bundled in)
./gradlew build

# Backend only (skip frontend)
./gradlew compileJava

# Frontend pipeline only
./gradlew copyFrontendToBackend

# Run backend locally
./gradlew bootRun
```

## Database

Requires a running MSSQL instance. See `docs/ENV_SETUP_GUIDE.MD` for connection details.

```bash
# Start local MSSQL via Docker
docker-compose -f docker-compose.local-mssql.yml up -d
```
