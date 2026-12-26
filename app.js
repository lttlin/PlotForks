'use strict'

const $ = (id) => document.getElementById(id)
const story = $('story')
const svg = $('map')
const language = $('lang')
const ending = $('ending')
let lang, data, problem, sample
let play = { path: [] }
let selectedEnding = ''
let outputVersion = 0
const t = (key, args) => translate(lang, key, args)

function localize() {
  lang = language.value === 'auto'
    ? detectLanguage(navigator.languages, navigator.language)
    : language.value
  document.documentElement.lang = lang
  document.querySelector('meta[name=description]').content = t('intro')
  for (const el of document.querySelectorAll('[data-i18n]'))
    el.textContent = t(el.dataset.i18n)
  for (const el of document.querySelectorAll('[data-aria]'))
    el.setAttribute('aria-label', t(el.dataset.aria))
}

function button(text, label, action) {
  const el = document.createElement('button')
  el.textContent = text
  el.setAttribute('aria-label', label)
  el.title = label
  el.onclick = action
  return el
}

function locate({ start, end }) {
  story.setSelectionRange(start, end)
  story.focus()
  if (story.scrollHeight > story.clientHeight) {
    // setSelectionRange doesn't reliably scroll a textarea. Measure the
    // wrapped prefix at the same inner width, without rewriting the draft.
    const ruler = document.createElement('div')
    const style = getComputedStyle(story)
    Object.assign(ruler.style, {
      position: 'absolute', visibility: 'hidden', top: '0',
      width: story.clientWidth + 'px', font: style.font, padding: style.padding,
      whiteSpace: 'pre-wrap', overflowWrap: 'break-word',
    })
    ruler.textContent = story.value.slice(0, start) + '\u200b'
    document.body.append(ruler)
    story.scrollTop = ruler.offsetHeight - story.clientHeight / 2 - parseFloat(style.lineHeight)
    ruler.remove()
  }
  story.scrollIntoView({ block: 'nearest' })
}

function issueLink(kind, ref, name) {
  const lineText = t('line', { n: ref.line })
  const link = button(name, lineText + ' ' + name, () => locate(ref))
  link.title = t('edit', { n: ref.line, name })
  link.dataset.kind = kind
  link.dataset.line = ref.line
  const line = document.createElement('span')
  line.textContent = lineText
  link.prepend(line, ' ')
  return link
}

function renderChecks() {
  const issues = $('issues')
  issues.replaceChildren()
  if (problem) {
    const message = t(problem.reason)
    issues.append(problem.ref ? issueLink('error', problem.ref, message) : message)
    return
  }
  for (const kind of ['unreachable', 'missing', 'stuck']) {
    const list = kind === 'missing' ? data.missingLinks : data[kind]
    if (!list.length) continue
    const section = document.createElement('section')
    const heading = document.createElement('h3')
    heading.textContent = t(kind) + ' · ' + list.length
    const hint = document.createElement('p')
    hint.textContent = t(kind + 'Hint')
    section.append(heading, hint)
    for (const item of list) {
      const from = kind === 'missing' ? item.from : item
      const name = kind === 'missing' ? from + ' → ' + item.to : item
      section.append(issueLink(kind, data.source.get(from), name))
    }
    issues.append(section)
  }
  if (!issues.childElementCount) {
    const success = document.createElement('p')
    success.className = 'success'
    success.textContent = '✓ ' + t('ok')
    issues.append(success)
  }
}

function renderEndings() {
  ending.replaceChildren()
  ending.disabled = !data?.routes.size
  if (ending.disabled) {
    ending.add(new Option(t('none'), ''))
    return
  }
  for (const name of data.routes.keys()) ending.add(new Option(name, name))
  if (data.routes.has(selectedEnding)) ending.value = selectedEnding
}

function renderRoute() {
  const route = data?.routes.get(ending.value)
  const position = replayIndex(route, play.path)
  const next = $('next')
  const step = route && position >= 0 && route[position + 1]
  $('steps').textContent = route ? ' · ' + t('steps', { n: route.length - 1 }) : ''
  next.disabled = !route || route.length === 1
  next.textContent = step || next.disabled ? t('next') + ' →' : '↺ ' + t('replay')
  next.setAttribute('aria-label', step ? t('stepTo', { name: step }) : next.textContent)
  $('route').replaceChildren()
  $('routeNote').textContent = !route
    ? (problem ? '' : t('noRoute'))
    : t(route.length === 1 ? 'atStart' : 'routeHint')
  if (!route) return
  route.forEach((name, i) => {
    const link = button(name, t('jumpTo', { name }), () => {
      play = moveTrail(play, route.slice(0, i + 1))
      renderPlay(true)
    })
    link.dataset.scene = name
    if (i === position) link.setAttribute('aria-current', 'step')
    if (i > 0) $('route').append(' → ')
    $('route').append(link)
  })
}

