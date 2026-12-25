'use strict'

const $ = (id) => document.getElementById(id)
const story = $('story')
const svg = $('map')
const language = $('lang')
const ending = $('ending')
let lang, data, problem, sample
let historyStack = []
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
  const selected = ending.value
  ending.replaceChildren()
  ending.disabled = !data?.routes.size
  if (ending.disabled) {
    ending.add(new Option(t('none'), ''))
    return
  }
  for (const name of data.routes.keys()) ending.add(new Option(name, name))
  if (data.routes.has(selected)) ending.value = selected
}

function renderRoute() {
  const route = data?.routes.get(ending.value)
  const position = replayIndex(route, historyStack)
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
      historyStack = route.slice(0, i + 1)
      renderPlay(true)
    })
    link.dataset.scene = name
    if (i === position) link.setAttribute('aria-current', 'step')
    if (i > 0) $('route').append(' → ')
    $('route').append(link)
  })
}

function renderPlay(focusScene = false) {
  const current = historyStack.at(-1)
  $('back').disabled = historyStack.length < 2
  $('reset').disabled = !data
  $('choices').replaceChildren()
  $('trail').textContent = historyStack.length > 1 ? historyStack.join(' → ') : ''
  $('trail').scrollLeft = $('trail').scrollWidth
  if (data) {
    const choices = data.nodes.get(current)
    $('scene').textContent = current + (choices.length ? '' : ' · ' + t('end'))
    for (const name of choices) {
      const exists = data.nodes.has(name)
      const label = exists ? t('choice', { name }) : name + ' · ' + t('missing')
      const choice = button(name + ' →', label, () => {
        historyStack.push(name)
        renderPlay(true)
      })
      choice.disabled = !exists
      choice.dataset.scene = name
      $('choices').append(choice)
    }
  } else {
    $('scene').textContent = t(problem.reason === 'empty' ? 'empty' : 'invalid')
  }
  renderRoute()
  drawMap()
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
    historyStack = validPrefix(data, historyStack)
  } catch (error) {
    if (!error.reason) throw error
    data = null
    problem = error
    historyStack = []
  }
  render()
}

function loadExample() {
  sample = t('demo')
  story.value = sample
  story.scrollTop = 0
  historyStack = []
  ending.value = ''
  analyze()
}

function changeLanguage() {
  // A language change can also happen while playing with the keyboard.
  const active = document.activeElement
  const group = active.closest('#issues, #map, #route, #choices')
  const controls = 'button, [role="button"]'
  const index = group ? [...group.querySelectorAll(controls)].indexOf(active) : -1
  localize()
  render()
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
ending.onchange = renderRoute
$('next').onclick = () => {
  const route = data.routes.get(ending.value)
  const index = replayIndex(route, historyStack)
  if (index < 0 || index === route.length - 1) historyStack = [data.first]
  else historyStack.push(route[index + 1])
  renderPlay()
}
$('back').onclick = () => {
  historyStack.pop()
  renderPlay(historyStack.length === 1)
}
$('reset').onclick = () => {
  historyStack = [data.first]
  renderPlay(true)
}
$('save').onclick = () => {
  const url = URL.createObjectURL(new Blob([story.value], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'plot-forks.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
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
    drawMap()
    if (index !== -1) svg.children[index]?.focus()
  })
}).observe($('viewport'))
