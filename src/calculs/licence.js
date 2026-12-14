export const DUREE_ESSAI = 30
export const nettoyer = (numero) => numero.replace(/\D/g, '')
export const joursRestants = (debut, maintenant = Date.now()) =>
  Math.max(DUREE_ESSAI - Math.floor((maintenant - debut) / 86400000), 0)

// Vérifie hors ligne que le code a été signé pour ce numéro
export async function codeValide(numero, code, clePublique) {
  try {
    const cle = await crypto.subtle.importKey('jwk', clePublique, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
    const signature = Uint8Array.from(atob(code.replace(/\s/g, '')), (c) => c.charCodeAt(0))
    return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, cle, signature, new TextEncoder().encode(nettoyer(numero)))
  } catch {
    return false
  }
}
