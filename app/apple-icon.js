import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f59e0b 0%, #d95d39 48%, #9f2f19 100%)",
          borderRadius: 42,
        }}
      >
        <svg width="132" height="132" viewBox="0 0 64 64" fill="none">
          <circle
            cx="32"
            cy="32"
            r="20"
            stroke="#fff7ed"
            strokeOpacity="0.35"
            strokeWidth="2.5"
            strokeDasharray="30 10 7 10"
            strokeLinecap="round"
          />
          <path
            d="M32 11.5C33.6 22.8 41.2 30.4 52.5 32C41.2 33.6 33.6 41.2 32 52.5C30.4 41.2 22.8 33.6 11.5 32C22.8 30.4 30.4 22.8 32 11.5Z"
            fill="#ffffff"
          />
          <circle cx="48" cy="16" r="4" fill="#fef3c7" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
