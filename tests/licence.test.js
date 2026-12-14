import { test } from 'node:test'
import assert from 'node:assert/strict'
import { codeValide, joursRestants } from '../src/calculs/licence.js'

test('Licence : le code ne vaut que pour son numéro', async () => {
  const algo = { name: 'ECDSA', namedCurve: 'P-256' }
  const cles = await crypto.subtle.generateKey(algo, true, ['sign', 'verify'])
  const s = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, cles.privateKey, new TextEncoder().encode('76123456'))
  const code = Buffer.from(s).toString('base64')
  const publique = await crypto.subtle.exportKey('jwk', cles.publicKey)
  assert.equal(await codeValide('76 12 34 56', code, publique), true)
  assert.equal(await codeValide('70000000', code, publique), false)
  assert.equal(joursRestants(0, 31 * 86400000), 0)
})
