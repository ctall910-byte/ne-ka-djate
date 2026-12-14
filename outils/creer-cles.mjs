// À lancer UNE seule fois : node outils/creer-cles.mjs
import { existsSync, writeFileSync } from 'node:fs'

if (existsSync('outils/cle-privee.json')) {
  console.log('Les clés existent déjà : rien n’a été changé.')
} else {
  const { privateKey, publicKey } = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
  writeFileSync('outils/cle-privee.json', JSON.stringify(await crypto.subtle.exportKey('jwk', privateKey)))
  writeFileSync('src/cle-publique.json', JSON.stringify(await crypto.subtle.exportKey('jwk', publicKey)))
  console.log('Clés créées. Copiez outils/cle-privee.json en lieu sûr et ne la partagez jamais.')
}
