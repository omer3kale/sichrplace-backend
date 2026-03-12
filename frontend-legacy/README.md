# Frontend (Legacy / Inspiration Only)

This directory contains an older or experimental version of the React frontend.
It is kept for reference and inspiration only.

IMPORTANT:
- This folder is NOT built by Gradle.
- This folder is NOT deployed.
- The active frontend is at `../frontend/`.

You can open this folder in an editor to browse code, but do not wire it into the build.

## Active frontend

The production app is at `../frontend/` and is fully integrated:

- Built automatically by `./gradlew build` (npm install + Vite build + copy to Spring Boot static).
- Served by Spring Boot from `/` in production.
- Dev server: `cd frontend && npm run dev` (port 5173, proxies `/api` to :8080).
