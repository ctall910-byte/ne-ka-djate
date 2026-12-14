import { useState } from 'react'
import { db } from '../db/db.js'

export default function ModifierProduit({ produits }) {
  const [p, setP] = useState(null)
  const [message, setMessage] = useState('')
  const maj = (c) => (e) => setP({ ...p, [c]: e.target.value })

  async function enregistrer() {
    const vente = Number(p.vente)
    const seuil = Number(p.seuil)
    if (!p.nom.trim() || !(vente >= 0) || !(seuil >= 0)) return setMessage('Vérifiez les champs.')
    await db.produits.update(p.id, { nom: p.nom.trim(), vente, seuil })
    setMessage('✓ Produit modifié')
  }

  return (
    <section className="carte space-y-3">
      <select className="champ" value={p?.id ?? ''} onChange={(e) => { setP(produits.find((x) => x.id === Number(e.target.value)) ?? null); setMessage('') }}>
        <option value="">Choisir un produit</option>
        {produits.map((x) => <option key={x.id} value={x.id}>{x.nom}</option>)}
      </select>
      {p && (
        <>
          <label className="block">Nom<input className="champ" value={p.nom} onChange={maj('nom')} /></label>
          <label className="block">Prix de vente<input className="champ" type="number" value={p.vente} onChange={maj('vente')} /></label>
          <label className="block">Seuil de commande<input className="champ" type="number" value={p.seuil} onChange={maj('seuil')} /></label>
          <button className="bouton" onClick={enregistrer}>Enregistrer</button>
        </>
      )}
      <p role="status">{message}</p>
    </section>
  )
}
