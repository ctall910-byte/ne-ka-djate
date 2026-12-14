import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, mouvementStock } from '../db/db.js'
import { Onglets, Message } from '../composants/Ui.jsx'
import { formaterFCFA } from '../calculs/resultat.js'
import Operations from '../composants/Operations.jsx'
import Reglement, { reglementVide } from '../composants/Reglement.jsx'

const depenses = ['achat', 'achat_credit', 'charge', 'prelevement']

export default function Achats() {
  const produits = useLiveQuery(() => db.produits.orderBy('nom').toArray(), [], [])
  const operations = useLiveQuery(() => db.operations.reverse().filter((o) => depenses.includes(o.type)).toArray(), [], [])
  const [type, setType] = useState('charge')
  const [v, setV] = useState({ id: '', qte: '', montant: '', categorie: 'fixe' })
  const [reglement, setReglement] = useState(reglementVide)
  const [message, setMessage] = useState('')
  const maj = (cle) => (e) => setV({ ...v, [cle]: e.target.value })
  const produit = produits.find((p) => p.id === Number(v.id))
  const achat = type === 'achat'

  async function enregistrer() {
    const montant = Number(v.montant)
    const quantite = Number(v.qte)
    if (!Number.isInteger(montant) || montant <= 0) return setMessage('Entrez un montant entier.')
    if (achat) {
      if (!produit || !Number.isInteger(quantite) || quantite < 1) return setMessage('Choisissez un produit et une quantité.')
      let credit = null
      if (reglement.moyen === 'credit') {
        const c = await db.contacts.get(Number(reglement.contactId))
        if (c?.role !== 'fournisseur') return setMessage('Choisissez un fournisseur.')
        credit = { contactId: c.id, echeance: reglement.echeance }
      }
      await mouvementStock('achat', produit.id, quantite, montant, reglement.moyen, credit)
    } else {
      if (reglement.moyen === 'credit') return setMessage('Le crédit est réservé aux achats de marchandises.')
      await db.operations.add({
        date: Date.now(), type, moyen: reglement.moyen, montant, annulee: false,
        categorie: type === 'charge' ? v.categorie : undefined,
      })
    }
    setV({ ...v, qte: '', montant: '' })
    setMessage('✓ Enregistré')
  }

  return (
    <main className="page">
      <h1 className="text-[28px] font-bold">Achats et dépenses</h1>
      <Onglets pages={{
        'Saisir': (
      <section className="carte max-w-xl space-y-3">
        <select className="champ" value={type} onChange={(e) => { setType(e.target.value); setReglement(reglementVide) }}>
          <option value="charge">Dépense (loyer, transport…)</option>
          <option value="achat">Achat de marchandises</option>
          <option value="prelevement">Prélèvement ou salaire du patron</option>
        </select>
        {achat && (
          <>
            <select className="champ" value={v.id} onChange={maj('id')}>
              <option value="">Choisir un produit</option>
              {produits.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
            </select>
            <input className="champ" type="number" placeholder="Quantité" value={v.qte} onChange={maj('qte')} />
          </>
        )}
        <input className="champ" type="number" placeholder={achat ? 'Prix d’achat à l’unité' : 'Montant'} value={v.montant} onChange={maj('montant')} />
        {achat && v.qte && v.montant && <p>Total : <b>{formaterFCFA(Number(v.qte) * Number(v.montant))}</b></p>}
        {type === 'charge' && (
          <select className="champ" value={v.categorie} onChange={maj('categorie')}>
            <option value="fixe">Charge fixe (loyer, salaires…)</option>
            <option value="variable">Charge variable (transport, emballage…)</option>
          </select>
        )}
        <Reglement role="fournisseur" valeur={reglement} changer={setReglement} />
        <button className="bouton" onClick={enregistrer}>Enregistrer</button>
        <Message texte={message} effacer={() => setMessage('')} />
      </section>
        ),
        'Historique': (
      <Operations titre="Achats et dépenses enregistrés" operations={operations} />
        ),
      }} />
    </main>
  )
}
