import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#141b1d" }}>
        <svg width="132" height="132" viewBox="4 4 24 24">
          <path d="M7.5 15.2 16 8l8.5 7.2V23a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 23z" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="m12.4 18.3 2.6 2.6 4.8-5.4" fill="none" stroke="#4fd1bd" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    size
  );
}
