# Le coffre à jouets

Application pour savoir quels jouets on a, où ils sont rangés, et lesquels ressortir. Pensée pour le téléphone uniquement.

- **Bacs** : chaque bac avec son contenu ; toucher un bac montre ses jouets.
- **Jouets** : photo, catégorie, bac, état (sorti, en réserve, prêté, à donner), âge, remarques, préféré ; recherche et filtres.
- **Ajout en photos** : plusieurs photos d'un coup, un jouet par photo, à nommer ensuite.
- **Rotation** : propose d'échanger les jouets sortis depuis longtemps avec ceux de la réserve ; récapitulatif des jouets à vendre et vendus.
- **Vente** : annonce Vinted préparée (titre, description, état, prix, photo) à coller dans Vinted, lien de l'annonce, suivi des ventes.
  Vinted n'ouvre pas son API aux particuliers : rien n'est publié automatiquement.

## Technique

`index.html` et `app.js`, sans dépendance ni compilation. Prévue pour GitHub Pages
(https://charlielenoir1.github.io/coffre-a-jouets/) et installable sur l'écran d'accueil ; `sw.js` la fait marcher hors ligne.

Les données et photos restent dans le navigateur du téléphone (IndexedDB), jamais dans ce dépôt.
Le prénom demandé à l'ouverture reste lui aussi sur le téléphone.
« Nom du coffre et sauvegarde » crée un fichier à garder ou à transférer vers un autre téléphone.

À chaque modification de `app.js`, lancer `./version.sh` : il met à jour le numéro dans `index.html`,
sans quoi un téléphone peut charger la nouvelle page avec l'ancien script.

Pour l'essayer : `python3 -m http.server`, puis http://localhost:8000.

`app.js` sait aussi fonctionner comme artefact Claude (capacités `db` et `assets`), avec des données séparées.
