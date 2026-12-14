// Effet de chaque type d’opération sur la caisse (+1 entrée, -1 sortie)
export const TYPES = {
  depart: { nom: 'Argent de départ', signe: 1 },
  vente: { nom: 'Vente au comptant', signe: 1 },
  achat: { nom: 'Achat de marchandises', signe: -1 },
  charge: { nom: 'Dépense (loyer, transport…)', signe: -1 },
  prelevement: { nom: 'Prélèvement ou salaire', signe: -1 },
  maison: { nom: 'Produit pris pour la maison', signe: 0 },
  vente_credit: { nom: 'Vente à crédit', signe: 0 },
  achat_credit: { nom: 'Achat à crédit', signe: 0 },
  paiement_client: { nom: 'Paiement d’un client', signe: 1 },
  paiement_fournisseur: { nom: 'Paiement à un fournisseur', signe: -1 },
  pret_recu: { nom: 'Prêt reçu', signe: 1 },
  pret_rembourse: { nom: 'Remboursement du prêt (hors intérêts)', signe: -1 },
  interets: { nom: 'Intérêts du prêt', signe: -1 },
  transfert: { nom: 'Transfert vers l’autre caisse', signe: -1 },
}
export const MOYENS = { especes: 'Espèces', mobile: 'Mobile money' }

export function soldes(operations) {
  const total = { especes: 0, mobile: 0 }
  for (const op of operations) {
    if (op.annulee || !TYPES[op.type].signe) continue
    total[op.moyen] += TYPES[op.type].signe * op.montant
    // Un transfert sort d’une caisse et entre dans l’autre
    if (op.type === 'transfert') {
      total[op.moyen === 'especes' ? 'mobile' : 'especes'] += op.montant
    }
  }
  return total
}
