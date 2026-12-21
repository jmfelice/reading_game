import { PAINT } from './paint.ts'

type PipWelcomeProps = {
  caption?: string
}

export function PipWelcome({ caption = 'Pip is waiting by the water.' }: PipWelcomeProps) {
  return (
    <figure className="pip-welcome">
      <img src={PAINT.pipScene} alt="Pip the fox holding a lantern" />
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
