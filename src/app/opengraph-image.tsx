import { ImageResponse } from "next/og";

export const alt = "Stanovanjski problem: izračun kredita in primerjava bank";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#f2f7f6",
          color: "#141b1d",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 96, height: 96, borderRadius: 27, background: "#141b1d", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="72" height="72" viewBox="4 4 24 24">
              <path d="M7.5 15.2 16 8l8.5 7.2V23a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 23z" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="m12.4 18.3 2.6 2.6 4.8-5.4" fill="none" stroke="#4fd1bd" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{ display: "flex", fontSize: 48, fontWeight: 700, letterSpacing: -1.5 }}>
            stanovanjski<span style={{ color: "#127268" }}>problem</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05 }}>
            Stanovanjski kredit, izračunan v minuti.
          </div>
          <div style={{ fontSize: 34, color: "#56646a" }}>
            Kreditna sposobnost · obrok · primerjava bank · Euribor
          </div>
        </div>
      </div>
    ),
    size
  );
}
