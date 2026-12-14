import { useState } from 'react'
import Icone from './Icone.jsx'
import { db, annuler } from '../db/db.js'
import { TYPES, MOYENS } from '../calculs/caisse.js'
import { lignesDe, coutDe, estVente } from '../calculs/lignes.js'
import { formaterFCFA } from '../calculs/resultat.js'

export default function Operations({ titre, operations, avecMarge }) {
  const [erreur, setErreur] = useState('')

  // Reçu envoyé par WhatsApp : l’utilisateur choisit le destinataire
  async function recu(op) {
    const commerce = (await db.reglages.get(1))?.commerce || 'Ma boutique'
    const texte = [
      `*${commerce}*`,
      `Reçu du ${new Date(op.date).toLocaleDateString('fr-FR')}`,
      ...lignesDe(op).map((l) => `${l.quantite} × ${l.nom} : ${formaterFCFA(l.quantite * l.prix)}`),
      `Total : ${formaterFCFA(op.montant)}`,
      op.type === 'vente_credit' ? 'À crédit' : `Payé (${MOYENS[op.moyen]})`,
      'Merci !',
    ].join('\n')
    window.open(`https://wa.me/?text=${encodeURIComponent(texte)}`, '_blank')
  }

  async function retirer(op) {
    if (!window.confirm('Annuler cette opération ?')) return
    try {
      await annuler(op.id)
      setErreur('')
    } catch (e) {
      setErreur(e.message)
    }
  }

  return (
    <section className="carte">
      <h2 className="font-bold">{titre}</h2>
      <p role="alert" className="text-alerte">{erreur}</p>
      {!operations.length && <p className="py-4 text-texte-doux">Rien pour le moment.</p>}
      <ul className="max-h-[55vh] overflow-auto">
        {operations.map((op) => {
          const signe = TYPES[op.type].signe
          return (
            <li key={op.id} className={`flex items-center gap-3 border-t border-ligne py-3 ${op.annulee ? 'opacity-40' : ''}`}>
              <span className={`rounded-2xl bg-fond p-2.5 ${estVente(op) || signe > 0 ? 'text-succes' : ''}`}>
                <Icone nom={estVente(op) ? 'Ventes' : signe < 0 ? 'Achats' : 'Caisse'} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{lignesDe(op).map((l) => `${l.quantite} × ${l.nom}`).join(', ') || TYPES[op.type].nom}</span>
                <span className="block text-xs text-texte-doux">
                  {new Date(op.date).toLocaleDateString('fr-FR')} · {MOYENS[op.moyen] ?? 'À crédit'}
                  {avecMarge && estVente(op) && ` · marge ${formaterFCFA(Math.round(op.montant - coutDe(op)))}`}
                </span>
              </span>
              <span className="text-right">
                <span className="block font-bold">{formaterFCFA(op.montant)}</span>
                {estVente(op) && !op.annulee && <button className="mr-3 min-h-8 cursor-pointer text-xs text-succes underline" onClick={() => recu(op)}>Reçu</button>}
                {op.annulee ? <small>Annulée</small> : <button className="min-h-8 cursor-pointer text-xs text-texte-doux underline" onClick={() => retirer(op)}>Annuler</button>}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
