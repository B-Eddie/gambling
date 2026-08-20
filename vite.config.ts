import { defineConfig } from "vite";

// Marker config so Vercel's monorepo detection picks the repo root (where
// `api/` and `vercel.json` live) instead of latching onto `backend/`.
// The real frontend project lives in `frontend/`.
export default defineConfig({
  root: "frontend",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
});