// Optional, zero-package interaction checks. Run from the project root and
// pass the executable of a locally installed Chrome or Chromium.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const executable = process.argv[2]
if (!executable) throw Error('Pass a Chrome or Chromium executable as the only argument.')
mkdirSync('output', { recursive: true })
const temp = mkdtempSync(resolve('output/plotforks-'))
const browser = spawn(executable, [
  '--headless', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check',
  '--use-mock-keychain', '--password-store=basic',
  '--disable-extensions', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--disable-default-apps', '--host-resolver-rules=MAP * ~NOTFOUND',
  '--user-data-dir=' + temp + '/profile', '--disk-cache-dir=' + temp + '/cache', 'about:blank',
], {
  env: { HOME: temp, TMPDIR: temp },
  stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'],
})

// DevTools pipe uses NUL-delimited JSON on descriptors 3 and 4. No server,
// open ports, browser discovery, or connection to an existing profile.
const pending = new Map()
const errors = []
let id = 0
let sessionId
let buffer = ''
let loaded
function send(method, params = {}, session = sessionId) {
  return new Promise((resolve, reject) => {
    if (browser.exitCode !== null || browser.signalCode !== null) return reject(Error('Browser closed'))
    pending.set(++id, { resolve, reject })
    const command = JSON.stringify({ id, method, params, sessionId: session ?? undefined })
    browser.stdio[3].write(command + '\0')
  })
}
browser.stdio[4].setEncoding('utf8')
browser.stdio[4].on('data', (chunk) => {
  const packets = (buffer + chunk).split('\0')
  buffer = packets.pop()
  for (const packet of packets) {
    const { id, result, error, method, params } = JSON.parse(packet)
    if (id) {
      const request = pending.get(id)
      pending.delete(id)
      if (error) request.reject(Error(error.message))
      else request.resolve(result)
    }
    if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.text)
    if (method === 'Page.loadEventFired') loaded?.()
    if (method === 'Network.requestWillBeSent' && !params.request.url.startsWith('file:'))
      errors.push('Unexpected network request')
  }
})
const closed = new Promise((resolve) => browser.once('close', resolve))
const timeout = setTimeout(() => browser.kill(), 30000)
function abort(error) {
  for (const request of pending.values()) request.reject(error)
}
browser.on('error', abort)
browser.on('exit', () => abort(Error('Browser exited early')))

async function read(expression) {
  const { result, exceptionDetails } = await send('Runtime.evaluate', {
    expression, returnByValue: true, awaitPromise: true,
  })
  if (exceptionDetails) throw Error(exceptionDetails.exception.description)
  return result.value
}
async function check(expression, expected) {
  assert.deepEqual(await read(expression), expected, expression)
}
async function key(key) {
  const code = { Enter: 13, ' ': 32, Tab: 9, Escape: 27 }[key]
  const text = { Enter: '\r', ' ': ' ' }[key]
  for (const type of ['keyDown', 'keyUp']) {
    await send('Input.dispatchKeyEvent', {
      type, key, windowsVirtualKeyCode: code, text: type === 'keyDown' ? text : undefined,
    })
  }
}
const focus = (selector) => read(`document.querySelector('${selector}').focus()`)
const click = (selector) => read(`document.querySelector('${selector}').click()`)
const change = (selector, value, event = 'change') => read(`(() => {
  const control = document.querySelector('${selector}')
  control.value = ${JSON.stringify(value)}
  control.dispatchEvent(new Event('${event}', { bubbles: true }))
})()`)
const edit = (value) => change('#story', value, 'input')
const frame = () => read('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done())))')
async function resize(width, height) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  await frame()
  await check('window.pageErrors', [])
}
const current = 'document.querySelector("#map [aria-current]").dataset.scene'
const selection = `(() => {
  const story = document.querySelector('#story')
  return story.value.slice(story.selectionStart, story.selectionEnd)
})()`
const language = '[document.documentElement.lang, document.querySelector("#lang").value]'

