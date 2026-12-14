import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, mouvementStock } from '../db/db.js'
import { valeurStock } from '../calculs/stock.js'
import { Onglets, Message } from '../composants/Ui.jsx'
import ModifierProduit from '../composants/ModifierProduit.jsx'
import { formaterFCFA } from '../calculs/resultat.js'

const champ = 'champ'
const bouton = 'bouton'
const vide = { nom: '', unite: '', cout: '', vente: '', quantite: '', seuil: '' }
const libelles = {
  nom: 'Nom du produit', unite: 'Unité (pièce, kg…)', cout: 'Prix d’achat',
  vente: 'Prix de vente', quantite: 'Quantité en stock', seuil: 'Seuil de commande',
}

export default function Stock() {
  const produits = useLiveQuery(() => db.produits.orderBy('nom').toArray(), [], [])
  const [nouveau, setNouveau] = useState(vide)
  const [action, setAction] = useState('inventaire')
  const [id, setId] = useState('')
  const [qte, setQte] = useState('')
  const [message, setMessage] = useState('')
  const produit = produits.find((p) => p.id === Number(id))

  async function ajouter() {
    const p = { ...nouveau, nom: nouveau.nom.trim() }
    for (const c of ['cout', 'vente', 'quantite', 'seuil']) p[c] = Number(p[c])
    if (!p.nom || [p.cout, p.vente, p.quantite, p.seuil].some((n) => !(n >= 0))) {
      return setMessage('Vérifiez le nom et les nombres.')
    }
    await db.produits.add({ ...p, actif: true })
    setNouveau(vide)
    setMessage('✓ Produit ajouté')
  }

  async function valider() {
    const quantite = Number(qte)
    const minimum = action === 'inventaire' ? 0 : 1
    if (!produit || qte === '' || !Number.isInteger(quantite) || quantite < minimum) {
      return setMessage('Choisissez un produit et une quantité entière.')
    }
    await mouvementStock(action, produit.id, quantite, 0, 'especes')
    setQte('')
    setMessage('✓ Enregistré')
  }

  return (
    <main className="page">
      <h1 className="text-[28px] font-bold">Mon stock</h1>

      <div className="trois">
        <div className="solde">Valeur au prix d’achat<p className="montant">{formaterFCFA(valeurStock(produits))}</p></div>
        <div className="carte">Produits<p className="montant">{produits.length}</p></div>
        <div className="carte">À commander<p className="montant">{produits.filter((p) => p.quantite <= p.seuil).length}</p></div>
      </div>
      <Message texte={message} effacer={() => setMessage('')} />

      <Onglets pages={{
        'Produits': (
        <section className="carte order-2 overflow-x-auto xl:order-1">
          <table className="tableau">
            <thead><tr><th>Produit</th><th>Quantité</th><th>Coût moyen</th><th>Prix de vente</th><th>État</th></tr></thead>
            <tbody>
              {produits.map((p) => (
                <tr key={p.id}>
                  <td className="font-bold">{p.nom}</td>
                  <td>{p.quantite} {p.unite}</td>
                  <td>{formaterFCFA(Math.round(p.cout))}</td>
                  <td>{formaterFCFA(p.vente)}</td>
                  <td className={p.quantite <= p.seuil ? 'text-red-600' : 'text-succes'}>{p.quantite <= p.seuil ? 'À commander' : 'En stock'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        ),
        'Inventaire / Maison': (
      <section className="carte space-y-3">
        <select className={champ} value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="inventaire">Inventaire (quantité comptée)</option>
          <option value="maison">Prendre pour la maison</option>
        </select>
        <select className={champ} value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Choisir un produit</option>
          {produits.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
        </select>
        <input className={champ} type="number" placeholder="Quantité" value={qte} onChange={(e) => setQte(e.target.value)} />
        <button className={bouton} onClick={valider}>Enregistrer</button>
      </section>
        ),
        'Modifier': (
      <ModifierProduit produits={produits} />
        ),
        'Ajouter': (
      <details open className="carte space-y-2">
        <summary className="min-h-11 font-bold">Ajouter un produit</summary>
        {Object.keys(vide).map((c) => (
          <input key={c} className={champ} placeholder={libelles[c]} type={c === 'nom' || c === 'unite' ? 'text' : 'number'}
            value={nouveau[c]} onChange={(e) => setNouveau({ ...nouveau, [c]: e.target.value })} />
        ))}
        <button className={bouton} onClick={ajouter}>Ajouter</button>
      </details>
        ),
      }} />
    </main>
  )
}
