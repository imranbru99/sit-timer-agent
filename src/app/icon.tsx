import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "64px",
          height: "64px",
          background: "#c5c3bd",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: "46px",
            height: "46px",
            borderRadius: "23px",
            background: "#f7f5f0",
            border: "4px solid #3c4046",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div style={{ width: "3px", height: "16px", background: "#6d5a38", marginBottom: "10px" }} />
        </div>
      </div>
    ),
    size,
  );
}
