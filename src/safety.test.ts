import assert from 'node:assert/strict'
import { test } from 'node:test'
import { childProgressExport, exportFilename, remainingChildren, SAFETY_NOTE } from './familyExport.ts'
import { createChildSave } from './profile.ts'
import { captionsEnabled, getSpeechSettings, isMuted, setCaptionsEnabled, setMuted } from './speech.ts'

test('export keeps one child save and a device-safe filename', () => {
  const maya = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
  maya.progress.pagesRestored = ['story-2-p1-map-sand']
  maya.progress.rewards.stars = 3

  const payload = childProgressExport(maya, '2026-12-20T20:00:00.000Z')

  assert.equal(payload.app, 'lantern-isles')
  assert.equal(payload.kind, 'child-progress')
  assert.equal(payload.child.nickname, 'Maya')
  assert.deepEqual(payload.child.progress.pagesRestored, ['story-2-p1-map-sand'])
  assert.equal(payload.child.progress.rewards.stars, 3)
  assert.equal(exportFilename('Maya'), 'lantern-isles-maya-progress.json')
  assert.match(SAFETY_NOTE, /no ads/)
  assert.match(SAFETY_NOTE, /no child accounts/)
})

test('deleting one child leaves the other child on the device', () => {
  const maya = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
  const leo = createChildSave({ nickname: 'Leo', avatar: 'owl', grade: 'K' })

  const remaining = remainingChildren([maya, leo], maya.id)

  assert.equal(remaining.length, 1)
  assert.equal(remaining[0]?.nickname, 'Leo')
  assert.equal(remaining[0]?.id, leo.id)
})

test('mute and captions can be turned on and off', () => {
  setMuted(false)
  setCaptionsEnabled(true)
  assert.equal(isMuted(), false)
  assert.equal(captionsEnabled(), true)

  setMuted(true)
  setCaptionsEnabled(false)
  assert.deepEqual(getSpeechSettings(), { muted: true, captionsOn: false })

  setMuted(false)
  setCaptionsEnabled(true)
  assert.equal(isMuted(), false)
  assert.equal(captionsEnabled(), true)
})