function clearTrailOutput() {
  outputVersion++
  $('trailStatus').textContent = ''
  $('manualTrail').hidden = true
  delete $('manualTrail').dataset.reason
  $('trailText').value = ''
}

function rewindTo(index, focusScene = true) {
  play = rewindTrail(play, index)
  renderPlay(focusScene)
}

function renderTrail() {
  clearTrailOutput()
  const trail = $('trail')
  const { path, previous, notice } = play
  const count = Math.max(0, path.length - 1)
  const restore = $('restoreTrail')
  restore.hidden = !playable(data, previous)
  restore.textContent = restore.hidden
    ? ''
    : '↶ ' + t('restoreTrail', { name: previous.at(-1) }) + ' · ' + t('steps', { n: previous.length - 1 })
  $('editNotice').textContent = notice ? t(notice, { n: count, name: path.at(-1) }) : ''
  $('copyTrail').disabled = !data
  $('saveTrail').disabled = !data
  $('trailHint').hidden = count < 1 || !restore.hidden
  $('trailCount').textContent = data ? ' · ' + t('steps', { n: count }) : ''
  trail.replaceChildren()
  path.forEach((name, i) => {
    const item = document.createElement('li')
    const stop = i === count
      ? document.createElement('span')
      : button('', i + ' ' + name + ' · ' + t('rewind'), () => rewindTo(i))
    stop.dataset.step = i
    stop.dataset.scene = name
    if (i === count) stop.setAttribute('aria-current', 'step')
    const number = document.createElement('span')
    number.className = 'stepNumber'
    number.textContent = i
    stop.append(number, ' ' + name)
    item.append(stop)
    trail.append(item)
  })
  trail.scrollTop = trail.scrollHeight
}

function renderPlay(focusScene = false) {
  const current = play.path.at(-1)
  if (!ending.disabled && !play.pending) selectedEnding = ending.value
  $('back').disabled = play.path.length < 2
  $('reset').disabled = !data
  $('choices').replaceChildren()
  if (data) {
    const choices = data.nodes.get(current)
    $('scene').textContent = current + (choices.length ? '' : ' · ' + t('end'))
    for (const name of choices) {
      const exists = data.nodes.has(name)
      const label = exists ? t('choice', { name }) : name + ' · ' + t('missing')
      const choice = button(name + ' →', label, () => {
        play = moveTrail(play, [...play.path, name])
        renderPlay(true)
      })
      choice.disabled = !exists
      choice.dataset.scene = name
      $('choices').append(choice)
    }
  } else {
    $('scene').textContent = t(problem.reason === 'empty' ? 'empty' : 'invalid')
  }
  renderTrail()
  renderRoute()
  drawMap(play.path)
  if (focusScene) $('scene').focus()
}

function render() {
  $('status').textContent = data
    ? t('scenes', { n: data.nodes.size }) + ' · ' +
      t('reachable', { n: data.routes.size, total: data.endingCount })
    : t(problem.reason)
  $('save').disabled = !data
  story.setAttribute('aria-invalid', String(!data))
  renderEndings()
  renderChecks()
  renderPlay()
}

function analyze() {
  $('confirm').hidden = true
  try {
    data = graph(story.value)
    problem = null
  } catch (error) {
    if (!error.reason) throw error
    data = null
    problem = error
  }
  play = editTrail(play, data)
  render()
}

function loadExample() {
  sample = t('demo')
  story.value = sample
  story.scrollTop = 0
  play = { path: [] }
  selectedEnding = ''
  analyze()
}

function changeLanguage() {
  // A language change can also happen while playing with the keyboard.
  const active = document.activeElement
  const fallback = $('manualTrail').dataset.reason
  const group = active.closest('#issues, #map, #route, #choices, #trail')
  const controls = 'button, [role="button"]'
  const index = group ? [...group.querySelectorAll(controls)].indexOf(active) : -1
  localize()
  render()
  if (fallback) {
    manualCopy(formatTrail(data, play.path, t), fallback, active === $('trailText'))
    if (active === $('closeTrail')) active.focus()
  }
  if (index >= 0) group.querySelectorAll(controls)[index]?.focus()
}

