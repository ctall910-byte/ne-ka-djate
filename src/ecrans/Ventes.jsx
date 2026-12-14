import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, vendre } from '../db/db.js'
import { estVente } from '../calculs/lignes.js'
import { totalDu } from '../calculs/carnet.js'
import { Onglets, Message } from '../composants/Ui.jsx'
import { formaterFCFA } from '../calculs/resultat.js'
import Operations from '../composants/Operations.jsx'
import Reglement, { reglementVide } from '../composants/Reglement.jsx'

export default function Ventes() {
  const produits = useLiveQuery(() => db.produits.orderBy('nom').toArray(), [], [])
  const operations = useLiveQuery(() => db.operations.reverse().filter(estVente).toArray(), [], [])
  const [id, setId] = useState('')
  const [qte, setQte] = useState('1')
  const [prix, setPrix] = useState('')
  const [panier, setPanier] = useState([])
  const [reglement, setReglement] = useState(reglementVide)
  const [message, setMessage] = useState('')
  const produit = produits.find((p) => p.id === Number(id))

  function ligne() {
    const quantite = Number(qte)
    const unitaire = prix === '' ? produit?.vente : Number(prix)
    if (!produit || !Number.isInteger(quantite) || quantite < 1 || !(unitaire > 0)) return null
    return { produitId: produit.id, nom: produit.nom, quantite, prix: unitaire }
  }
  const enCours = ligne()
  const lignes = enCours ? [...panier, enCours] : panier
  const total = lignes.reduce((t, l) => t + l.quantite * l.prix, 0)
  const vider = () => { setId(''); setQte('1'); setPrix('') }

  async function enregistrer() {
    if (!lignes.length) return setMessage('Choisissez un produit et une quantité.')
    let credit = null
    if (reglement.moyen === 'credit') {
      const contact = await db.contacts.get(Number(reglement.contactId))
      if (contact?.role !== 'client') return setMessage('Choisissez un client.')
      const dettes = await db.dettes.where('contactId').equals(contact.id).toArray()
      if (contact.plafond > 0 && totalDu(dettes, 'client') + total > contact.plafond
        && !window.confirm('Le plafond de crédit sera dépassé. Continuer ?')) return
      credit = { contactId: contact.id, echeance: reglement.echeance }
    }
    const manque = produits.some((p) => lignes.filter((l) => l.produitId === p.id).reduce((t, l) => t + l.quantite, 0) > p.quantite)
    await vendre(lignes, reglement.moyen, credit)
    setPanier([])
    vider()
    setReglement(reglementVide)
    setMessage(manque ? '⚠ Vente enregistrée, mais stock insuffisant.' : '✓ Vente enregistrée')
  }

  return (
    <main className="page">
      <h1 className="text-[28px] font-bold">Ventes</h1>
      <Onglets pages={{
        'Nouvelle vente': (
      <section className="carte max-w-xl space-y-3">
        {!produits.length && <p>Ajoutez d’abord un produit dans Stock.</p>}
        <div className="grid max-h-52 grid-cols-2 gap-2 overflow-auto sm:grid-cols-3">
          {produits.map((p) => (
            <button key={p.id} onClick={() => { setId(String(p.id)); setPrix('') }} className={`min-h-16 cursor-pointer rounded-2xl p-2 font-bold active:scale-[.96] ${p.id === Number(id) ? 'bg-[#1B3E64] text-white' : 'bg-fond'}`}>
              {p.nom}<span className="block text-sm font-normal">{formaterFCFA(p.vente)}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center justify-center gap-4">
          <button aria-label="Moins" className="h-14 w-14 cursor-pointer rounded-2xl bg-fond text-3xl" onClick={() => setQte(String(Math.max(1, Number(qte) - 1)))}>−</button>
          <input aria-label="Quantité" className="champ !w-28 text-center text-[32px] font-bold" type="number" min="1" value={qte} onChange={(e) => setQte(e.target.value)} />
          <button aria-label="Plus" className="h-14 w-14 cursor-pointer rounded-2xl bg-fond text-3xl" onClick={() => setQte(String(Number(qte) + 1))}>+</button>
        </div>
        <input className="champ" type="number" value={prix} onChange={(e) => setPrix(e.target.value)} placeholder={produit ? `Prix unitaire : ${produit.vente}` : 'Prix unitaire'} />
        <button className="min-h-11 cursor-pointer underline" onClick={() => { if (enCours) { setPanier(lignes); vider() } }}>+ Ajouter un autre produit</button>
        {panier.map((l, i) => (
          <p key={i}>{l.quantite} × {l.nom} <button className="cursor-pointer underline" onClick={() => setPanier(panier.filter((_, j) => j !== i))}>Retirer</button></p>
        ))}
        <Reglement role="client" valeur={reglement} changer={setReglement} />
        <p className="montant">Total : {formaterFCFA(total)}</p>
        <button className="bouton" onClick={enregistrer}>Enregistrer la vente</button>
        <Message texte={message} effacer={() => setMessage('')} />
      </section>
        ),
        'Historique': (
      <Operations titre="Ventes enregistrées" operations={operations} avecMarge />
        ),
      }} />
    </main>
  )
}
