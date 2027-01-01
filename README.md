# Le coffre à jouets

Application pour savoir quels jouets on a, où ils sont rangés, et lesquels ressortir.

- **Étagère** : chaque bac avec son contenu ; toucher un bac montre ses jouets.
- **Jouets** : photo, catégorie, bac, état (sorti, en réserve, prêté, à donner), âge, remarques, préféré ; recherche et filtres.
- **Ajout en photos** : plusieurs photos d'un coup, un jouet par photo, à nommer ensuite.
- **Rotation** : propose d'échanger les jouets sortis depuis longtemps avec ceux de la réserve.

## Technique

`index.html` et `app.js`, sans dépendance ni compilation.

- Publiée comme artefact Claude (capacités `db` et `assets`) : données et photos sur le compte, accessibles depuis tous ses appareils.
- Ouverte ailleurs : données dans IndexedDB, donc dans ce navigateur seulement.
  Pour l'essayer : `python3 -m http.server`, puis http://localhost:8000.

Les deux modes ne partagent pas leurs données. Collections : `bins` et `toys`.
