# Journal du projet Né ka Djaté

Une ligne par version. Pour revenir à une version : voir « Retour en arrière ».

| Version | Date | Ce qui a été fait | Fichiers | Testé par moi |
| --- | --- | --- | --- | --- |
| v0.1 | 13/12/2026 | Structure du projet, hors ligne, écran de test Mariam | vite.config.js, index.html, src/ | ☑ |
| v0.2 | 13/12/2026 | Caisse : opérations, soldes, contrôle du soir, annulation, sauvegarde fichier | App.jsx, ecrans/Caisse.jsx, db/db.js, calculs/caisse.js, tests/ | ☑ |
| v0.3 | 13/12/2026 | Logo, icônes, menu, stock : produits, ventes et achats comptant, maison, inventaire | App.jsx, ecrans/, db/db.js, calculs/stock.js, public/, vite.config.js | ☑ |
| v0.3.1 | 13/12/2026 | Projet complet avec package.json (manquant dans les zips précédents) | tout le dossier | ☑ |
| v0.4 | 13/12/2026 | Présentation ordinateur : menu à gauche, cartes de chiffres, tableaux | App.jsx, ecrans/, index.css | ☑ |
| v0.5 | 13/12/2026 | Carnet : contacts, ventes et achats à crédit, paiements partiels, plafond, relance WhatsApp | ecrans/, db/db.js, calculs/, App.jsx, tests/ | ☑ |
| v0.6 | 13/12/2026 | Prix et marges, résultat du mois | ecrans/, calculs/, db/db.js, App.jsx, tests/ | ☑ |
| v0.7 | 13/12/2026 | Accueil et écran Ventes (plusieurs produits, crédit, marge) | ecrans/Accueil, Ventes, composants/, db/db.js | ☑ |
| v0.8 | 13/12/2026 | Achats et dépenses, charges fixes ou variables, Stock et Caisse simplifiés, menu Plus | ecrans/, App.jsx, calculs/lignes.js | ☑ |
| v0.9 | 13/12/2026 | Interface plus simple : onglets, gros boutons, produits en tuiles, animations | composants/Ui.jsx, ecrans/, index.css | ☑ |
| v0.10 | 13/12/2026 | Premier lancement, réglages, bilan, prêts, anciennes dettes, mode sombre | ecrans/, calculs/bilan.js, theme.js, db/db.js, tests/ | ☐ |
| v0.11 | 13/12/2026 | Formules de l’ebook : tableau de bord et feux, coût de revient, seuil de commande, prêt, âge des créances, jours et stock dormant | calculs/guide.js, ecrans/, tests/ | ☐ |
| v0.12 | 13/12/2026 | Menu défilant et réductible, icônes, marge brute et nette expliquées | App.jsx, composants/Icone.jsx, ecrans/Rapports.jsx | ☐ |
| v0.13 | 13/12/2026 | Nouveau design : accueil selon la charte, listes avec icônes, champs, boutons et onglets revus | index.css, ecrans/Accueil.jsx, composants/ | ☐ |
| v0.14 | 13/12/2026 | Version Windows .exe (Electron), export PDF des rapports, rappel de sauvegarde | electron/main.cjs, package.json, Accueil, Rapports, db.js | ☐ |
| v0.15 | 13/12/2026 | Reçu WhatsApp, modification des produits, essai de 30 jours et licence | composants/, calculs/licence.js, outils/, main.jsx | ☐ |
| v0.16 | 13/12/2026 | Projet complet prêt pour web, .exe et APK (GitHub) | tout le dossier | ☐ |

## Reste à faire pour la V1
- [x] Logo, icônes, menu (installation à tester)
- [x] Stock de base (reste : reçu)
- [x] Clients, fournisseurs, crédits et dettes 
- [x] Prix et marges
- [x] Reçu de vente, export PDF des rapports
- [x] Réglages, premier lancement, mode sombre
- [x] Licence (clés à créer), rappel de sauvegarde
- [ ] Installateur Windows définitif (.exe de test prêt)
- [ ] Mise en ligne web, puis vraie application Android (APK construit sur GitHub)
- [ ] Test avec des commerçants

## Retour en arrière
- Enregistrer une version : `git add -A`, `git commit -m "v0.x"`, `git tag v0.x`
- Revenir au code de v0.1 : `git restore --source=v0.1 --staged --worktree .` puis `git commit -m "Retour v0.1"`
- Git ne sauvegarde pas les données saisies : utiliser « Sauvegarder dans un fichier ».

Attention : ne jamais remplacer src/cle-publique.json ni perdre outils/cle-privee.json.
