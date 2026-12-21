import aurora from '../assets/reward/creatures/aurora.jpg'
import bramble from '../assets/reward/creatures/bramble.jpg'
import cliff from '../assets/reward/creatures/cliff.jpg'
import coralyn from '../assets/reward/creatures/coralyn.jpg'
import echo from '../assets/reward/creatures/echo.jpg'
import ember from '../assets/reward/creatures/ember.jpg'
import fern from '../assets/reward/creatures/fern.jpg'
import harborPippin from '../assets/reward/creatures/harbor-pippin.jpg'
import lumi from '../assets/reward/creatures/lumi.jpg'
import mossly from '../assets/reward/creatures/mossly.jpg'
import nori from '../assets/reward/creatures/nori.jpg'
import pebble from '../assets/reward/creatures/pebble.jpg'
import pip from '../assets/reward/creatures/pip.jpg'
import quartz from '../assets/reward/creatures/quartz.jpg'
import ridge from '../assets/reward/creatures/ridge.jpg'
import ripple from '../assets/reward/creatures/ripple.jpg'
import shellie from '../assets/reward/creatures/shellie.jpg'
import summit from '../assets/reward/creatures/summit.jpg'
import tidekin from '../assets/reward/creatures/tidekin.jpg'
import willow from '../assets/reward/creatures/willow.jpg'

const PORTRAITS: Record<string, string> = {
  pip,
  fern,
  lumi,
  mossly,
  coralyn,
  tidekin,
  pebble,
  shellie,
  ripple,
  echo,
  nori,
  bramble,
  willow,
  cliff,
  quartz,
  ridge,
  aurora,
  summit,
  ember,
  'harbor-pippin': harborPippin,
}

type CreaturePortraitProps = {
  id: string
  name: string
}

export function CreaturePortrait({ id, name }: CreaturePortraitProps) {
  const src = PORTRAITS[id] ?? pip
  return <img className="creature-portrait" src={src} alt={name} width={76} height={76} />
}
