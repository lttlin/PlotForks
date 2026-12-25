'use strict'

function graph(text) {
  const nodes = new Map()
  const source = new Map()
  let offset = 0
  for (const [index, raw] of text.split('\n').entries()) {
    const line = raw.replace(/\r$/, '')
    const ref = { line: index + 1, start: offset, end: offset + line.length }
    offset += raw.length + 1
    if (!line.trim()) continue

    const fields = line.split(/->|→|－＞/)
    const name = fields[0].trim()
    const comma = /[,，、]/
    function fail(reason) {
      throw Object.assign(new Error(name), { reason, ref })
    }
    if (!name || comma.test(name) || fields.length > 2) fail('syntax')
    if ([...name].length > 42) fail('longName')
    if (nodes.has(name)) fail('duplicate')
    if (nodes.size >= 32) fail('tooMany')

    const choices = (fields[1] || '').split(comma).map((v) => v.trim()).filter(Boolean)
    nodes.set(name, [...new Set(choices)])
    source.set(name, ref)
  }
  if (!nodes.size) throw Object.assign(new Error(), { reason: 'empty' })

  // Map iteration visits newly appended scenes in FIFO order. First discovery
  // wins, so equal-length routes follow the author's order of choices.
  const first = nodes.keys().next().value
  const paths = new Map([[first, [first]]])
  const depth = new Map([[first, 0]])
  for (const [scene, path] of paths) {
    for (const next of nodes.get(scene)) {
      if (!nodes.has(next) || paths.has(next)) continue
      paths.set(next, [...path, next])
      depth.set(next, path.length)
    }
  }

  const incoming = new Map()
  const missingLinks = []
  const unreachable = []
  const finish = new Set()
  const routes = new Map()
  for (const [scene, choices] of nodes) {
    if (!paths.has(scene)) unreachable.push(scene)
    if (!choices.length) {
      finish.add(scene)
      if (paths.has(scene)) routes.set(scene, paths.get(scene))
    }
    for (const next of choices) {
      if (!nodes.has(next)) missingLinks.push({ from: scene, to: next })
      else {
        if (!incoming.has(next)) incoming.set(next, [])
        incoming.get(next).push(scene)
      }
    }
  }
  const endingCount = finish.size
  // Walk backwards from all endings, including ones outside the start component.
  for (const scene of finish) {
    for (const prev of incoming.get(scene) || []) finish.add(prev)
  }
  return {
    nodes, first, depth, source, routes, endingCount, missingLinks, unreachable,
    missing: [...new Set(missingLinks.map(({ to }) => to))],
    stuck: [...depth.keys()].filter((scene) => !finish.has(scene)),
  }
}

function validPrefix({ first, nodes }, history) {
  if (history[0] !== first) return [first]
  let i = 1
  while (
    i < history.length &&
    nodes.has(history[i]) &&
    nodes.get(history[i - 1]).includes(history[i])
  ) i++
  return history.slice(0, i)
}

function replayIndex(route, history) {
  if (!route || !history.length || history.length > route.length) return -1
  return history.every((scene, i) => route[i] === scene) ? history.length - 1 : -1
}

if (typeof module !== 'undefined') module.exports = { graph, validPrefix, replayIndex }
