# MaxiMind — site vitrine

Site une page de l'agence MaxiMind (Dakar) : agence créative, neuromarketing et MaxiMind Académie.
HTML, CSS et JavaScript purs, sans dépendance ni étape de build.

## Voir le site en local

Ouvrez `index.html` dans un navigateur, ou lancez un petit serveur :

```bash
python3 -m http.server 8000
```

puis allez sur http://localhost:8000.

## À compléter avant la mise en ligne

1. **Numéro WhatsApp** : dans `js/main.js`, renseignez `CONFIG.whatsapp` (format international sans `+`, ex. `221771234567`). Tous les boutons et le formulaire de contact envoient un message WhatsApp prérempli.
2. **Réseaux sociaux** : remplacez les liens `href="#"` du pied de page (Facebook, Instagram, LinkedIn, TikTok) dans `index.html`.
3. **Créations** : deux visuels de la galerie contiennent encore les mentions `[VOTRE NUMÉRO]` et `[ADRESSE DE LA SALLE]`. Remplacez les fichiers dans `assets/img/` quand les versions finales existent.

## Structure

```
index.html          page unique
css/styles.css      styles, thème « Soleil de Dakar » en fin de fichier (violet #6C4CF5, orange action #FF6B2C, turquoise #00C2A8, jaune #FFC93C, fond #FFFBF5)
js/main.js          interactions (studio IA, comparateur, quiz, compte à rebours, galerie…)
assets/img/         visuels de la marque (WebP)
assets/favicon.svg  icône
```

## Mise en ligne

Le site est statique : il peut être hébergé gratuitement sur GitHub Pages, Netlify ou Vercel.
