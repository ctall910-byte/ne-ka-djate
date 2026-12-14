// Bénéfice = ventes − coût des marchandises vendues − charges
export function calculerBenefice({ ventes, coutMarchandises, charges }) {
  return ventes - coutMarchandises - charges
}

// Affichage : 1 200 000 FCFA
export function formaterFCFA(montant) {
  return `${new Intl.NumberFormat('fr-FR').format(montant)} FCFA`
}
