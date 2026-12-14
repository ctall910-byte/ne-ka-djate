import { soldes } from './caisse.js'
import { valeurStock } from './stock.js'
import { totalDu } from './carnet.js'

export function bilan({ operations, produits, dettes, materiel = 0, emprunt = 0 }) {
  const s = soldes(operations)
  const somme = (type) => operations.filter((o) => !o.annulee && o.type === type).reduce((t, o) => t + o.montant, 0)
  const avoirs = {
    caisse: s.especes + s.mobile,
    stock: valeurStock(produits),
    creances: totalDu(dettes, 'client'),
    materiel,
  }
  const doit = {
    fournisseurs: totalDu(dettes, 'fournisseur'),
    emprunt: emprunt + somme('pret_recu') - somme('pret_rembourse'),
  }
  const total = (o) => Object.values(o).reduce((a, b) => a + b, 0)
  return { ...avoirs, ...doit, richesse: total(avoirs) - total(doit) }
}
