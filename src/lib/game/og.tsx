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
        backgroundImage: "linear-gradient(135deg, #120d33 0%, #2a2170 55%, #5b1d6e 100%)",
        color: "#f6f4ff",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
        <span style={{ fontWeight: 800, color: "#facc15" }}>{game.name}</span>
        <span style={{ color: "#aaa4d8", fontFamily: "monospace", fontSize: 28 }}>{eyebrow}</span>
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
      <div style={{ display: "flex", fontSize: 30, color: "#ec4899" }}>{footer}</div>
    </div>
  );
}
