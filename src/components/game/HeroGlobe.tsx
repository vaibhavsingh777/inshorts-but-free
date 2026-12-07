"use client";

import { useEffect, useMemo, useState } from "react";
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import landTopo from "world-atlas/land-110m.json";

export type GlobePin = { lat: number; lng: number; kind: "answer" | "guess" | "mystery" };
export type GlobeArc = { from: [lng: number, lat: number]; to: [lng: number, lat: number] };

const SIZE = 400;
const TILT = -18; // look slightly down from the north
const land = feature(
  landTopo as unknown as Topology,
  (landTopo as unknown as Topology).objects.land,
);
const graticule = geoGraticule10();

// Decorative spinning globe for the dashboard hero. With today's results it
// shows your guesses, the answers and the line between them; otherwise a few
// pulsing "?" pins hint at the game.
export function HeroGlobe({ pins, arcs, start = 78 }: { pins: GlobePin[]; arcs: GlobeArc[]; start?: number }) {
  const [lambda, setLambda] = useState(-start);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      setLambda((l) => l + (now - last) * 0.006); // ~6°/s
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const { path, projection } = useMemo(() => {
    const projection = geoOrthographic()
      .scale(SIZE / 2 - 8)
      .translate([SIZE / 2, SIZE / 2])
      .rotate([lambda, TILT])
      .clipAngle(90);
    return { projection, path: geoPath(projection) };
  }, [lambda]);

  const center: [number, number] = [-lambda, -TILT];
  const visible = (lng: number, lat: number) => geoDistance([lng, lat], center) < Math.PI / 2 - 0.05;

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-full w-full" role="img" aria-label="Spinning globe">
      <defs>
        <radialGradient id="ocean" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#f3f4f0" />
          <stop offset="60%" stopColor="#d9ddd0" />
          <stop offset="100%" stopColor="#c8cfb4" />
        </radialGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="80%" stopColor="#ffbad2" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffbad2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="arc" x1="0" x2="1">
          <stop offset="0%" stopColor="#5c604d" />
          <stop offset="100%" stopColor="#f20056" />
        </linearGradient>
      </defs>

      <circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2} fill="url(#glow)" />
      <path d={path({ type: "Sphere" }) ?? ""} fill="url(#ocean)" stroke="#a3ae7e" strokeWidth={1.5} />
      <path d={path(graticule) ?? ""} fill="none" stroke="#5c604d" strokeOpacity={0.12} />
      <path d={path(land) ?? ""} fill="#a3ae7e" stroke="#5c604d" strokeWidth={0.5} />

      {arcs.map((a, i) => (
        <path
          key={i}
          d={path({ type: "LineString", coordinates: [a.from, a.to] }) ?? ""}
          fill="none"
          stroke="url(#arc)"
          strokeWidth={2}
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
      ))}

      {pins.map((p, i) => {
        if (!visible(p.lng, p.lat)) return null;
        const xy = projection([p.lng, p.lat]);
        if (!xy) return null;
        const [x, y] = xy;
        if (p.kind === "mystery") {
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r={14} fill="#f20056" opacity={0.25} className="anim-radar origin-center [transform-box:fill-box]" />
              <circle r={9} fill="#f20056" stroke="#ffffff" strokeWidth={2} />
              <text y={4} textAnchor="middle" fontSize={11} fontWeight={800} fill="#ffffff">
                ?
              </text>
            </g>
          );
        }
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={p.kind === "answer" ? 6 : 4.5}
            fill={p.kind === "answer" ? "#f20056" : "#5c604d"}
            stroke="#ffffff"
            strokeWidth={2}
          />
        );
      })}
    </svg>
  );
}
