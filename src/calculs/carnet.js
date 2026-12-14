const jour = (date) => new Date(date).toLocaleDateString('sv-SE') // aaaa-mm-jj

export const age = (d) => Math.floor((Date.now() - d.date) / 86400000)
export const enRetard = (d, maintenant = Date.now()) => Boolean(d.echeance) && d.echeance < jour(maintenant)
export const totalDu = (dettes, role) =>
  dettes.filter((d) => d.role === role && !d.annulee).reduce((s, d) => s + d.reste, 0)

export function lienWhatsApp(contact, reste) {
  let numero = contact.telephone.replace(/\D/g, '').replace(/^00/, '')
  if (numero.length === 8) numero = `223${numero}` // indicatif du Mali
  const texte = `Bonjour ${contact.nom}, petit rappel : il reste ${reste} FCFA à régler. Merci.`
  return `https://wa.me/${numero}?text=${encodeURIComponent(texte)}`
}
