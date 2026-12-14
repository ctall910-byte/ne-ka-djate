// Une vente a plusieurs lignes ; les anciennes opérations n’en ont qu’une
export const lignesDe = (op) => op.lignes ?? (op.ligne ? [op.ligne] : [])
export const coutDe = (op) => lignesDe(op).reduce((s, l) => s + l.quantite * l.cout, 0)
export const estVente = (op) => op.type === 'vente' || op.type === 'vente_credit'
