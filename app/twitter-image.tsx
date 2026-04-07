import { ImageResponse } from "next/og"

export const runtime = "edge"
export const alt = "QR Flow - QR Codes Dinâmicos para Suas Campanhas"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0f172a 0%, #3b0764 50%, #0f172a 100%)",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "10%",
            left: "10%",
            width: 400,
            height: 400,
            borderRadius: "50%",
            background: "rgba(168,85,247,0.15)",
            filter: "blur(80px)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 40 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              background: "rgba(255,255,255,0.1)",
              border: "2px solid rgba(255,255,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 40,
            }}
          >
            ▦
          </div>
          <span style={{ fontSize: 52, fontWeight: 800, color: "#ffffff", letterSpacing: "-1px" }}>
            QR Flow
          </span>
        </div>

        <div
          style={{
            fontSize: 48,
            fontWeight: 700,
            color: "#ffffff",
            textAlign: "center",
            lineHeight: 1.2,
            maxWidth: 900,
            marginBottom: 24,
          }}
        >
          QR Codes Dinâmicos que{" "}
          <span style={{ color: "#c4b5fd" }}>vendem mais</span>
        </div>

        <div
          style={{
            fontSize: 26,
            color: "rgba(221,214,254,0.85)",
            textAlign: "center",
            maxWidth: 800,
            lineHeight: 1.4,
          }}
        >
          Analytics · CRM · Automações · Plataforma #1 do Brasil
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 36,
            color: "rgba(167,139,250,0.7)",
            fontSize: 20,
            fontWeight: 500,
          }}
        >
          qrflow.com.br
        </div>
      </div>
    ),
    { ...size }
  )
}
