import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sanitizeNote } from '../src/lib/sanitizeNote.ts'

test('gewone opmaak blijft staan', () => {
  const html = '<h1>Titel</h1><p>Tekst met <b>vet</b> en <i>schuin</i></p><ul><li>punt</li></ul><table><thead><tr><th>A</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>'
  assert.equal(sanitizeNote(html), html)
})

test('scripts en verborgen code verdwijnen', () => {
  const evil = [
    '<script>alert(1)</script>',
    '<img src=x onerror="alert(1)">',
    '<p onclick="alert(1)">klik</p>',
    '<a href="javascript:alert(1)">link</a>',
    '<iframe src="https://evil.example"></iframe>',
    '<svg onload="alert(1)"></svg>',
    '<style>body{display:none}</style>',
    '<a href="//evil.example">x</a>',
  ]
  for (const e of evil) {
    const out = sanitizeNote(e)
    assert.doesNotMatch(out, /script|onerror|onclick|onload|javascript:|iframe|<svg|<style|<img|evil/i, `${e} -> ${out}`)
  }
  assert.equal(sanitizeNote('<p onclick="x()">klik</p>'), '<p>klik</p>')
})

test('veilige links openen in een nieuw tabblad', () => {
  assert.equal(sanitizeNote('<a href="https://knowl.nl">site</a>'), '<a href="https://knowl.nl" target="_blank" rel="noopener noreferrer nofollow">site</a>')
  assert.equal(sanitizeNote(null), '')
})
