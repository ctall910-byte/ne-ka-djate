// Prix d’achat moyen pondéré
export function apresAchat({ quantite, cout }, qte, prix) {
  const ancien = Math.max(quantite, 0) // un stock négatif ne compte pas dans la moyenne
  return { quantite: quantite + qte, cout: (ancien * cout + qte * prix) / (ancien + qte) }
}

export function apresAnnulationAchat({ quantite, cout }, qte, prix) {
  const reste = quantite - qte
  return { quantite: reste, cout: reste > 0 ? Math.max((quantite * cout - qte * prix) / reste, 0) : cout }
}

export function valeurStock(produits) {
  return Math.round(produits.reduce((s, p) => s + Math.max(p.quantite, 0) * p.cout, 0))
}
