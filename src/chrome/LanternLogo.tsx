type LanternLogoProps = {
  size?: number
}

export function LanternLogo({ size = 72 }: LanternLogoProps) {
  return (
    <svg
      className="lantern-logo"
      viewBox="0 0 80 80"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="40" cy="40" r="38" fill="#1c6d74" />
      <circle cx="40" cy="40" r="33" fill="#f4c56a" />
      <circle cx="40" cy="40" r="29" fill="#1c5e68" />
      <path d="M28 20h24l3 8H25z" fill="#e0a23a" />
      <rect x="34" y="14" width="12" height="7" rx="2.5" fill="#f0c14d" />
      <path d="M40 10v5" stroke="#f6e2a8" strokeWidth="2" strokeLinecap="round" />
      <rect x="24" y="28" width="32" height="30" rx="8" fill="#d8892c" />
      <rect x="29" y="33" width="22" height="20" rx="5" fill="#ffe7a0" />
      <ellipse cx="40" cy="43" rx="6" ry="8" fill="#fff6d2" />
      <path d="M27 58h26l-3 8H30z" fill="#b56e22" />
    </svg>
  )
}
