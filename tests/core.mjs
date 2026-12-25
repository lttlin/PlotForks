import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'
const { graph } = core
test('PlotForks · graph', () => {
  const story = graph('A -> B, C\nB -> A\nD')
  assert.deepEqual(story.stuck, ['A', 'B'])
  assert.deepEqual(story.missing, ['C'])
  assert.deepEqual(story.unreachable, ['D'])
  assert.throws(() => graph('A\nA'))
  assert.deepEqual(graph('A -> B, C\nB -> A\nC').stuck, [])
})
