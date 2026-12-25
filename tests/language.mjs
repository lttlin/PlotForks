import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import core from '../core.js'
import i18n from '../i18n.js'

const { detectLanguage, messages, translate, readLanguage, saveLanguage, languageKey } = i18n
const languages = ['en', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'es']

test('browser locale order, script precedence, region variants, and fallback', () => {
  for (const [tags, fallback, expected] of [
    [['fr', 'es-419', 'ko-KR'], 'ja-JP', 'es'],
    [['zh-tW', 'en'], 'zh-CN', 'zh-Hant'],
    [['ZH_hk'], 'en', 'zh-Hant'],
    [['zh-MO'], 'ja', 'zh-Hant'],
    [['zh-Hans-HK'], 'zh-Hant', 'zh-Hans'],
    [['zh-Hant-CN'], 'en-GB', 'zh-Hant'],
    [['zh-SG'], undefined, 'zh-Hans'],
    [['zh'], 'en', 'zh-Hans'],
    [['ko-KR'], 'ja', 'ko'],
    [[], 'ja-JP', 'ja'],
    [undefined, 'es-MX', 'es'],
    [['en-AU', 'zh'], 'es', 'en'],
    [['xx', 'eng', 'jp'], 'de-DE', 'en'],
    [[], undefined, 'en'],
  ]) assert.equal(detectLanguage(tags, fallback), expected)
})

test('only the namespaced manual preference is stored, auto clears it, storage is optional', (ctx) => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  ctx.after(() => {
    if (old) Object.defineProperty(globalThis, 'localStorage', old)
    else delete globalThis.localStorage
  })
  const values = new Map([['language', 'es'], [languageKey, 'constructor']])
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => values.get(k),
      setItem: (k, v) => values.set(k, v),
      removeItem: (k) => values.delete(k),
    },
  })
  assert.equal(readLanguage(), 'auto')
  saveLanguage('ja')
  assert.equal(readLanguage(), 'ja')
  assert.equal(values.get('plotforks.language.v1'), 'ja')
  saveLanguage('auto')
  assert.deepEqual([...values], [['language', 'es']])
  Object.defineProperty(globalThis, 'localStorage', { get() { throw Error('denied') } })
  saveLanguage('zh-Hant')
  assert.equal(readLanguage(), 'auto')
  saveLanguage('auto')
})

test('six complete catalogs, native selector and localized examples with identical topology', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const selector = html.match(/<select id="lang"[^>]*>([\s\S]*?)<\/select>/)[1]
  assert.deepEqual([...selector.matchAll(/value="([^"]+)"/g)].map((match) => match[1]), ['auto', ...languages])
  const keys = Object.keys(messages.en).sort()
  for (const [, key] of html.matchAll(/data-(?:i18n|aria)="([^"]+)"/g)) assert.ok(keys.includes(key), key)
  for (const lang of languages) {
    assert.deepEqual(Object.keys(messages[lang]).sort(), keys)
    for (const key of keys) {
      const text = translate(lang, key, { n: 2, total: 4, name: '🌊' })
      assert.ok(text.length && !text.includes('undefined'), lang + ' ' + key)
    }
    const example = core.graph(messages[lang].demo)
    assert.equal(example.nodes.size, 9)
    assert.equal(example.endingCount, 4)
    assert.deepEqual([...example.routes.values()].map((p) => p.length), [3, 4, 4])
    assert.equal(example.source.get(example.unreachable[0]).line, 9)
    assert.deepEqual(example.stuck, [])
    assert.deepEqual(example.missing, [])
  }
})

test('singular and plural units, literal interpolation of story text', () => {
  assert.equal(translate('en', 'scenes', { n: 1 }), '1 scene')
  assert.equal(translate('en', 'steps', { n: 0 }), '0 choices')
  assert.equal(translate('es', 'steps', { n: 1 }), '1 decisión')
  assert.equal(translate('es', 'steps', { n: 3 }), '3 decisiones')
  assert.equal(translate('en', 'choice', { name: '$& {n} <a>' }), 'Go to $& {n} <a>')
})
