'use strict'
function graph(s) {
  const nodes = new Map()
  for (const line of s.split('\n').filter((x) => x.trim())) {
    const fields = line.split(/\s*(?:->|→)\s*/),
      name = fields[0].trim()
    if (
      !name ||
      name.length > 42 ||
      nodes.has(name) ||
      fields.length > 2 ||
      nodes.size >= 32 ||
      /[,，]/.test(name)
    )
      throw Error(name)
    nodes.set(name, [
      ...new Set(
        (fields[1] || '')
          .split(/[,，]/)
          .map((i) => i.trim())
          .filter(Boolean),
      ),
    ])
  }
  if (!nodes.size) throw Error()
  const first = nodes.keys().next().value,
    seen = new Set([first]),
    missing = new Set(),
    depth = new Map([[first, 0]])
  for (const k of seen)
    for (const v of nodes.get(k))
      if (nodes.has(v) && !seen.has(v)) {
        seen.add(v)
        depth.set(v, depth.get(k) + 1)
      }
  for (const targets of nodes.values())
    for (const v of targets) if (!nodes.has(v)) missing.add(v)
  const unreachable = [...nodes.keys()].filter((k) => !seen.has(k))
  const finish = new Set([...nodes.keys()].filter((k) => !nodes.get(k).length))
  for (let i = 0; i < nodes.size; i++)
    for (const [k, vs] of nodes)
      if (vs.some((v) => finish.has(v))) finish.add(k)
  return {
    nodes,
    first,
    depth,
    missing: [...missing],
    unreachable,
    stuck: [...seen].filter((k) => !finish.has(k)),
  }
}
if (typeof module !== 'undefined') module.exports = { graph }
