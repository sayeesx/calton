import React from "react";

export function WeztenLogo({
  variant = "color",
  showWordmark = true,
}: {
  variant?: "color" | "white";
  showWordmark?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="weztenBlueGrad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <path
          d="M26.8 8.4C26.7 8.1 26.4 7.9 26.1 7.9C25.8 7.9 23.2 7.8 23.2 7.8C23.2 7.8 21.1 5.8 20.9 5.6C20.7 5.4 20.3 5.5 20.1 5.5L19.1 5.8C18.6 4.3 17.5 3 15.8 3C15.7 3 15.6 3 15.5 3C15 2.4 14.3 2 13.5 2C11.1 2 9.9 4.9 9.5 6.4L6.3 7.4C5.4 7.7 5.3 7.8 5.2 8.7C5.1 9.4 3 26.3 3 26.3L21.5 29.8L29 28C29 28 26.9 8.7 26.8 8.4ZM18.1 6.1L14.3 7.3C14.7 5.9 15.4 4.5 16.5 4.1C17.3 4.4 17.8 5.3 18.1 6.1ZM15.5 3.9C14.3 4.4 13.4 6 13 7.7L10.7 8.4C11.2 6.5 12.2 4 13.7 3.3C14.4 3.4 15 3.6 15.5 3.9Z"
          fill={variant === "white" ? "#FFFFFF" : "url(#weztenBlueGrad)"}
        />
        <path
          d="M9.6 14.1L11.7 22.1L14.4 15.9L17 22.1L19.6 13.8"
          stroke={variant === "white" ? "#000000" : "#FFFFFF"}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span className="text-[21px] font-bold tracking-tight lowercase italic text-white">
          wezten
        </span>
      )}
    </span>
  );
}
