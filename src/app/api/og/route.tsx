import { ImageResponse } from "next/og"

export const runtime = "edge"

export async function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "flex-start",
        background: "linear-gradient(135deg, #19364d 0%, #142c3e 100%)",
        padding: "80px",
        position: "relative",
      }}
    >
      {/* Gold accent bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "6px",
          height: "100%",
          background: "#bfbb9b",
        }}
      />

      {/* Domain */}
      <div
        style={{
          display: "flex",
          color: "#bfbb9b",
          fontSize: "22px",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          marginBottom: "32px",
          fontFamily: "serif",
        }}
      >
        medvet.hu
      </div>

      {/* Title */}
      <div
        style={{
          display: "flex",
          color: "#ffffff",
          fontSize: "64px",
          fontWeight: 700,
          lineHeight: 1.15,
          fontFamily: "serif",
          marginBottom: "24px",
        }}
      >
        Med.Vet.
      </div>

      {/* Subtitle */}
      <div
        style={{
          display: "flex",
          color: "#bfbb9b",
          fontSize: "32px",
          fontWeight: 400,
          fontFamily: "serif",
          letterSpacing: "0.05em",
        }}
      >
        Állatorvosi Rendelő
      </div>

      {/* Bottom tagline */}
      <div
        style={{
          position: "absolute",
          bottom: "60px",
          left: "86px",
          display: "flex",
          color: "#607e96",
          fontSize: "20px",
          fontFamily: "serif",
        }}
      >
        Budapest
      </div>
    </div>,
    { width: 1200, height: 630 },
  )
}