async function checkIssueLabels(kinds) {
  const labels = await read(`Array.from(document.querySelectorAll('#issues button'), button => ({
    kind: button.dataset.kind,
    text: button.textContent,
    visible: button.innerText.trim().replace(/\\s+/g, ' '),
    fits: button.scrollWidth <= button.clientWidth,
  }))`)
  assert.deepEqual(labels.map(({ kind }) => kind), kinds)
  const { root } = await send('DOM.getDocument')
  const { nodeIds } = await send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '#issues button' })
  for (const [i, { text, visible, fits }] of labels.entries()) {
    const { nodes } = await send('Accessibility.getPartialAXTree', { nodeId: nodeIds[i], fetchRelatives: false })
    assert.equal(text, visible)
    assert.ok(nodes[0].name.value.includes(visible), visible)
    assert.ok(fits, visible)
  }
}

try {
  const { targetInfos } = await send('Target.getTargets')
  const { targetId } = targetInfos.find((target) => target.type === 'page')
  const session = await send('Target.attachToTarget', { targetId, flatten: true })
  sessionId = session.sessionId
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Network.enable')
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      Object.defineProperty(navigator, 'languages', {value:['fr','zh-Hant-CN'], configurable:true})
      window.pageErrors = []
      window.addEventListener('error', event => window.pageErrors.push(event.message))
    `,
  })
  const file = pathToFileURL(resolve('index.html')).href
  async function open() {
    const ready = new Promise((resolve) => { loaded = resolve })
    await send('Page.navigate', { url: file })
    await Promise.race([ready, closed])
    await frame()
    await check('document.readyState', 'complete')
    assert.deepEqual(errors, [])
  }

  await open()
  await check(language, ['zh-Hant', 'auto'])
  await change('#lang', 'es')
  await open()
  await check(language, ['es', 'es'])
  await change('#lang', 'auto')
  await check('localStorage.length', 0)
  await read(`Object.defineProperty(navigator, 'languages', { value:['ja-JP'] })
              window.dispatchEvent(new Event('languagechange'))`)
  await check(language, ['ja', 'auto'])

  // Changing orientation while replaying changes the map's height too.
  await resize(1440, 950)
  await read(`Object.defineProperty(navigator, 'languages', { value: ['zh-CN'] })
              window.dispatchEvent(new Event('languagechange'))`)
  await click('#demo')
  await click('#issues [data-kind=unreachable]')
  await check(selection, '隐秘海湾')
  await edit((await read('document.querySelector("#story").value')).replace('日出, 风暴', '日出, 风暴，隐秘海湾'))
  await change('#ending', '隐秘海湾')
  await focus('#next')
  await key('Enter')
  await key('Enter')
  for (const [width, height] of [[390, 844], [320, 670], [1440, 950]]) {
    await resize(width, height)
    await check('document.activeElement.id', 'next')
    await check(current, '甲板')
    await check('document.querySelectorAll("#map [data-traversed=true]").length', 2)
    await check(`document.querySelector('#map').width.baseVal.value ===
      document.querySelector('#viewport').clientWidth`, true)
    await check(`document.querySelector('#map [data-scene="甲板"]').getBoundingClientRect().top ===
      document.querySelector('#map [data-scene="船舱"]').getBoundingClientRect().top`, width < 400)
  }
  await key('Enter')
  await check(current, '隐秘海湾')
  await check('document.querySelectorAll("#map [data-traversed=true]").length', 3)
  await focus('#map [data-scene="上船"]')
  await resize(390, 844)
  await check('document.activeElement.dataset.scene', '上船')
  await check(current, '隐秘海湾')
  await click('#demo')
  await check('document.querySelector("#confirm").hidden', false)
  await click('#replace')

  for (const width of [320, 390, 1024, 1400]) {
    await resize(width, 850)
    for (const locale of ['en', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'es']) {
      await change('#lang', locale)
      await click('#demo')
      await check(language, [locale, locale])
      await check('document.querySelectorAll("#ending option").length', 3)
      await check('document.documentElement.scrollWidth', width)
      await check(`(() => {
        const view = document.querySelector('#viewport')
        return view.scrollWidth <= view.clientWidth && view.scrollHeight <= view.clientHeight
      })()`, true)
    }
  }

  await resize(1440, 944)
  await change('#lang', 'en')
  await click('#demo')
  await checkIssueLabels(['unreachable'])
  await check('document.querySelector("#issues button").textContent', 'Line 9 Secret cove')
  await change('#ending', 'Sunrise')
  await focus('#ending')
  await key('Tab')
  for (const name of ['Board', 'Cabin', 'Sunrise']) {
    await key('Enter')
    await check(current, name)
    await check('document.activeElement.id', 'next')
  }
  await check('document.querySelectorAll("#map [data-traversed=true]").length', 3)
  await key(' ')
  await check(current, 'Last ferry')
  await change('#ending', 'Storm')
  await click('#route [data-scene=Deck]')
  await click('#back')
  await check(current, 'Board')
  await click('#reset')
  await check(current, 'Last ferry')

  const draft = '\n A → B，C, Loop, Missing\n\n B -> A、D\nC → D\nD\nLoop → Loop \n\n Ghost -> Missing'
  await resize(320, 670)
  for (const locale of ['zh-Hans', 'zh-Hant', 'ja', 'ko', 'es', 'en']) {
    await change('#lang', locale)
    await edit(draft)
    await checkIssueLabels(['unreachable', 'missing', 'missing', 'stuck'])
    await edit('A\nA')
    await checkIssueLabels(['error'])
  }
  await edit(draft)
  await check('document.querySelector("#choices [data-scene=Missing]").disabled', true)
  for (const [kind, n] of [['missing', 2], ['missing', 9], ['unreachable', 9], ['stuck', 7]]) {
    await focus(`#issues [data-kind=${kind}][data-line="${n}"]`)
    await key('Enter')
    await check('document.activeElement.id', 'story')
    await check(selection, draft.split('\n')[n - 1])
  }
  await focus('#map [data-scene=Loop]')
  await key(' ')
  await check(selection, 'Loop → Loop ')
  await click('#choices [data-scene=Loop]')
  await click('#choices [data-scene=Loop]')
  await check('document.querySelector("#map [data-from=Loop][data-to=Loop]").dataset.traversed', 'true')
  await click('#demo')
  await key('Escape')
  await check('document.activeElement.id', 'demo')
  await change('#lang', 'ko')
  await check('document.querySelector("#story").value', draft)
  await check(current, 'Loop')
  await edit(draft.replace('Loop, ', ''))
  await check(current, 'A')
  await edit('A → A')
  await check('document.querySelector("#ending").disabled && document.querySelector("#next").disabled', true)
  await edit('A\nA')
  await check('document.querySelector("#save").disabled && !document.querySelector("#map [data-scene]")', true)
  await edit('A')
  await check('document.querySelector("#save").disabled', false)
  await check(current, 'A')

  const lines = Array.from({ length: 32 }, (_, i) => 'Scene ' + (i + 1))
  await edit(lines.join('\n'))
  await click('#issues [data-line="31"]')
  await check(selection, 'Scene 31')
  await check('document.querySelector("#story").scrollTop > 0', true)

  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: "Object.defineProperty(window, 'localStorage', { get() { throw Error('denied') } })",
  })
  await open()
  await change('#lang', 'en')
  await click('#demo')
  await click('#next')
  await change('#lang', 'ja')
  await check(language, ['ja', 'ja'])
  await check(current, 'Stay')
  await change('#lang', 'auto')
  await check(language, ['zh-Hant', 'auto'])
  assert.deepEqual(errors, [])
  console.log('PlotForks browser checks passed')
} finally {
  if (browser.exitCode === null && browser.signalCode === null && browser.pid)
    await send('Browser.close', {}, null).catch(() => browser.kill())
  await closed
  clearTimeout(timeout)
  rmSync(temp, { recursive: true, force: true, maxRetries: 5 })
}
