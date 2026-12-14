import Dexie from 'dexie'
import { Capacitor } from '@capacitor/core'
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { apresAchat, apresAnnulationAchat } from '../calculs/stock.js'
import { lignesDe } from '../calculs/lignes.js'

export const db = new Dexie('ne-ka-djate')
db.version(1).stores({ operations: '++id, date', controles: '++id, date' })
db.version(2).stores({ produits: '++id, nom', mouvements: '++id, date, produitId' })
db.version(3).stores({ contacts: '++id, nom', dettes: '++id, contactId, operationId' })
db.version(4).stores({ reglages: 'id' })
const tables = ['operations', 'controles', 'produits', 'mouvements', 'contacts', 'dettes', 'reglages']

// action : 'vente', 'achat', 'maison' ou 'inventaire'
export async function mouvementStock(action, produitId, quantite, prix, moyen, credit, categorie) {
  await db.transaction('rw', tables.map((t) => db[t]), async () => {
    const p = await db.produits.get(produitId)
    const date = Date.now()
    let variation = action === 'achat' ? quantite : -quantite
    if (action === 'inventaire') variation = quantite - p.quantite
    const maj = action === 'achat' ? apresAchat(p, quantite, prix) : { quantite: p.quantite + variation }
    await db.produits.update(produitId, maj)
    await db.mouvements.add({ date, produitId, quantite: variation, origine: action, cout: p.cout })
    if (action === 'inventaire') return
    const unitaire = action === 'maison' ? p.cout : prix
    const type = credit ? `${action}_credit` : action
    const operationId = await db.operations.add({
      date, type, moyen: credit ? 'credit' : moyen, annulee: false, categorie,
      montant: Math.round(quantite * unitaire),
      ligne: { produitId, nom: p.nom, quantite, prix: unitaire, cout: p.cout },
    })
    if (!credit) return
    const montant = Math.round(quantite * unitaire)
    const role = action === 'vente' ? 'client' : 'fournisseur'
    await db.dettes.add({ ...credit, operationId, role, date, montant, reste: montant, annulee: false })
  })
}

// Une opération n’est jamais effacée : on inverse ses effets
export async function annuler(id) {
  await db.transaction('rw', tables.map((t) => db[t]), async () => {
    const op = await db.operations.get(id)
    if (op.annulee) return
    const dette = await db.dettes.where('operationId').equals(id).first()
    if (dette && dette.reste < dette.montant) throw new Error('Annulez d’abord les paiements de ce crédit.')
    if (dette) await db.dettes.update(dette.id, { annulee: true })
    if (op.detteId) {
      const d = await db.dettes.get(op.detteId)
      await db.dettes.update(d.id, { reste: d.reste + op.montant })
    }
    await db.operations.update(id, { annulee: true })
    for (const { produitId, quantite, prix } of lignesDe(op)) {
      const p = await db.produits.get(produitId)
      const achat = op.type.startsWith('achat')
      const variation = achat ? -quantite : quantite
      const maj = achat ? apresAnnulationAchat(p, quantite, prix) : { quantite: p.quantite + variation }
      await db.produits.update(produitId, maj)
      await db.mouvements.add({ date: Date.now(), produitId, quantite: variation, origine: 'annulation' })
    }
  })
}

export async function vendre(panier, moyen, credit) {
  await db.transaction('rw', tables.map((t) => db[t]), async () => {
    const date = Date.now()
    const lignes = []
    for (const { produitId, quantite, prix } of panier) {
      const p = await db.produits.get(produitId)
      await db.produits.update(produitId, { quantite: p.quantite - quantite })
      await db.mouvements.add({ date, produitId, quantite: -quantite, origine: 'vente' })
      lignes.push({ produitId, nom: p.nom, quantite, prix, cout: p.cout })
    }
    const montant = Math.round(lignes.reduce((t, l) => t + l.quantite * l.prix, 0))
    const operationId = await db.operations.add({
      date, type: credit ? 'vente_credit' : 'vente', moyen: credit ? 'credit' : moyen, montant, lignes, annulee: false,
    })
    if (credit) {
      await db.dettes.add({ ...credit, operationId, role: 'client', date, montant, reste: montant, annulee: false })
    }
  })
}

export async function payer(detteId, montant, moyen) {
  await db.transaction('rw', db.operations, db.dettes, async () => {
    const d = await db.dettes.get(detteId)
    await db.dettes.update(detteId, { reste: d.reste - montant })
    await db.operations.add({ date: Date.now(), type: `paiement_${d.role}`, moyen, montant, detteId, annulee: false })
  })
}

export async function exporter() {
  const donnees = { app: 'ne-ka-djate', version: 2 }
  for (const t of tables) donnees[t] = await db[t].toArray()
  const texte = JSON.stringify(donnees)
  const nom = `sauvegarde-${new Date().toISOString().slice(0, 10)}.json`
  if (Capacitor.isNativePlatform()) {
    // Android : créer le fichier puis le partager (WhatsApp, Drive…)
    const { uri } = await Filesystem.writeFile({ path: nom, data: texte, directory: Directory.Cache, encoding: Encoding.UTF8 })
    await Share.share({ title: 'Sauvegarde Né ka Djaté', files: [uri] })
  } else {
    const lien = document.createElement('a')
    lien.href = URL.createObjectURL(new Blob([texte], { type: 'application/json' }))
    lien.download = nom
    lien.click()
  }
  try { localStorage.setItem('sauvegarde', Date.now()) } catch { /* rappel non mémorisé */ }
}

export async function restaurer(fichier) {
  const d = JSON.parse(await fichier.text())
  if (d.app !== 'ne-ka-djate' || !Array.isArray(d.operations) || !Array.isArray(d.controles)) {
    throw new Error('Fichier non reconnu')
  }
  // Tout ou rien. Les sauvegardes v0.2 n’ont pas de produits.
  await db.transaction('rw', tables.map((t) => db[t]), async () => {
    for (const t of tables) {
      await db[t].clear()
      await db[t].bulkAdd(d[t] ?? [])
    }
  })
}
