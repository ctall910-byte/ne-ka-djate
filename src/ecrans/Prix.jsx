import { useState } from 'react'
import { marges, prixConseille, seuil } from '../calculs/marges.js'
import { Onglets } from '../composants/Ui.jsx'
import { Revient, Commande, Pret } from './Calculs.jsx'
import { formaterFCFA } from '../calculs/resultat.js'

const champs = {
  cout: 'Prix d’achat ou coût de revient', vente: 'Prix de vente',
  taux: 'Taux de marge voulu (%)', fixes: 'Charges fixes du mois',
}

export default function Prix() {
  return (
    <main className="page">
      <h1 className="text-[28px] font-bold">Calculateur</h1>
      <Onglets pages={{ Marge: <Marge />, Revient: <Revient />, Commande: <Commande />, Prêt: <Pret /> }} />
    </main>
  )
}

function Marge() {
  const [v, setV] = useState({ cout: '', vente: '', taux: '', fixes: '' })
  const n = (c) => Number(v[c])
  const m = marges(n('cout'), n('vente'))
  const unites = seuil(n('fixes'), m.marge)
  const pret = n('cout') > 0 && n('vente') > 0

  return (
    <div className="space-y-3">
      <div className="trois">
        <div className="solde">Marge par unité<p className="montant">{pret ? formaterFCFA(m.marge) : '…'}</p></div>
        <div className="carte">Taux de marge<p className="montant">{pret ? `${m.tauxMarge.toFixed(1)} %` : '…'}</p></div>
        <div className="carte">Taux de marque<p className="montant">{pret ? `${m.tauxMarque.toFixed(1)} %` : '…'}</p></div>
      </div>
      <section className="carte max-w-md space-y-3">
        {Object.entries(champs).map(([cle, nom]) => (
          <label key={cle} className="block">{nom}
            <input className="champ" type="number" value={v[cle]} onChange={(e) => setV({ ...v, [cle]: e.target.value })} />
          </label>
        ))}
        {n('cout') > 0 && v.taux !== '' && <p>Prix conseillé : <b>{formaterFCFA(prixConseille(n('cout'), n('taux')))}</b></p>}
        {pret && n('fixes') > 0 && (
          <p>{unites ? <>Seuil de rentabilité : <b>{unites} unités par mois</b></> : 'Le prix de vente ne couvre pas le coût.'}</p>
        )}
      </section>
    </div>
  )
}
