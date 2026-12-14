import { useEffect, useState } from 'react'
import clePublique from '../cle-publique.json'
import { codeValide, joursRestants } from '../calculs/licence.js'
import { exporter } from '../db/db.js'

const lire = (cle) => { try { return localStorage.getItem(cle) } catch { return null } }
const ecrire = (cle, v) => { try { localStorage.setItem(cle, v) } catch { /* non mémorisé */ } }

// Tant que les clés ne sont pas créées, l’application reste libre
export default function Licence({ children }) {
  const [etat, setEtat] = useState(clePublique ? 'lecture' : 'libre')
  const [numero, setNumero] = useState('')
  const [code, setCode] = useState('')
  const [erreur, setErreur] = useState('')
  const [debut] = useState(() => {
    const d = Number(lire('debut')) || Date.now()
    ecrire('debut', d)
    return d
  })
  const reste = joursRestants(debut)

  useEffect(() => {
    if (!clePublique) return
    codeValide(lire('numero') ?? '', lire('code') ?? '', clePublique).then((ok) => setEtat(ok ? 'libre' : 'essai'))
  }, [])

  async function activer() {
    if (!(await codeValide(numero, code, clePublique))) return setErreur('Ce code ne correspond pas à ce numéro.')
    ecrire('numero', numero)
    ecrire('code', code)
    setEtat('libre')
  }

  if (etat === 'lecture') return null
  if (etat === 'libre') return children
  if (etat === 'essai' && reste > 0) {
    return (
      <>
        {children}
        <button className="fixed right-3 top-3 z-30 cursor-pointer rounded-full bg-action px-3 py-1 text-xs font-bold text-[#1B3E64]" onClick={() => setEtat('activation')}>Essai : {reste} j</button>
      </>
    )
  }
  return (
    <main className="page max-w-md">
      <h1 className="font-bold">Activer Né ka Djaté</h1>
      <section className="carte space-y-3">
        <label className="block">Votre numéro de téléphone<input className="champ" type="tel" value={numero} onChange={(e) => setNumero(e.target.value)} /></label>
        <label className="block">Code d’activation<input className="champ" value={code} onChange={(e) => setCode(e.target.value)} /></label>
        <p role="alert" className="text-alerte">{erreur}</p>
        <button className="bouton" onClick={activer}>Activer</button>
        {reste > 0
          ? <button className="bouton bouton-clair" onClick={() => setEtat('essai')}>Continuer l’essai</button>
          : <button className="bouton bouton-clair" onClick={exporter}>Sauvegarder mes données</button>}
      </section>
    </main>
  )
}
