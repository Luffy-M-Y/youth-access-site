# Ajouter une actualité

1. Ouvrez `data/actualites.json`.
2. Copiez un bloc `{ ... }` existant et collez-le en haut de la liste (n'oubliez pas la virgule entre deux blocs).
3. Changez `id` (court, sans espace ni accent, unique), `date` (AAAA-MM-JJ), `categorie` (Nouvelles offres, Communiqués, Événements ou Actualités), `titre`, `extrait` et `contenu` (un texte par paragraphe).
4. `image` est facultative : mettez le chemin d'une image du dossier `img/`, ou supprimez la ligne.
5. Enregistrez, puis `git add`, `git commit` et `git push` : l'article apparaît sur le site, trié par date.
