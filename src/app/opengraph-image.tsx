import { ImageResponse } from "next/og";

export const alt = "OBSIDIAN — The Future Is Not Flat.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background:
            "radial-gradient(circle at 72% 48%, rgba(75,139,255,0.22) 0%, rgba(16,24,46,0.45) 32%, #050507 68%)",
          color: "#E6E9EF",
          fontFamily: "sans-serif",
          overflow: "hidden",
          padding: "64px 72px",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Architectural grid lines */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "120px 120px",
          }}
        />

        {/* Monumental right-side geometric monolith vector */}
        <svg
          width="480"
          height="480"
          viewBox="0 0 400 400"
          style={{
            position: "absolute",
            right: "42px",
            top: "74px",
          }}
        >
          <circle
            cx="200"
            cy="200"
            r="168"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
            fill="none"
          />
          <circle
            cx="200"
            cy="200"
            r="134"
            stroke="rgba(75,139,255,0.38)"
            strokeWidth="1.2"
            strokeDasharray="6 10"
            fill="none"
          />
          <polygon
            points="200,56 324,128 324,272 200,344 76,272 76,128"
            stroke="rgba(230,233,239,0.72)"
            strokeWidth="1.5"
            fill="rgba(12,14,22,0.58)"
          />
          <polygon
            points="200,104 282,152 282,248 200,296 118,248 118,152"
            stroke="rgba(75,139,255,0.85)"
            strokeWidth="1.5"
            fill="rgba(75,139,255,0.08)"
          />
          <line
            x1="200"
            y1="56"
            x2="200"
            y2="344"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1"
          />
          <line
            x1="76"
            y1="128"
            x2="324"
            y2="272"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
          />
          <line
            x1="324"
            y1="128"
            x2="76"
            y2="272"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
          />
          <circle cx="200" cy="200" r="18" fill="rgba(75,139,255,0.85)" />
          <circle cx="200" cy="200" r="38" stroke="rgba(140,185,255,0.5)" strokeWidth="1" fill="none" />
        </svg>

        {/* Top Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 2,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "18px",
              letterSpacing: "0.42em",
              color: "#E6E9EF",
              fontWeight: 600,
            }}
          >
            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "9999px",
                background: "#4B8BFF",
              }}
            />
            OBSIDIAN
          </div>
          <div
            style={{
              fontSize: "13px",
              letterSpacing: "0.28em",
              color: "#8A919E",
            }}
          >
            00 / 05 — INTERACTIVE 3D
          </div>
        </div>

        {/* Center Typography */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            zIndex: 2,
            maxWidth: "700px",
          }}
        >
          <div
            style={{
              fontSize: "76px",
              lineHeight: 0.94,
              letterSpacing: "-0.04em",
              fontWeight: 700,
              color: "#FFFFFF",
              marginBottom: "22px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>THE FUTURE</span>
            <span style={{ color: "#9BA3B4" }}>IS NOT FLAT.</span>
          </div>
          <div
            style={{
              fontSize: "22px",
              color: "#8A919E",
              letterSpacing: "0.01em",
              lineHeight: 1.4,
            }}
          >
            Beyond dimensions. Beyond expectations. Beyond ordinary.
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "22px",
            zIndex: 2,
          }}
        >
          <div
            style={{
              fontSize: "14px",
              letterSpacing: "0.26em",
              color: "#B4BBC9",
            }}
          >
            CREATED BY PRAJEETH RAMANNA
          </div>
          <div
            style={{
              fontSize: "13px",
              letterSpacing: "0.22em",
              color: "#6CA4FF",
            }}
          >
            © 2026
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
