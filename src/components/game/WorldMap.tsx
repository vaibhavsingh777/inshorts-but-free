"use client";

import { useEffect, useRef, useState } from "react";
import { geoInterpolate } from "d3-geo";
import type { GeoJSONSource, Map as MapLibreMap, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { LngLat } from "@/lib/game/types";

// Free, keyless, colourful street-map tiles with place names (OpenStreetMap data).
// Positron: OpenFreeMap's muted style, tinted to the app palette on load.
const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
const WORLD_VIEW = { center: [25, 22] as LngLat, zoom: 1.35 };
const LINE_COLOR = "#f20056";

export type MapPhase = "guess" | "suspense" | "reveal";

export function WorldMap({
  phase,
  pin,
  answer,
  onPick,
  roundKey,
  onRevealDone,
}: {
  phase: MapPhase;
  /** Your pin while guessing, or your locked-in guess (null if time ran out). */
  pin: LngLat | null;
  /** The real location; animated in when phase becomes "reveal". */
  answer: LngLat | null;
  onPick: (lngLat: LngLat) => void;
  /** Changes every round: the map flies back out to the whole world. */
  roundKey: string;
  /** Called once the line + answer pin animation has finished. */
  onRevealDone?: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const pinRef = useRef<Marker | null>(null);
  const answerRef = useRef<Marker | null>(null);
  const markerCtor = useRef<typeof Marker | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Latest values for MapLibre's event handlers.
  const live = useRef({ phase, onPick, onRevealDone });
  useEffect(() => {
    live.current = { phase, onPick, onRevealDone };
  });

  // Create the map once (MapLibre needs the browser, so it's imported here).
  useEffect(() => {
    let cancelled = false;
    let observer: ResizeObserver | undefined;
    (async () => {
      const ml = await import("maplibre-gl");
      if (cancelled || !containerRef.current) return;
      ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      markerCtor.current = ml.Marker;

      const map = new ml.Map({
        container: containerRef.current,
        style: STYLE_URL,
        center: WORLD_VIEW.center,
        zoom: WORLD_VIEW.zoom,
        minZoom: 0.6,
        maxZoom: 15,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        doubleClickZoom: false, // double-tapping would also drop a pin
        attributionControl: { compact: true },
      });
      mapRef.current = map;
      map.touchZoomRotate.disableRotation();

      map.on("style.load", () => {
        map.setProjection({ type: "globe" });
        tintToPalette(map);
      });
      map.on("load", () => {
        map.addSource("route", { type: "geojson", data: emptyLine() });
        map.addLayer({
          id: "route",
          type: "line",
          source: "route",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": LINE_COLOR, "line-width": 4, "line-dasharray": [0.1, 2] },
        });
        if (!cancelled) setReady(true);
      });
      map.on("error", (e) => {
        // Tile hiccups are retried by MapLibre; only the style failing is fatal.
        if (!map.isStyleLoaded() && !cancelled && String(e.error?.message).includes("style")) {
          setFailed(true);
        }
      });
      map.on("click", (e) => {
        if (live.current.phase !== "guess") return;
        const p = e.lngLat.wrap();
        live.current.onPick([p.lng, p.lat]);
      });

      observer = new ResizeObserver(() => map.resize());
      observer.observe(containerRef.current);
    })().catch(() => !cancelled && setFailed(true));

    return () => {
      cancelled = true;
      observer?.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Your pin: draggable while guessing, pulsing radar during the suspense.
  useEffect(() => {
    const map = mapRef.current;
    const Ctor = markerCtor.current;
    if (!ready || !map || !Ctor) return;
    if (!pin) {
      pinRef.current?.remove();
      pinRef.current = null;
      return;
    }
    if (!pinRef.current) {
      const marker = new Ctor({ element: pinElement(), anchor: "bottom", draggable: true });
      marker.on("dragend", () => {
        const p = marker.getLngLat().wrap();
        live.current.onPick([p.lng, p.lat]);
      });
      pinRef.current = marker.setLngLat(pin).addTo(map);
    } else {
      pinRef.current.setLngLat(pin);
    }
    pinRef.current.setDraggable(phase === "guess");
    pinRef.current.getElement().dataset.phase = phase;
  }, [ready, pin, phase]);

  // New round: clear the answer and line, fly back out to the world.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    answerRef.current?.remove();
    answerRef.current = null;
    (map.getSource("route") as GeoJSONSource | undefined)?.setData(emptyLine());
    if (phase === "guess") map.flyTo({ ...WORLD_VIEW, duration: 1200, essential: true });
    // Only on round change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, roundKey]);

  // Suspense: drift in towards your pin while the score is worked out.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || phase !== "suspense" || !pin) return;
    map.easeTo({ center: pin, zoom: Math.max(map.getZoom(), 3), duration: 1400, essential: true });
  }, [ready, phase, pin]);

  // Reveal: frame both points, draw the line from your pin, drop the answer.
  useEffect(() => {
    const map = mapRef.current;
    const Ctor = markerCtor.current;
    if (!ready || !map || !Ctor || phase !== "reveal" || !answer) return;
    let raf = 0;
    let cancelled = false;

    const dropAnswer = () => {
      if (cancelled) return;
      answerRef.current?.remove();
      answerRef.current = new Ctor({ element: answerElement(), anchor: "bottom" })
        .setLngLat(answer)
        .addTo(map);
      setTimeout(() => !cancelled && live.current.onRevealDone?.(), 650);
    };

    const drawLine = () => {
      if (cancelled) return;
      if (!pin) return dropAnswer();
      const coords = greatCircle(pin, answer);
      const source = map.getSource("route") as GeoJSONSource | undefined;
      const start = performance.now();
      const DURATION = 1100;
      const step = (now: number) => {
        if (cancelled) return;
        const t = Math.min(1, (now - start) / DURATION);
        const eased = 1 - Math.pow(1 - t, 3);
        const n = Math.max(2, Math.ceil(eased * coords.length));
        source?.setData(lineOf(coords.slice(0, n)));
        if (t < 1) raf = requestAnimationFrame(step);
        else dropAnswer();
      };
      raf = requestAnimationFrame(step);
    };

    const points = pin ? [pin, answer] : [answer];
    map.fitBounds(boundsOf(points), {
      padding: { top: 90, bottom: 90, left: 70, right: 70 },
      maxZoom: pin ? 6.5 : 5,
      duration: 1500,
      essential: true,
    });
    map.once("moveend", drawLine);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      map.off("moveend", drawLine);
    };
    // Re-run only when a new reveal starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, phase, roundKey]);

  function zoom(delta: number) {
    mapRef.current?.easeTo({ zoom: (mapRef.current?.getZoom() ?? 1) + delta, duration: 300 });
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(ellipse_at_center,#f3f4f0_0%,#d9ddd0_75%)]">
      <div ref={containerRef} className="h-full w-full" />

      {!ready && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="rounded-full bg-g-panel/80 px-4 py-2 font-mono text-xs text-g-muted">
            {failed ? "Map didn't load. Check your connection and refresh." : "Spinning up the globe…"}
          </p>
        </div>
      )}

      <div className="absolute right-3 top-3 flex flex-col overflow-hidden rounded-xl border border-g-line bg-g-panel/90 text-g-text shadow-lg backdrop-blur">
        <button type="button" onClick={() => zoom(1)} className="h-10 w-10 text-xl leading-none hover:bg-g-raise" aria-label="Zoom in">
          +
        </button>
        <button type="button" onClick={() => zoom(-1)} className="h-10 w-10 border-t border-g-line text-xl leading-none hover:bg-g-raise" aria-label="Zoom out">
          −
        </button>
      </div>
    </div>
  );
}

// ── Helpers ─────────────────────────────────────────────────────────

function emptyLine(): GeoJSON.Feature<GeoJSON.LineString> {
  return lineOf([]);
}

function lineOf(coordinates: LngLat[]): GeoJSON.Feature<GeoJSON.LineString> {
  return { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates } };
}

/** Points along the shortest path over the globe, unwrapped across ±180°. */
function greatCircle(a: LngLat, b: LngLat, steps = 96): LngLat[] {
  const at = geoInterpolate(a, b);
  const out: LngLat[] = [];
  for (let i = 0; i <= steps; i++) {
    const [lng, lat] = at(i / steps) as LngLat;
    const prev = out[out.length - 1];
    let x = lng;
    if (prev) while (x - prev[0] > 180) x -= 360;
    if (prev) while (prev[0] - x > 180) x += 360;
    out.push([x, lat]);
  }
  return out;
}

/** Bounding box that takes the short way round the antimeridian. */
function boundsOf(points: LngLat[]): [LngLat, LngLat] {
  const lngs = points.map((p) => p[0]);
  const lats = points.map((p) => p[1]);
  let minLng = Math.min(...lngs);
  let maxLng = Math.max(...lngs);
  if (maxLng - minLng > 180) {
    const shifted = lngs.map((l) => (l < 0 ? l + 360 : l));
    minLng = Math.min(...shifted);
    maxLng = Math.max(...shifted);
  }
  return [
    [minLng, Math.min(...lats)],
    [maxLng, Math.max(...lats)],
  ];
}

/** Sage water and warm-grey land, so the map sits inside the app's palette. */
function tintToPalette(map: import("maplibre-gl").Map) {
  for (const layer of map.getStyle().layers ?? []) {
    try {
      if (layer.type === "background") map.setPaintProperty(layer.id, "background-color", "#eceee8");
      else if (layer.type === "fill" && /water|ocean|sea/.test(layer.id)) map.setPaintProperty(layer.id, "fill-color", "#c8cfb4");
    } catch {
      /* a layer the style doesn't let us repaint: leave it */
    }
  }
}

function pinElement() {
  const el = document.createElement("div");
  el.className = "game-pin";
  el.innerHTML = `
    <span class="game-pin-radar"></span>
    <svg width="34" height="44" viewBox="0 0 34 44" aria-hidden="true">
      <defs><linearGradient id="pin-g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#c2003f"/><stop offset="1" stop-color="#f20056"/>
      </linearGradient></defs>
      <path d="M17 43C15 33 2 27 2 16a15 15 0 1 1 30 0c0 11-13 17-15 27z" fill="url(#pin-g)" stroke="#fff" stroke-width="2.5"/>
      <circle cx="17" cy="16" r="5.5" fill="#fff"/>
    </svg>`;
  return el;
}

function answerElement() {
  const el = document.createElement("div");
  el.className = "game-answer";
  el.innerHTML = `
    <div class="anim-pin-drop">
      <svg width="40" height="50" viewBox="0 0 40 50" aria-hidden="true">
        <path d="M20 49C18 38 2 31 2 18a18 18 0 1 1 36 0c0 13-16 20-18 31z" fill="#5c604d" stroke="#fff" stroke-width="3"/>
        <path d="M13 18l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>`;
  return el;
}
