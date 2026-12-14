import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calculerBenefice } from '../src/calculs/resultat.js'
import { coutRevient, joursDeStock, seuilCommande, mensualiteMax, feuCredits, feuTresorerie } from '../src/calculs/guide.js'
import { bilan } from '../src/calculs/bilan.js'
import { coutDe } from '../src/calculs/lignes.js'
import { resultatDuMois } from '../src/calculs/rapport.js'
import { apresAchat, apresAnnulationAchat } from '../src/calculs/stock.js'
import { soldes } from '../src/calculs/caisse.js'

test('Mariam : bénéfice de 145 000', () => {
  assert.equal(calculerBenefice({ ventes: 1200000, coutMarchandises: 960000, charges: 95000 }), 145000)
})

test('Caisse : annulation ignorée, transfert sans perte', () => {
  const s = soldes([
    { type: 'depart', moyen: 'especes', montant: 100000 },
    { type: 'charge', moyen: 'especes', montant: 5000, annulee: true },
    { type: 'transfert', moyen: 'especes', montant: 30000 },
  ])
  assert.deepEqual(s, { especes: 70000, mobile: 30000 })
})

test('Stock : prix moyen pondéré et annulation d’un achat', () => {
  const apres = apresAchat({ quantite: 10, cout: 500 }, 10, 700)
  assert.deepEqual(apres, { quantite: 20, cout: 600 })
  assert.deepEqual(apresAnnulationAchat(apres, 10, 700), { quantite: 10, cout: 500 })
})

test('Crédit : aucun effet sur la caisse, le paiement entre', () => {
  const s = soldes([
    { type: 'vente_credit', moyen: 'credit', montant: 8000 },
    { type: 'paiement_client', moyen: 'especes', montant: 3000 },
  ])
  assert.deepEqual(s, { especes: 3000, mobile: 0 })
})

test('Rapport : les chiffres de Mariam donnent 145 000', () => {
  const date = new Date(2026, 10, 15).getTime()
  const r = resultatDuMois([
    { type: 'vente', date, montant: 1200000, ligne: { quantite: 1, cout: 960000 } },
    { type: 'charge', date, montant: 95000 },
    { type: 'prelevement', date, montant: 50000 },
  ], [], [], '2026-11')
  assert.equal(r.benefice, 145000)
})

test('Vente à plusieurs lignes : coût additionné', () => {
  assert.equal(coutDe({ lignes: [{ quantite: 2, cout: 500 }, { quantite: 1, cout: 300 }] }), 1300)
})

test('Bilan : richesse nette = ce que j’ai − ce que je dois', () => {
  const b = bilan({
    operations: [{ type: 'depart', moyen: 'especes', montant: 100000 }],
    produits: [{ quantite: 10, cout: 5000 }],
    dettes: [{ role: 'client', reste: 20000 }, { role: 'fournisseur', reste: 30000 }],
    materiel: 60000, emprunt: 40000,
  })
  assert.equal(b.richesse, 160000)
})

test('Ebook : bilan de Mariam, richesse nette 455 000', () => {
  const b = bilan({
    operations: [{ type: 'depart', moyen: 'especes', montant: 5000 }],
    produits: [{ quantite: 1, cout: 440000 }],
    dettes: [{ role: 'client', reste: 80000 }, { role: 'fournisseur', reste: 120000 }],
    materiel: 150000, emprunt: 100000,
  })
  assert.equal(b.richesse, 455000)
})

test('Ebook : revient, jours de stock, commande, prêt et feux', () => {
  assert.equal(coutRevient(24500, 17500, 40000, 8), 47000)
  assert.equal(joursDeStock(400000, 440000, 960000), 13)
  assert.equal(seuilCommande(0.8, 3, 3), 6)
  assert.equal(mensualiteMax(145000, 100000), 22500)
  assert.equal(feuCredits(80000, 1200000), 'orange')
  assert.equal(feuTresorerie(5000, 95000), 'rouge')
})
