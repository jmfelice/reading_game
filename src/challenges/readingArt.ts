import foxMapPage from '../assets/art/fox-map-page.jpg'
import cardBeach from '../assets/art/card-beach.jpg'
import cardForest from '../assets/art/card-forest.jpg'
import cardCave from '../assets/art/card-cave.jpg'
import sceneLetterLagoon from '../assets/art/scene-letter-lagoon.jpg'
import sceneSoundShore from '../assets/art/scene-sound-shore.jpg'
import sceneBlendBay from '../assets/art/scene-blend-bay.jpg'
import sceneStoryGrove from '../assets/art/scene-story-grove.jpg'
import sceneEvidenceRidge from '../assets/art/scene-evidence-ridge.jpg'
import sceneThemePeak from '../assets/art/scene-theme-peak.jpg'
import type { StoryRecord } from '../content.ts'

const ISLAND_SCENES: Record<string, string> = {
  'letter-lagoon': sceneLetterLagoon,
  'sound-shore': sceneSoundShore,
  'blend-bay': sceneBlendBay,
  'story-grove': sceneStoryGrove,
  'evidence-ridge': sceneEvidenceRidge,
  'theme-peak': sceneThemePeak,
  'home-harbor': sceneBlendBay,
}

const CARD_ART: Record<string, string> = {
  beach: cardBeach,
  'beach-sand': cardBeach,
  forest: cardForest,
  cave: cardCave,
}

export function isFoxMapStory(story?: StoryRecord): boolean {
  return story?.id === 'story-2-p1-map-in-sand'
}

export function storyPageArt(story?: StoryRecord): string {
  if (isFoxMapStory(story)) {
    return foxMapPage
  }

  return ISLAND_SCENES[story?.island ?? ''] ?? sceneBlendBay
}

export function paintedCardArt(hint: string | null, label: string): string | null {
  const key = (hint ?? label).trim().toLowerCase()
  return CARD_ART[key] ?? CARD_ART[label.trim().toLowerCase()] ?? null
}

export function islandPageCount(stories: StoryRecord[], island: string): number {
  return stories.filter((story) => story.island === island && !story.libraryPage).length
}

export const FORM_LABELS = {
  'sound-trail': 'Pick the Sound',
  'words-falling': 'Words Falling',
  'page-read': 'Page Read',
  'word-chest': 'Word Picking Game',
  'meaning-check': 'Find a Word',
  'glow-read': 'Speed Reading',
  'review-gate': 'Find a Word',
  'library-page': 'Page Read',
} as const
