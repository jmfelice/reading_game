import worldMapScene from '../assets/map/world-map-scene.jpg'
import pipFox from '../assets/map/pip-fox.png'
import letterLagoon from '../assets/map/island-letter-lagoon.jpg'
import soundShore from '../assets/map/island-sound-shore.jpg'
import blendBay from '../assets/map/island-blend-bay.jpg'
import storyGrove from '../assets/map/island-story-grove.jpg'
import evidenceRidge from '../assets/map/island-evidence-ridge.jpg'
import themePeak from '../assets/map/island-theme-peak.jpg'
import homeHarbor from '../assets/map/island-home-harbor.jpg'

export const WORLD_MAP_SCENE = worldMapScene
export const PIP_FOX = pipFox

export const ISLAND_PATH_WAYPOINTS: Record<string, [number, number][]> = {
  'letter-lagoon': [
    [50, 78],
    [38, 68],
    [30, 58],
    [42, 48],
    [56, 40],
    [48, 30],
  ],
  'sound-shore': [
    [52, 78],
    [46, 68],
    [40, 58],
    [50, 48],
    [58, 38],
    [50, 28],
  ],
  'blend-bay': [
    [50, 78],
    [40, 68],
    [34, 58],
    [46, 48],
    [58, 38],
    [50, 28],
  ],
  'story-grove': [
    [50, 78],
    [42, 68],
    [36, 58],
    [50, 48],
    [60, 38],
    [50, 28],
  ],
  'evidence-ridge': [
    [50, 78],
    [46, 68],
    [42, 58],
    [50, 48],
    [56, 38],
    [50, 28],
  ],
  'theme-peak': [
    [50, 78],
    [44, 68],
    [38, 58],
    [48, 48],
    [56, 38],
    [50, 26],
  ],
  'home-harbor': [
    [52, 78],
    [46, 62],
    [54, 48],
    [48, 34],
  ],
}

export const ISLAND_PATH_ART: Record<string, string> = {
  'letter-lagoon': letterLagoon,
  'sound-shore': soundShore,
  'blend-bay': blendBay,
  'story-grove': storyGrove,
  'evidence-ridge': evidenceRidge,
  'theme-peak': themePeak,
  'home-harbor': homeHarbor,
}

export type IslandHotspot = {
  id: string
  left: string
  top: string
  width: string
  height: string
  labelLeft: string
  labelTop: string
}

export const WORLD_ISLAND_HOTSPOTS: IslandHotspot[] = [
  {
    id: 'letter-lagoon',
    left: '2%',
    top: '27%',
    width: '30%',
    height: '34%',
    labelLeft: '48%',
    labelTop: '68%',
  },
  {
    id: 'sound-shore',
    left: '30%',
    top: '20%',
    width: '24%',
    height: '34%',
    labelLeft: '50%',
    labelTop: '58%',
  },
  {
    id: 'blend-bay',
    left: '50%',
    top: '20%',
    width: '24%',
    height: '34%',
    labelLeft: '50%',
    labelTop: '58%',
  },
  {
    id: 'theme-peak',
    left: '72%',
    top: '22%',
    width: '27%',
    height: '40%',
    labelLeft: '52%',
    labelTop: '62%',
  },
  {
    id: 'story-grove',
    left: '6%',
    top: '54%',
    width: '36%',
    height: '40%',
    labelLeft: '46%',
    labelTop: '72%',
  },
  {
    id: 'evidence-ridge',
    left: '54%',
    top: '54%',
    width: '32%',
    height: '38%',
    labelLeft: '50%',
    labelTop: '70%',
  },
]
