import { ImageResponse } from "next/og";
import resumeData from "@/data/resume.json";

export const alt = `${resumeData.basics.name} | ${resumeData.basics.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const { name, title } = resumeData.basics;
  const tags = ["React.js", "Node.js", "MongoDB", "PostgreSQL", "LLM Integration"];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          backgroundColor: "#020617",
          backgroundImage:
            "radial-gradient(circle at 15% 10%, rgba(52,211,153,0.22), transparent 45%), radial-gradient(circle at 90% 90%, rgba(96,165,250,0.22), transparent 45%)",
          color: "#E2E8F0",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 40,
            fontWeight: 800,
            color: "#34D399",
            marginBottom: 32,
          }}
        >
          AS.
        </div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 800, color: "#FFFFFF" }}>
          {name}
        </div>
        <div style={{ display: "flex", fontSize: 40, color: "#34D399", marginTop: 12 }}>
          {title}
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 48 }}>
          {tags.map((t) => (
            <div
              key={t}
              style={{
                display: "flex",
                padding: "10px 22px",
                fontSize: 26,
                borderRadius: 999,
                color: "#6EE7B7",
                background: "rgba(52,211,153,0.12)",
                border: "1px solid rgba(52,211,153,0.35)",
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
