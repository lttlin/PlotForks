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

const { validPrefix, replayIndex } = core

test('shortest routes skip missing choices, disconnected endings and cycles', () => {
  const data = graph('A -> Loop, B, C, ?\nB -> D\nD -> E\nLoop → A, Loop\nC -> E, F\nE\nF\nG')
  assert.deepEqual([...data.routes], [
    ['E', ['A', 'C', 'E']],
    ['F', ['A', 'C', 'F']],
  ])
  assert.equal(data.endingCount, 3)
  assert.deepEqual(data.unreachable, ['G'])
  assert.deepEqual(data.stuck, [])
  assert.deepEqual(data.missing, ['?'])
})

test('equal lengths use choice order, even if declarations are reversed', () => {
  const data = graph('起 → 甲，乙, 甲、丙\n丙 -> 终\n乙 －＞ 终\n甲 -> 起，终\n终')
  assert.deepEqual(data.nodes.get('起'), ['甲', '乙', '丙'])
  assert.deepEqual(data.routes.get('终'), ['起', '甲', '终'])
  assert.equal(data.depth.get('终'), 2)
})

test('single scene is a zero-step ending, a closed component has no routes', () => {
  assert.deepEqual([...graph('Only').routes], [['Only', ['Only']]])
  const data = graph('A -> B\nB -> B, ?\nC')
  assert.equal(data.routes.size, 0)
  assert.deepEqual(data.stuck, ['A', 'B'])
  assert.deepEqual(data.unreachable, ['C'])
  assert.deepEqual(graph('A -> B, E\nB -> C\nC -> B\nE').stuck, ['B', 'C'])
})

test('source positions refer to physical lines, including repeated missing references', () => {
  const text = '\r\n  🛶 -> X, X， Y \r\n  \r\n Y → X\r\n\tZ → Z'
  const data = graph(text)
  assert.deepEqual(data.missing, ['X'])
  assert.deepEqual(data.missingLinks, [{ from: '🛶', to: 'X' }, { from: 'Y', to: 'X' }])
  assert.deepEqual([...data.source.values()].map(({ line, start, end }) =>
    [line, text.slice(start, end)]), [[2, '  🛶 -> X, X， Y '], [4, ' Y → X'], [5, '\tZ → Z']])
  assert.deepEqual(data.stuck, ['🛶', 'Y'])
  assert.deepEqual(data.unreachable, ['Z'])
})

test('edits preserve only the connected prefix and never jump across gaps', () => {
  const history = ['A', 'B', 'A', 'C']
  assert.deepEqual(validPrefix(graph('A -> C,B\nB -> A\nC'), history), history)
  assert.deepEqual(validPrefix(graph('A -> C,B\nB -> C\nC'), history), ['A', 'B'])
  assert.deepEqual(validPrefix(graph('A -> C,B\nC'), history), ['A'])
  assert.deepEqual(validPrefix(graph('B -> A\nA -> B'), history), ['B'])
  assert.deepEqual(validPrefix(graph('X'), []), ['X'])
  assert.deepEqual(history, ['A', 'B', 'A', 'C'])
})

test('replay requires the exact route prefix, including on revisiting a scene', () => {
  const route = ['A', 'C', 'D']
  assert.equal(replayIndex(route, ['A']), 0)
  assert.equal(replayIndex(route, ['A', 'C']), 1)
  assert.equal(replayIndex(route, route), 2)
  assert.equal(replayIndex(route, ['A', 'A', 'C']), -1)
  assert.equal(replayIndex(route, ['A', 'B', 'D']), -1)
  assert.equal(replayIndex(undefined, ['A']), -1)
})

test('validation reports the offending line and honors the scene limits', () => {
  assert.throws(() => graph('  \n '), { reason: 'empty' })
  for (const [line, reason] of [
    ['A', 'duplicate'], ['-> B', 'syntax'], ['B -> C → D', 'syntax'],
    ['B，C', 'syntax'], ['字'.repeat(43), 'longName'],
  ]) {
    assert.throws(() => graph('A\n\n' + line), { reason, ref: { line: 3, start: 3, end: 3 + line.length } })
  }
  assert.equal(graph('🛶'.repeat(42)).nodes.size, 1)
  const chain = Array.from({ length: 32 }, (_, i) => i === 31 ? '31' : i + ' -> ' + (i + 1)).join('\n')
  assert.equal(graph(chain).routes.get('31').length, 32)
  assert.throws(() => graph(chain + '\n32'), { reason: 'tooMany' })
})

test('all 512 directed graphs on three scenes match independent simple-path enumeration', () => {
  const names = ['__proto__', 'constructor', '<END>']
  for (let mask = 0; mask < 512; mask++) {
    const edges = names.map((_, i) => names.filter((_, j) => mask & (1 << (3 * i + j))))
    const data = graph(names.map((n, i) => [n, edges[i].join(',')].filter(Boolean).join(' -> ')).join('\n'))
    const paths = new Map()
    const seen = new Set()
    function walk(path) {
      const current = path.at(-1)
      seen.add(current)
      const next = edges[names.indexOf(current)]
      if (!next.length && (!paths.has(current) || paths.get(current).length > path.length))
        paths.set(current, path)
      for (const n of next) if (!path.includes(n)) walk([...path, n])
    }
    walk([names[0]])
    assert.deepEqual(data.routes, paths)
    assert.deepEqual(data.unreachable, names.filter((name) => !seen.has(name)))
    assert.equal(data.stuck.includes(names[0]), !paths.size)
  }
})
