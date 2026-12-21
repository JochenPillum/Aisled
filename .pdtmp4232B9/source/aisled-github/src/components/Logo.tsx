interface LogoProps {
  size?: number;
  tone?: "dark" | "light";
}

/** The Aisled mark: a looping walk through the store, ending at an orange pin. */
export function Logo({ size = 34, tone = "dark" }: LogoProps) {
  const background = tone === "dark" ? "#18463B" : "#DDF06C";
  const stroke = tone === "dark" ? "#DDF06C" : "#18463B";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="36" height="36" rx="11" fill={background} />
      <path
        d="M9 11.5h11.5a5 5 0 0 1 0 10H15a5 5 0 0 0 0 10h11"
        stroke={stroke}
        strokeWidth="3.3"
        strokeLinecap="round"
      />
      <circle cx="27.2" cy="10" r="3.1" fill="#FF7E47" />
    </svg>
  );
}

export function Wordmark({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <span className={`wordmark wordmark--${tone}`}>
      <Logo tone={tone === "dark" ? "dark" : "light"} />
      <span>aisled</span>
    </span>
  );
}
