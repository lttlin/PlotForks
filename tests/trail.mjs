import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'
import i18n from '../i18n.js'

const { graph, editTrail, moveTrail, rewindTrail, playable, formatTrail, replayIndex } = core
const { messages, translate } = i18n
const en = (key, args) => translate('en', key, args)
const ferry = graph(messages.en.demo)
const storm = ['Last ferry', 'Board', 'Deck', 'Storm']

test('the playthrough follows actual choices even if the shortest route differs', () => {
  const start = editTrail({ path: [] }, ferry)
  assert.deepEqual(start.path, ['Last ferry'])
  const original = moveTrail(start, storm)
  const rewound = rewindTrail(original, 2)
  assert.deepEqual(rewound.path, storm.slice(0, 3))
  const other = moveTrail(rewound, [...rewound.path, 'Sunrise'])
  assert.deepEqual(other.previous, storm)
  assert.ok(playable(ferry, other.previous))
  assert.equal(replayIndex(ferry.routes.get('Sunrise'), other.path), -1)
  assert.equal(formatTrail(ferry, other.path, en), [
    'PlotForks · Playthrough',
    '3 choices · The end',
    '',
    '0. Last ferry',
    '1. Last ferry → Board',
    '2. Board → Deck',
    '3. Deck → Sunrise',
    '',
  ].join('\n'))
  assert.deepEqual(ferry.routes.get('Sunrise'), ['Last ferry', 'Board', 'Cabin', 'Sunrise'])
  assert.deepEqual(original.path, storm)
})

test('rewind addresses occurrences, including the start and consecutive self-loops', () => {
  const story = graph('A → A，B, C\nB → A\nC')
  const play = { path: ['A', 'A', 'B', 'A', 'A', 'C'] }
  assert.ok(playable(story, play.path))
  for (const i of [0, 1, 2, 3, 4]) {
    const state = rewindTrail(play, i)
    assert.deepEqual(state.path, play.path.slice(0, i + 1))
    assert.deepEqual(state.previous, play.path)
    assert.ok(playable(story, state.path))
  }
  for (const index of [-1, 1.5, 5, 6, NaN, null, '2']) {
    assert.equal(rewindTrail(play, index), play)
  }
  const text = formatTrail(story, play.path, en)
  assert.match(text, /1\. A → A\n2\. A → B\n3\. B → A\n4\. A → A\n5\. A → C/)
})

test('a new branch retains one backup until retraced or replaced by another rewind', () => {
  const a = moveTrail({ path: storm }, ['Last ferry'])
  const b = moveTrail(a, ['Last ferry', 'Stay'])
  const c = moveTrail(b, ['Last ferry', 'Stay', 'Walk home'])
  assert.deepEqual(c.previous, storm)
  assert.deepEqual(rewindTrail(c, 0).previous, c.path)
  assert.equal(moveTrail(a, storm).previous, undefined)
  assert.deepEqual(moveTrail(c, ferry.routes.get('Sunrise')).previous, c.path)
  const edited = graph(messages.en.demo.replace('Deck -> Sunrise, Storm', 'Deck -> Sunrise'))
  assert.ok(playable(edited, c.path))
  assert.equal(playable(edited, c.previous), false)
  assert.equal(formatTrail(edited, c.previous, en), '')
})

test('edits trim at the first broken link and recover only before another move', () => {
  const edited = graph(messages.en.demo.replace('Cabin, Deck', 'Cabin'))
  const clipped = editTrail({ path: storm }, edited)
  assert.deepEqual(clipped.path, ['Last ferry', 'Board'])
  assert.equal(clipped.notice, 'trailTrimmed')
  assert.equal(formatTrail(edited, clipped.path, en),
    'PlotForks · Playthrough\n1 choice · In progress\n\n0. Last ferry\n1. Last ferry → Board\n')
  assert.deepEqual(editTrail(clipped, ferry).path, storm)
  assert.equal(editTrail(clipped, ferry).notice, 'trailResumed')

  const branch = moveTrail(clipped, [...clipped.path, 'Cabin'])
  assert.equal(branch.pending, undefined)
  assert.deepEqual(editTrail(branch, ferry).path, ['Last ferry', 'Board', 'Cabin'])
  const reordered = graph(messages.en.demo.replace('Cabin, Deck', 'Deck、Cabin'))
  assert.deepEqual(editTrail({ path: storm }, reordered).path, storm)
  assert.equal(editTrail({ path: storm }, reordered).notice, undefined)
})

test('syntax errors suspend play and changed starts cannot leak old steps into exports', () => {
  const paused = editTrail({ path: storm }, null)
  assert.equal(paused.notice, 'trailPaused')
  assert.deepEqual(paused.path, [])
  assert.equal(formatTrail(null, paused.path, en), '')
  const different = graph('Board\nOther')
  const restarted = editTrail(paused, different)
  assert.equal(restarted.notice, 'trailRestarted')
  assert.deepEqual(restarted.path, ['Board'])
  assert.equal(formatTrail(different, ['Other'], en), '')
  assert.equal(formatTrail(different, restarted.path, en),
    'PlotForks · Playthrough\n0 choices · The end\n\n0. Board\n')
  const resumed = editTrail(editTrail(restarted, null), ferry)
  assert.equal(resumed.notice, 'trailResumed')
  assert.deepEqual(resumed.path, storm)
})

test('missing choices cannot be exported and a long closed walk stays in order', () => {
  const story = graph('Loop → Loop, Missing')
  const path = Array(501).fill('Loop')
  assert.equal(formatTrail(story, ['Loop', 'Missing'], en), '')
  assert.equal(formatTrail(story, [], en), '')
  assert.equal(formatTrail(story, ['Loop', 'Wrong'], en), '')
  const text = formatTrail(story, path, en)
  assert.match(text, /500 choices · No way to end/)
  assert.ok(text.endsWith('500. Loop → Loop\n'))
  assert.equal(rewindTrail({ path }, 307).path.length, 308)
})

test('all six locales export the same literal scene names with localized counts and outcomes', () => {
  const path = ['🚢', '<Deck> $&', '終点']
  const story = graph('🚢 → <Deck> $&\n<Deck> $& -> 終点\n終点')
  for (const locale of Object.keys(messages)) {
    const t = (key, args) => translate(locale, key, args)
    const lines = formatTrail(story, path, t).split('\n')
    assert.equal(lines[0], 'PlotForks · ' + messages[locale].playthrough)
    assert.equal(lines[1], t('steps', { n: 2 }) + ' · ' + messages[locale].end)
    assert.deepEqual(lines.slice(2), ['', '0. 🚢', '1. 🚢 → <Deck> $&', '2. <Deck> $& → 終点', ''])
    assert.ok(t('trailTrimmed', { n: 1, name: path[1] }).includes(path[1]))
    assert.ok(t('restoreTrail', { name: path[1] }).includes(path[1]))
  }
})
