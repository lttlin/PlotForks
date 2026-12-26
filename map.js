'use strict'

// Lay out one lane per distance from the start. On a phone the lanes are
// rows instead of columns, so the scene names stay legible.
function layout({ depth, unreachable }, available) {
  const vertical = available < 550
  const lanes = Array.from({ length: Math.max(...depth.values()) + 1 }, () => [])
  for (const [name, d] of depth) lanes[d].push(name)
  const largest = Math.max(...lanes.map((lane) => lane.length))
  const width = Math.max(available, vertical ? largest * 88 : lanes.length * 134)
  const perRow = Math.max(1, Math.floor(width / (vertical ? 88 : 134)))
  const columns = Math.max(vertical ? largest : lanes.length, Math.min(perRow, unreachable.length))
  const height = (vertical ? lanes.length : largest) * (vertical ? 72 : 85) + 12
  const points = new Map()
  lanes.forEach((lane, i) => lane.forEach((name, j) => {
    const x = vertical ? (j + 0.5) / lane.length : (i + 0.5) / lanes.length
    const y = vertical ? (i + 0.5) / lanes.length : (j + 0.5) / lane.length
    points.set(name, [width * x, height * y])
  }))
  for (let i = 0; i < unreachable.length; i += perRow) {
    const row = unreachable.slice(i, i + perRow)
    row.forEach((name, j) => {
      points.set(name, [width * (j + 0.5) / row.length, height + 34 + 68 * i / perRow])
    })
  }
  return {
    width, height: height + Math.ceil(unreachable.length / perRow) * 68,
    points, vertical, half: Math.min(66, width / columns / 2 - (vertical ? 5 : 10)),
  }
}

function connector([x, y], [X, Y], { half, vertical, width }) {
  if (x === X && y === Y)
    return `M${x - 20} ${y - 18} c-10 -26 50 -26 40 -2`
  if (vertical && Y > y) {
    const mid = (y + Y) / 2
    return `M${x} ${y + 19} C${x} ${mid} ${X} ${mid} ${X} ${Y - 20}`
  }
  if (!vertical && X > x) {
    const mid = (x + X) / 2
    return `M${x + half} ${y} C${mid} ${y} ${mid} ${Y} ${X - half - 1} ${Y}`
  }
  if (X === x || (vertical && y !== Y)) {
    const sign = Math.max(x, X) + half + 17 > width ? -1 : 1
    const side = sign === 1 ? Math.max(x, X) + half + 17 : Math.min(x, X) - half - 17
    return `M${x + sign * half} ${y} C${side} ${y} ${side} ${Y} ${X + sign * (half + 1)} ${Y}`
  }
  return `M${x} ${y - 19} C${x} ${y - 45} ${X} ${Y - 45} ${X} ${Y - 20}`
}

let renderedMapWidth = 0
function drawMap(historyStack) {
  const view = $('viewport')
  svg.replaceChildren()
  view.hidden = !data
  view.previousElementSibling.hidden = !data
  if (!data) return
  renderedMapWidth = view.clientWidth
  const box = layout(data, renderedMapWidth)
  const current = historyStack.at(-1)
  const visited = new Set(historyStack)
  const traversed = new Map()
  for (let i = 1; i < historyStack.length; i++) {
    const from = historyStack[i - 1]
    if (!traversed.has(from)) traversed.set(from, new Set())
    traversed.get(from).add(historyStack[i])
  }

  function add(tag, attrs, parent = svg) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value)
    parent.append(el)
    return el
  }
  svg.setAttribute('width', box.width)
  svg.setAttribute('height', box.height)
  svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`)
  const defs = add('defs', {})
  for (const id of ['arrow', 'walked']) {
    const marker = add('marker', {
      id, orient: 'auto', refX: 7, refY: 4, markerWidth: 8, markerHeight: 8,
      markerUnits: 'userSpaceOnUse',
    }, defs)
    add('path', { d: 'M0 0 L8 4 L0 8 Z', fill: id === 'arrow' ? '#aa987d' : '#b93f31' }, marker)
  }
  const edges = add('g', { fill: 'none', 'aria-hidden': 'true' })
  const walked = add('g', { fill: 'none', 'aria-hidden': 'true' })
  for (const [from, choices] of data.nodes) {
    for (const to of choices) {
      if (!box.points.has(to)) continue
      const active = traversed.get(from)?.has(to) || false
      add('path', {
        d: connector(box.points.get(from), box.points.get(to), box),
        'data-from': from, 'data-to': to, 'data-traversed': active,
        'marker-end': active ? 'url(#walked)' : 'url(#arrow)',
      }, active ? walked : edges)
    }
  }
  for (const [name, [x, y]] of box.points) {
    const ref = data.source.get(name)
    const info = [t('edit', { n: ref.line, name })]
    if (!data.depth.has(name)) info.push(t('unreachable'))
    if (!data.nodes.get(name).length) info.push(t('ending'))
    if (current === name) info.push(t('current'))
    else if (visited.has(name)) info.push(t('played'))
    const group = add('g', {
      transform: `translate(${x} ${y})`, tabindex: 0, role: 'button',
      'aria-label': info.join(' · '), 'data-scene': name, 'data-line': ref.line,
      'data-visited': visited.has(name), 'data-ending': !data.nodes.get(name).length,
      'data-unreachable': !data.depth.has(name),
    })
    if (current === name) group.setAttribute('aria-current', 'location')
    add('title', {}, group).textContent = info.join(' · ')
    add('rect', { x: -box.half, y: -19, width: box.half * 2, height: 38, rx: 19 }, group)
    const label = add('text', { y: 5, 'text-anchor': 'middle' }, group)
    label.textContent = name
    const limit = box.half * 2 - 16
    const length = label.getComputedTextLength()
    if (length > limit) {
      const chars = [...name].slice(0, Math.ceil([...name].length * limit / length))
      do {
        chars.pop()
        label.textContent = chars.join('') + '…'
      } while (chars.length && label.getComputedTextLength() > limit)
    }
    group.onclick = () => locate(ref)
    group.onkeydown = (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        locate(ref)
      }
    }
  }

  // Pan only the scrollable map. Never move the page or disturb the editor.
  const [x, y] = box.points.get(current)
  if (x - box.half < view.scrollLeft || x + box.half > view.scrollLeft + view.clientWidth)
    view.scrollLeft = x - view.clientWidth / 2
  if (y - 20 < view.scrollTop || y + 20 > view.scrollTop + view.clientHeight)
    view.scrollTop = y - view.clientHeight / 2
}
