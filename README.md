# MaxiMind — site vitrine

Site de l'agence MaxiMind (Dakar) en 4 pages, chacune avec un seul objectif :

| Page | Fichier | Objectif |
|---|---|---|
| Accueil | `index.html` | Impressionner : orbite des créations, roue du portfolio, démonstration Plaire ≠ Vendre |
| Agence | `agence.html` | Convaincre : expertises animées, eye-tracking, Studio IA, tarifs |
| Académie | `academie.html` | Faire réserver la formation IA du 9 janvier |
| Contact | `contact.html` | Recevoir le message WhatsApp (besoin prérempli via `?offre=`) |
HTML, CSS et JavaScript purs, sans dépendance ni étape de build.

## Voir le site en local

Ouvrez `index.html` dans un navigateur, ou lancez un petit serveur :

```bash
python3 -m http.server 8000
```

puis allez sur http://localhost:8000.

## À compléter avant la mise en ligne

1. **Numéro WhatsApp** : dans `js/main.js`, renseignez `CONFIG.whatsapp` (format international sans `+`, ex. `221771234567`). Tous les boutons et le formulaire de contact envoient un message WhatsApp prérempli.
2. **Réseaux sociaux** : remplacez les liens `href="#"` du pied de page (Facebook, Instagram, LinkedIn, TikTok) dans les 4 pages.

## Structure

```
index.html, agence.html, academie.html, contact.html
css/styles.css      styles, thème « Soleil de Dakar » en fin de fichier (violet #6C4CF5, orange action #FF6B2C, turquoise #00C2A8, jaune #FFC93C, fond #FFFBF5)
js/main.js          interactions, chaque bloc ne s'active que si sa section est présente
js/vendor/          GSAP, ScrollTrigger et Lenis (défilement fluide), hébergés localement
assets/img/         visuels de la marque (WebP)
assets/favicon.svg  icône
```

## Mise en ligne

Le site est statique : il peut être hébergé gratuitement sur GitHub Pages, Netlify ou Vercel.
