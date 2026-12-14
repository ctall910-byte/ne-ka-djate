// Code d’un client : node outils/creer-code.mjs 76123456
import { readFileSync } from 'node:fs'
import { nettoyer } from '../src/calculs/licence.js'

const numero = nettoyer(process.argv.slice(2).join(''))
if (!numero) {
  console.log('Indiquez le numéro du client.')
} else {
  const cle = await crypto.subtle.importKey('jwk', JSON.parse(readFileSync('outils/cle-privee.json')), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, cle, new TextEncoder().encode(numero))
  console.log(`Code pour ${numero} :\n${Buffer.from(signature).toString('base64')}`)
}
