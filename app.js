'use strict'
const $ = (id) => document.getElementById(id)
const val = (id) => Number($(id).value)
let cn = navigator.language.toLowerCase().startsWith('zh')
const tr = (en, zh) => (cn ? zh : en)
function update() {
  document.documentElement.lang = tr('en', 'zh')
  $('lang').textContent = tr('中文', 'EN')
  document
    .querySelectorAll('input[type=range]')
    .forEach((el) => ($(el.id + 'Value').textContent = el.value))
  render()
}
function init() {
  $('lang').onclick = () => {
    cn = !cn
    update()
  }
  document.querySelector('main').addEventListener('input', (event) => {
    if (event.target.type !== 'file') update()
  })
  update()
}
function download(name, data, type) {
  const url = URL.createObjectURL(
    data instanceof Blob ? data : new Blob([data], { type }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

const svg = $('map'),
  story = $('story')
let historyStack = []
function render() {
  svg.replaceChildren()
  $('choices').replaceChildren()
  $('scene').textContent = ''
  $('back').disabled = !historyStack.length
  let data
  try {
    data = graph(story.value)
  } catch {
    $('issues').textContent = tr(
      'Use 1–32 unique scenes, up to 42 characters each. Check names and arrows.',
      '请输入 1 至 32 个不同场景，每个名字最多 42 字符。请检查名称和箭头。',
    )
    $('status').textContent = ''
    $('save').disabled = true
    return
  }
  $('save').disabled = false
  const { nodes, first, depth, missing, unreachable, stuck } = data
  const current = historyStack.at(-1) || first
  const line = (s, a) => (a.length ? s + ' ' + a.join(' · ') + '\n' : '')
  $('issues').textContent =
    line(tr('Unreachable', '不可达'), unreachable) +
    line(tr('Missing', '未定义'), missing) +
    line(tr('No way to end', '走不到结局'), stuck)
  const max = Math.max(...depth.values()),
    cols = Array.from({ length: max + 1 }, () => [])
  for (const [k, d] of depth) cols[d].push(k)
  const height = Math.max(
      280,
      Math.max(...cols.map((c) => c.length)) * 86 +
        (unreachable.length ? 80 : 0),
    ),
    W = Math.max(680, cols.length * 155, unreachable.length * 155)
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + height)
  const xy = new Map()
  cols.forEach((c, i) =>
    c.forEach((k, j) =>
      xy.set(k, [
        ((i + 0.5) * W) / cols.length,
        ((j + 0.5) * (height - (unreachable.length ? 80 : 0))) / c.length,
      ]),
    ),
  )
  unreachable.forEach((k, i) =>
    xy.set(k, [((i + 0.5) * W) / unreachable.length, height - 36]),
  )
  function add(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const k in attrs) el.setAttribute(k, attrs[k])
    svg.append(el)
    return el
  }
  for (const [k, vs] of nodes)
    for (const v of vs)
      if (xy.has(v)) {
        const [x, y] = xy.get(k),
          [X, Y] = xy.get(v)
        const path =
          X > x
            ? 'M' +
              x +
              ' ' +
              y +
              ' C' +
              (x + X) / 2 +
              ' ' +
              y +
              ' ' +
              (x + X) / 2 +
              ' ' +
              Y +
              ' ' +
              X +
              ' ' +
              Y
            : 'M' + x + ' ' + y + 'q75 -80 ' + (X - x) + ' ' + (Y - y)
        add('path', {
          d: path,
          stroke: k === current ? '#ad3d30' : '#aa987d',
          'stroke-width': 2,
          fill: 'none',
        })
      }
  for (const [k, [x, y]] of xy) {
    add('rect', {
      x: x - 67,
      y: y - 21,
      width: 134,
      height: 42,
      rx: 21,
      fill:
        k === current
          ? '#b93f31'
          : !depth.has(k)
            ? '#ffe1bd'
            : nodes.get(k).length
              ? '#fcf5e6'
              : '#cce0d7',
      stroke: '#6c4939',
    })
    add('text', {
      x,
      y: y + 5,
      'text-anchor': 'middle',
      fill: k === current ? 'white' : '#442a23',
      'font-size': 15,
    }).textContent = k.length > 15 ? k.slice(0, 13) + '…' : k
  }
  $('scene').textContent =
    current + (nodes.get(current).length ? '' : tr(' · The end', ' · 完'))
  for (const k of nodes.get(current)) {
    const b = document.createElement('button')
    b.textContent = k + ' →'
    b.disabled = !nodes.has(k)
    b.onclick = () => {
      historyStack.push(k)
      render()
    }
    $('choices').append(b)
  }
  $('status').textContent =
    nodes.size +
    tr(' scenes', ' 幕') +
    '   /   ' +
    [...nodes.values()].filter((x) => !x.length).length +
    tr(' endings', ' 个结局')
}
story.oninput = () => (historyStack = [])
$('reset').onclick = () => {
  historyStack = []
  render()
}
$('back').onclick = () => {
  historyStack.pop()
  render()
}
$('save').onclick = () => download('plot-forks.txt', story.value, 'text/plain')
$('demo').onclick = () => {
  story.value = tr(
    'Last ferry -> Board, Stay\nBoard -> Cabin, Deck\nStay -> Walk home\nCabin -> Sunrise\nDeck -> Sunrise, Storm\nWalk home\nSunrise\nStorm\nSecret cove',
    '末班渡船 -> 上船, 留下\n上船 -> 船舱, 甲板\n留下 -> 步行回家\n船舱 -> 日出\n甲板 -> 日出, 风暴\n步行回家\n日出\n风暴\n隐秘海湾',
  )
  historyStack = []
  update()
}
$('demo').onclick()

init()
