import { test } from 'node:test'
import assert from 'node:assert/strict'
import { codeMatches, makeAdminToken, verifyAdminToken, ADMIN_TTL_SECONDS } from '../src/lib/adminAuth.ts'

const SECRET = 'Geheim-1234'

test('code: alleen de juiste code werkt, en een te korte ingestelde code nooit', () => {
  assert.equal(codeMatches('Geheim-1234', SECRET), true)
  assert.equal(codeMatches('geheim-1234', SECRET), false)
  assert.equal(codeMatches('', SECRET), false)
  assert.equal(codeMatches('kort', 'kort'), false)
  assert.equal(codeMatches('', ''), false)
})

test('toegangsbewijs: geldig voor dezelfde gebruiker en binnen de tijd', () => {
  const now = Date.parse('2026-12-11T10:00:00Z')
  const token = makeAdminToken('user-a', SECRET, now)
  assert.equal(verifyAdminToken(token, 'user-a', SECRET, now + 1000), true)
  assert.equal(verifyAdminToken(token, 'user-b', SECRET, now + 1000), false)
  assert.equal(verifyAdminToken(token, 'user-a', 'Andere-code-99', now + 1000), false)
  assert.equal(verifyAdminToken(token, 'user-a', SECRET, now + (ADMIN_TTL_SECONDS + 1) * 1000), false)
  const [exp, sig] = token.split('.')
  assert.equal(verifyAdminToken(`${Number(exp) + 99999}.${sig}`, 'user-a', SECRET, now), false)
  assert.equal(verifyAdminToken(undefined, 'user-a', SECRET, now), false)
  assert.equal(verifyAdminToken('rommel', 'user-a', SECRET, now), false)
})
