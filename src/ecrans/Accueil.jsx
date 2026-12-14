import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db.js'
import { soldes } from '../calculs/caisse.js'
import { estVente } from '../calculs/lignes.js'
import { enRetard, totalDu } from '../calculs/carnet.js'
import { Compteur } from '../composants/Ui.jsx'
import Icone from '../composants/Icone.jsx'
import Operations from '../composants/Operations.jsx'
import { appliquerTheme } from '../theme.js'
import { formaterFCFA } from '../calculs/resultat.js'

const derniereSauvegarde = () => {
  try { return Number(localStorage.getItem('sauvegarde')) } catch { return 0 }
}

export default function Accueil({ aller }) {
  const commerce = useLiveQuery(() => db.reglages.get(1), [])?.commerce
  const [operations, dettes, produits] = useLiveQuery(
    () => Promise.all([db.operations.toArray(), db.dettes.toArray(), db.produits.toArray()]), [], [[], [], []])
  const s = soldes(operations)
  const jour = new Date().toDateString()
  const ventes = operations
    .filter((o) => !o.annulee && estVente(o) && new Date(o.date).toDateString() === jour)
    .reduce((t, o) => t + o.montant, 0)
  const retards = dettes.filter((d) => !d.annulee && d.reste > 0 && enRetard(d)).length
  const aCommander = produits.filter((p) => p.quantite <= p.seuil).length

  const dernieres = operations.filter((o) => !o.annulee).slice(-4).reverse()
  const alertes = [
    retards > 0 && { texte: `${retards} crédit(s) en retard`, ecran: 'Carnet', couleur: 'bg-alerte' },
    aCommander > 0 && { texte: `${aCommander} produit(s) à commander`, ecran: 'Stock', couleur: 'bg-action' },
    operations.length > 0 && Date.now() - derniereSauvegarde() > 7 * 86400000
      && { texte: 'Sauvegardez vos données', ecran: 'Caisse', couleur: 'bg-action' },
  ].filter(Boolean)

  function basculerTheme() {
    appliquerTheme(document.documentElement.dataset.theme === 'sombre' ? 'jour' : 'sombre')
  }

  return (
    <main className="page">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-texte-doux first-letter:uppercase">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="text-[26px] font-bold">{commerce || 'Ma boutique'}</h1>
        </div>
        <button onClick={basculerTheme} aria-label="Mode jour ou sombre" className="carte !rounded-2xl !p-3 cursor-pointer"><Icone nom="Theme" /></button>
      </div>

      <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <section className="solde entree">
          <p className="text-sm opacity-80">Argent disponible</p>
          <p className="text-[38px] font-bold leading-tight"><Compteur valeur={s.especes + s.mobile} /></p>
          <div className="mt-4 flex gap-8 border-t border-white/15 pt-3 text-sm">
            <p><span className="block opacity-70">Espèces</span>{formaterFCFA(s.especes)}</p>
            <p><span className="block opacity-70">Mobile money</span>{formaterFCFA(s.mobile)}</p>
          </div>
        </section>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-1">
          <section className="carte"><p className="text-sm text-texte-doux">Ventes du jour</p><p className="montant text-succes"><Compteur valeur={ventes} /></p></section>
          <button className="carte cursor-pointer text-left" onClick={() => aller('Carnet')}><span className="text-sm text-texte-doux">On me doit</span><span className="montant block"><Compteur valeur={totalDu(dettes, 'client')} /></span></button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button className="bouton" onClick={() => aller('Ventes')}><Icone nom="Ventes" />Vente</button>
        <button className="bouton bouton-clair" onClick={() => aller('Achats')}><Icone nom="Achats" />Dépense</button>
      </div>

      {alertes.length > 0 && (
        <section className="carte">
          <h2 className="font-bold">À faire</h2>
          {alertes.map((x) => (
            <button key={x.texte} onClick={() => aller(x.ecran)} className="flex min-h-12 w-full cursor-pointer items-center gap-3 border-t border-ligne text-left">
              <span className={`point ${x.couleur}`} />{x.texte}<span className="ml-auto text-texte-doux">›</span>
            </button>
          ))}
        </section>
      )}

      {dernieres.length > 0 ? (
        <Operations titre="Dernières opérations" operations={dernieres} />
      ) : (
        <p className="carte text-texte-doux">Commencez par ajouter un produit dans Stock, puis touchez « Vente ».</p>
      )}
    </main>
  )
}
