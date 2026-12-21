type TitleBannerProps = {
  title?: string
}

function LeafMark({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      className={flip ? 'title-banner-leaf flip' : 'title-banner-leaf'}
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 14c6-1 10-6 12-12 2 8-1 16-8 18-3-1-5-3-4-6z"
        fill="#c9842a"
      />
      <path d="M8 16c3-2 6-6 8-11" fill="none" stroke="#8a5a18" strokeWidth="1.2" />
    </svg>
  )
}

export function TitleBanner({ title = 'Lantern Isles' }: TitleBannerProps) {
  return (
    <div className="title-banner" data-testid="title-banner">
      <LeafMark />
      <span className="title-banner-text">{title}</span>
      <LeafMark flip />
    </div>
  )
}
