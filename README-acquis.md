# Ajouter ou modifier une localité (menu « Nos acquis »)

Tout se trouve dans un seul fichier : `data/acquis.json`. Le repère sur la carte, la carte de la localité et sa page (`localite.html?id=...`) se créent tout seuls.

## Ajouter une localité

Copiez un bloc existant entre `{` et `}`, collez-le après le dernier (séparé par une virgule), puis modifiez :

| Champ | Rôle |
|---|---|
| `id` | Identifiant court, sans accent ni espace (ex. `bobo-dioulasso`). Sert dans l'adresse de la page. |
| `nom` | Nom affiché (ex. `Bobo-Dioulasso`). |
| `region` | Ligne sous le nom (province, événement...). |
| `badge` | Petite étiquette (ex. `Depuis 2025`, `SEREME`). |
| `couleur` | `orange` ou `bleu`. |
| `lat`, `lon` | Coordonnées GPS (Google Maps : clic droit sur le lieu). Placent le repère sur la carte. |
| `jeunes` | Nombre de jeunes (un nombre, sans guillemets). |
| `suivi` | `accompagnés` (suivis dans la durée) ou `approchés` (rencontrés ponctuellement). Les totaux de la page en dépendent : ne jamais présenter des jeunes approchés comme accompagnés. |
| `duree` | Durée sur place (ex. `2 semaines`). |
| `resume` | Une ou deux phrases : c'est le texte qui apparaît au survol. |
| `fond` | Image d'arrière-plan floutée (facultatif). |
| `intro` | Le paragraphe d'ouverture de la page. |
| `partenaire` | Nom du partenaire, ou `""` s'il n'y en a pas. |
| `partenaireLogo` | Chemin du logo du partenaire (facultatif, ex. `img/partenaires/cibf.webp`). |
| `experience` | Liste de paragraphes : l'expérience avec les jeunes. |
| `services` | Liste de `{ "titre": ..., "texte": ... }` : les services rendus. |
| `formations` | Liste des formations ou activités. |
| `photos` | Liste de `{ "src": "img/acquis/saaba-1.webp", "legende": "..." }`. |
| `videos` | Liste de `{ "src": "videos/saaba-1.mp4", "poster": "img/acquis/saaba-video.webp", "titre": "..." }` ou `{ "youtube": "ID_DE_LA_VIDEO", "titre": "..." }`. |

Tant que `photos` ou `videos` sont vides (`[]`), la page affiche « Les photos arrivent bientôt ».

## Conseils

- Photos : rangez-les dans `img/acquis/`, au format `.webp`, environ 1600 px de large.
- Vidéos : préférez YouTube (gratuit, ne ralentit pas le site). Un fichier `.mp4` doit rester court et léger (moins de 20 Mo).
- Un oubli de virgule ou de guillemet casse tout le fichier : vérifiez-le sur https://jsonlint.com avant d'envoyer.
- Ajoutez la nouvelle page dans `sitemap.xml` : `localite.html?id=VOTRE-ID`.
