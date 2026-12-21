import coast from '../assets/reward/coast.jpg'
import lantern from '../assets/reward/lantern.png'
import skillBook from '../assets/reward/skill-book.jpg'
import skillChest from '../assets/reward/skill-chest.jpg'
import skillStar from '../assets/reward/skill-star.jpg'
import iconBook from '../assets/reward/icon-book.png'
import iconClock from '../assets/reward/icon-clock.png'
import iconLock from '../assets/reward/icon-lock.png'
import iconSprout from '../assets/reward/icon-sprout.png'
import leaf from '../assets/reward/leaf.png'

export function RewardScene() {
  return <img className="reward-scene" src={coast} alt="" />
}

export function GlowingLantern() {
  return <img className="reward-lantern" src={lantern} alt="" />
}

export function IslesLogo() {
  return (
    <div className="reward-logo" aria-label="Lantern Isles">
      <svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
        <path d="M24 10h16l3 6H21z" fill="#f0c14d" />
        <rect x="22" y="16" width="20" height="28" rx="6" fill="#d8892c" />
        <rect x="26" y="20" width="12" height="20" rx="3" fill="#ffe7a0" />
        <path d="M22 44h20l-3 8H25z" fill="#b56e22" />
      </svg>
      <strong>
        LANTERN
        <br />
        ISLES
      </strong>
    </div>
  )
}

export function SkillBookIcon() {
  return <img className="reward-skill-icon" src={skillBook} alt="" />
}

export function SkillStarIcon() {
  return <img className="reward-skill-icon" src={skillStar} alt="" />
}

export function SkillChestIcon() {
  return <img className="reward-skill-icon" src={skillChest} alt="" />
}

export function LockMark() {
  return <img className="reward-footer-icon" src={iconLock} alt="" />
}

export function ClockMark() {
  return <img className="reward-footer-icon" src={iconClock} alt="" />
}

export function BookMark() {
  return <img className="reward-footer-icon" src={iconBook} alt="" />
}

export function SproutMark() {
  return <img className="reward-footer-icon" src={iconSprout} alt="" />
}

export function FooterLeaf({ side }: { side: 'left' | 'right' }) {
  return <img className={`reward-footer-leaf ${side}`} src={leaf} alt="" />
}
