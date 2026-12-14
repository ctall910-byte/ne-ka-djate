# Né ka Djaté

## Utiliser sur l’ordinateur
    npm install
    npm run dev

## APK et .exe (construits sur GitHub)
1. Sur github.com, créez un dépôt **privé** vide nommé `ne-ka-djate`.
2. Dans le dossier du projet (remplacez VOTRE_NOM) :

       git init -b main
       git add -A
       git commit -m "v0.16"
       git remote add origin https://github.com/VOTRE_NOM/ne-ka-djate.git
       git push -u origin main

   Si `git remote add` dit que origin existe déjà, passez à la ligne suivante.
3. Sur GitHub : onglet **Actions** > **Construire** > **Run workflow**.
4. Quand tout est vert, ouvrez l’exécution et téléchargez les fichiers sous **Artifacts**.

L’APK est une version **de test** : pour installer une nouvelle version, il faudra souvent
désinstaller l’ancienne, ce qui efface les données. Sauvegardez avant.

## .exe sur votre ordinateur (autre méthode)
    npm run exe
Le fichier est dans `release`.

## Application web
    npm run build
Puis mettez le dossier `dist` en ligne sur Cloudflare Pages (envoi direct de fichiers).

## À ne jamais partager
`outils/cle-privee.json`
