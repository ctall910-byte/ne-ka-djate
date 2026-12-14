import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, payer } from '../db/db.js'
import { MOYENS } from '../calculs/caisse.js'
import { age, enRetard, totalDu, lienWhatsApp } from '../calculs/carnet.js'
import { Onglets, Message } from '../composants/Ui.jsx'
import { trancheAge } from '../calculs/guide.js'
import { formaterFCFA } from '../calculs/resultat.js'

const vide = { nom: '', telephone: '', role: 'client', plafond: '', ancien: '' }

export default function Carnet() {
  const contacts = useLiveQuery(() => db.contacts.orderBy('nom').toArray(), [], [])
  const dettes = useLiveQuery(() => db.dettes.toArray(), [], [])
  const [nouveau, setNouveau] = useState(vide)
  const [choix, setChoix] = useState('')
  const [montant, setMontant] = useState('')
  const [moyen, setMoyen] = useState('especes')
  const [message, setMessage] = useState('')
  const ouvertes = dettes.filter((d) => !d.annulee && d.reste > 0)
  const contact = (id) => contacts.find((c) => c.id === id)
  const changer = (cle) => (e) => setNouveau({ ...nouveau, [cle]: e.target.value })

  async function ajouter() {
    if (!nouveau.nom.trim()) return setMessage('Entrez un nom.')
    const { ancien, ...infos } = nouveau
    const montant = Math.round(Number(ancien))
    const plafond = Number(nouveau.plafond) || (await db.reglages.get(1))?.plafond || 0
    await db.transaction('rw', db.contacts, db.dettes, async () => {
      const contactId = await db.contacts.add({ ...infos, nom: nouveau.nom.trim(), plafond })
      if (montant > 0) {
        await db.dettes.add({ contactId, role: nouveau.role, date: Date.now(), montant, reste: montant, annulee: false, echeance: '' })
      }
    })
    setNouveau(vide)
    setMessage('✓ Contact ajouté')
  }

  async function payerDette() {
    const d = ouvertes.find((x) => x.id === Number(choix))
    const valeur = Number(montant)
    if (!d || !Number.isInteger(valeur) || valeur <= 0 || valeur > d.reste) {
      return setMessage('Choisissez une ligne et un montant au plus égal au reste dû.')
    }
    await payer(d.id, valeur, moyen)
    setMontant('')
    setChoix('')
    setMessage('✓ Paiement enregistré')
  }

  return (
    <main className="page">
      <h1 className="text-[28px] font-bold">Mon carnet</h1>
      <div className="trois">
        <div className="solde">On me doit<p className="montant">{formaterFCFA(totalDu(ouvertes, 'client'))}</p></div>
        <div className="carte">Je dois<p className="montant">{formaterFCFA(totalDu(ouvertes, 'fournisseur'))}</p></div>
        <div className="carte">En retard<p className="montant">{ouvertes.filter((d) => enRetard(d)).length}</p></div>
      </div>
      <Message texte={message} effacer={() => setMessage('')} />

      <Onglets pages={{
        'Qui doit quoi': (
        <section className="carte order-2 overflow-x-auto xl:order-1">
          <table className="tableau">
            <thead><tr><th>Nom</th><th>Sens</th><th>Reste dû</th><th>Âge</th><th>Échéance</th><th></th></tr></thead>
            <tbody>
              {ouvertes.map((d) => (
                <tr key={d.id}>
                  <td className="font-bold">{contact(d.contactId)?.nom}</td>
                  <td>{d.role === 'client' ? 'Me doit' : 'Je dois'}</td>
                  <td>{formaterFCFA(d.reste)}</td>
                  <td>{age(d)} j{d.role === 'client' && <small className="block">{trancheAge(age(d))}</small>}</td>
                  <td className={enRetard(d) ? 'text-red-600' : ''}>{d.echeance ? d.echeance.split('-').reverse().join('/') : 'Aucune'}</td>
                  <td>
                    {d.role === 'client' && contact(d.contactId)?.telephone && (
                      <a className="underline" target="_blank" rel="noreferrer" href={lienWhatsApp(contact(d.contactId), d.reste)}>Relancer</a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        ),
        'Paiement': (
<section className="carte space-y-3">
            <h2 className="font-bold">Paiement (total ou partiel)</h2>
            <select className="champ" value={choix} onChange={(e) => setChoix(e.target.value)}>
              <option value="">Choisir une ligne</option>
              {ouvertes.map((d) => <option key={d.id} value={d.id}>{contact(d.contactId)?.nom} : {formaterFCFA(d.reste)}</option>)}
            </select>
            <input className="champ" type="number" placeholder="Montant payé" value={montant} onChange={(e) => setMontant(e.target.value)} />
            <select className="champ" value={moyen} onChange={(e) => setMoyen(e.target.value)}>
              {Object.entries(MOYENS).map(([cle, nom]) => <option key={cle} value={cle}>{nom}</option>)}
            </select>
            <button className="bouton" onClick={payerDette}>Enregistrer le paiement</button>
          </section>
        ),
        'Ajouter': (
<details open className="carte space-y-3">
            <summary className="min-h-11 cursor-pointer font-bold">Ajouter un client ou un fournisseur</summary>
            <input className="champ" placeholder="Nom" value={nouveau.nom} onChange={changer('nom')} />
            <input className="champ" type="tel" placeholder="Téléphone" value={nouveau.telephone} onChange={changer('telephone')} />
            <select className="champ" value={nouveau.role} onChange={changer('role')}>
              <option value="client">Client</option>
              <option value="fournisseur">Fournisseur</option>
            </select>
            {nouveau.role === 'client' && (
              <input className="champ" type="number" placeholder="Plafond de crédit (facultatif)" value={nouveau.plafond} onChange={changer('plafond')} />
            )}
            <input className="champ" type="number" placeholder="Ancienne dette, avant l’application (facultatif)" value={nouveau.ancien} onChange={changer('ancien')} />
            <button className="bouton" onClick={ajouter}>Ajouter</button>
          </details>
        ),
      }} />
    </main>
  )
}
