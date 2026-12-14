import { useState } from 'react'
import { coutRevient, seuilCommande, mensualiteMax } from '../calculs/guide.js'
import { prixConseille } from '../calculs/marges.js'
import { formaterFCFA } from '../calculs/resultat.js'

function Formulaire({ champs, resultat }) {
  const [v, setV] = useState({})
  const n = Object.fromEntries(Object.keys(champs).map((c) => [c, Number(v[c] || 0)]))
  return (
    <section className="carte max-w-xl space-y-3">
      {Object.entries(champs).map(([c, nom]) => (
        <label key={c} className="block">{nom}
          <input className="champ" type="number" min="0" value={v[c] ?? ''} onChange={(e) => setV({ ...v, [c]: e.target.value })} />
        </label>
      ))}
      <div className="text-lg font-bold">{resultat(n)}</div>
    </section>
  )
}

export const Revient = () => (
  <Formulaire
    champs={{ matieres: 'Matières et fournitures', temps: 'Main-d’œuvre (temps × tarif)', charges: 'Charges de l’atelier par mois', pieces: 'Pièces fabriquées par mois', taux: 'Marge voulue (%)' }}
    resultat={(n) => {
      const cout = Math.round(coutRevient(n.matieres, n.temps, n.charges, n.pieces))
      return <><p>Coût de revient (prix plancher) : {formaterFCFA(cout)}</p><p>Prix conseillé : {formaterFCFA(prixConseille(cout, n.taux))}</p></>
    }} />
)

export const Commande = () => (
  <Formulaire champs={{ jour: 'Vendu par jour', delai: 'Délai de livraison (jours)', securite: 'Stock de sécurité' }}
    resultat={(n) => <p>Commander quand il reste : {seuilCommande(n.jour, n.delai, n.securite)}</p>} />
)

export const Pret = () => (
  <Formulaire champs={{ benefice: 'Bénéfice par mois', salaire: 'Mon salaire', total: 'Total à rembourser', mois: 'Nombre de mois' }}
    resultat={(n) => {
      const max = mensualiteMax(n.benefice, n.salaire)
      const mensualite = n.mois ? n.total / n.mois : 0
      return <>
        <p>Mensualité maximale : {formaterFCFA(Math.round(max))}</p>
        {mensualite > 0 && <p>Votre mensualité : {formaterFCFA(Math.round(mensualite))} {mensualite <= max ? '🟢 acceptable' : '🔴 trop lourde'}</p>}
      </>
    }} />
)