language.value = readLanguage()
language.onchange = () => {
  saveLanguage(language.value)
  changeLanguage()
}
window.addEventListener('languagechange', () => {
  if (language.value === 'auto') changeLanguage()
})
story.oninput = analyze
ending.onchange = () => {
  selectedEnding = ending.value
  renderRoute()
}
$('next').onclick = () => {
  const route = data.routes.get(ending.value)
  const index = replayIndex(route, play.path)
  const restart = index < 0 || index === route.length - 1
  play = moveTrail(play, restart ? [data.first] : route.slice(0, index + 2))
  renderPlay()
}
$('back').onclick = () => rewindTo(play.path.length - 2, play.path.length === 2)
$('reset').onclick = () => {
  play = moveTrail(play, [data.first])
  renderPlay(true)
}
$('restoreTrail').onclick = () => {
  if (!playable(data, play.previous)) return
  play = { path: play.previous }
  renderPlay(true)
  $('trailStatus').textContent = t('trailResumed', { n: play.path.length - 1, name: play.path.at(-1) })
}
$('trail').onkeydown = (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const current = event.target.closest('button[data-step]')
  if (!current) return
  const i = Number(current.dataset.step)
  const last = play.path.length - 2
  const keys = { Home: 0, End: last, ArrowLeft: i - 1, ArrowRight: i + 1 }
  if (!Object.hasOwn(keys, event.key)) return
  event.preventDefault()
  $('trail').children[keys[event.key]]?.querySelector('button')?.focus()
}

function downloadText(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
$('save').onclick = () => downloadText('plot-forks.txt', story.value)

function manualCopy(text, reason, focus = true) {
  $('trailStatus').textContent = t(reason)
  $('manualTrail').dataset.reason = reason
  $('manualTrail').hidden = false
  const field = $('trailText')
  field.value = text
  if (focus) field.focus()
  field.setSelectionRange(0, text.length)
}

$('copyTrail').onclick = async () => {
  clearTrailOutput()
  const version = outputVersion
  const active = document.activeElement
  const text = formatTrail(data, play.path, t)
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    if (version === outputVersion) $('trailStatus').textContent = t('trailCopied')
  } catch {
    if (version === outputVersion) manualCopy(text, 'copyFallback', document.activeElement === active)
  }
}
$('saveTrail').onclick = () => {
  clearTrailOutput()
  const text = formatTrail(data, play.path, t)
  if (!text) return
  try {
    downloadText('plot-forks-route.txt', text)
    $('trailStatus').textContent = t('trailDownloaded')
  } catch {
    manualCopy(text, 'downloadFallback')
  }
}
$('closeTrail').onclick = () => {
  const origin = $('manualTrail').dataset.reason === 'downloadFallback' ? 'saveTrail' : 'copyTrail'
  clearTrailOutput()
  $(origin).focus()
}
$('manualTrail').onkeydown = (event) => {
  if (event.key === 'Escape') $('closeTrail').click()
}

$('demo').onclick = () => {
  if (story.value.trim() && story.value !== sample) {
    $('confirm').hidden = false
    $('cancel').focus()
  } else loadExample()
}
$('cancel').onclick = () => {
  $('confirm').hidden = true
  $('demo').focus()
}
$('confirm').onkeydown = (event) => {
  if (event.key === 'Escape') $('cancel').click()
}
$('replace').onclick = () => {
  loadExample()
  $('demo').focus()
}

localize()
if (story.value) analyze()
else loadExample()

let resizeFrame = null
new ResizeObserver(() => {
  // Switching between rows and columns changes the observed height. Never
  // rebuild the SVG during observer delivery, and merge rapid resizes.
  if (resizeFrame !== null) return
  resizeFrame = requestAnimationFrame(() => {
    resizeFrame = null
    const width = $('viewport').clientWidth
    if (!data || !width || width === renderedMapWidth) return
    const index = [...svg.children].indexOf(document.activeElement)
    drawMap(play.path)
    if (index !== -1) svg.children[index]?.focus()
  })
}).observe($('viewport'))
