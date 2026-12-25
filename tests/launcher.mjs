import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('browser smoke checks isolate the password store, profile and environment', () => {
  // Read the launcher as text so this test never starts a browser.
  const source = readFileSync(new URL('./browser/smoke.mjs', import.meta.url), 'utf8')
  const args = source.split('spawn(executable, [')[1].split("'about:blank'")[0]
  for (const flag of ['--use-mock-keychain', '--password-store=basic', '--disable-sync'])
    assert.ok(args.includes(`'${flag}'`), flag)
  assert.ok(args.includes("'--user-data-dir=' + temp + '/profile'"))
  assert.match(source, /env:\s*\{\s*HOME: temp,\s*TMPDIR: temp\s*\}/)
})
