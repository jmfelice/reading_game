type LanternIconProps = {
  className?: string
  glowing?: boolean
}

export function LanternIcon({ className, glowing = true }: LanternIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 64"
      width="36"
      height="48"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="24" cy="60" rx="10" ry="2.4" fill="rgba(42, 68, 80, 0.18)" />
      <path d="M18 8h12l2 6H16z" fill="#c9842a" />
      <rect x="20" y="4" width="8" height="5" rx="2" fill="#e0a23a" />
      <path d="M24 2.5v3" stroke="#8a5a18" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="14" y="14" width="20" height="32" rx="6" fill="#d8892c" />
      <rect x="17" y="17" width="14" height="26" rx="4" fill={glowing ? '#ffe7a0' : '#f3d7a0'} />
      {glowing ? <ellipse cx="24" cy="30" rx="5" ry="8" fill="#fff6d2" /> : null}
      <path d="M16 46h16l-2 8H18z" fill="#b56e22" />
      <rect x="19" y="53" width="10" height="3.5" rx="1.2" fill="#8a5418" />
    </svg>
  )
}
