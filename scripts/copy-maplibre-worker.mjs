// MapLibre runs map work in a Web Worker that it loads from a file next to its
// own script. Bundlers move that script, so we serve the worker from /public
// and point MapLibre at it (see setWorkerUrl in WorldMap.tsx). Runs before dev/build.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/maplibre", { recursive: true });
copyFileSync(
  "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs",
  "public/maplibre/maplibre-gl-worker.mjs",
);
