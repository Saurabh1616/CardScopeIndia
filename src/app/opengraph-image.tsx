import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "CardScope India — compare Indian credit cards with verified data";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "linear-gradient(135deg,#0a0e16 0%,#10202a 100%)", color: "#e7eaf0", fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 28, color: "#46d6a0", letterSpacing: 4 }}>CARDSCOPE INDIA</div>
        <div style={{ fontSize: 68, fontWeight: 700, marginTop: 24, lineHeight: 1.1 }}>Every card. Every benefit.</div>
        <div style={{ fontSize: 68, fontWeight: 700, color: "#8d97a9" }}>One intelligence platform.</div>
        <div style={{ fontSize: 28, marginTop: 40, color: "#8d97a9" }}>Sourced fees · real reward maths · devaluation radar</div>
      </div>
    ),
    size,
  );
}
