import { game } from "@/config/site";
import { colorFor } from "./share";

export const OG_SIZE = { width: 1200, height: 630 };

// Shared layout for link-preview images (WhatsApp, LinkedIn, X).
// next/og supports a subset of CSS: every multi-child div needs display:flex.
export function OgCard({
  eyebrow,
  title,
  points,
  footer,
}: {
  eyebrow: string;
  title: string;
  points: number[];
  footer: string;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        backgroundImage: "linear-gradient(135deg, #e5e7e1 0%, #e5e7e1 55%, #c8cfb4 100%)",
        color: "#24271d",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
        <span style={{ fontWeight: 800, color: "#24271d" }}>{game.name}<span style={{ color: "#f20056" }}>.</span></span>
        <span style={{ color: "#5c604d", fontFamily: "monospace", fontSize: 28 }}>{eyebrow}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1.5 }}>{title}</div>
        <div style={{ display: "flex", gap: 16, marginTop: 40 }}>
          {points.map((p, i) => (
            <div
              key={i}
              style={{ width: 72, height: 72, borderRadius: 14, background: colorFor(p) }}
            />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 30, color: "#c2003f" }}>{footer}</div>
    </div>
  );
}
