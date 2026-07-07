# Le Fil — application web « renouer contact »

Application web autonome (un seul fichier HTML, aucune dépendance, aucun serveur) pour garder le lien avec les personnes de son carnet d'adresses :

- **Import contacts** : fichier vCard (`.vcf`) exporté depuis le téléphone (iOS, Android, Google Contacts)
- **LinkedIn** : import du CSV officiel « Connections » de LinkedIn, ou URL de profil saisie par contact
- **Fréquence par contact** : 15 / 30 / 60 / 90 / 180 / 365 jours, modifiable en ligne
- **À recontacter** : liste triée par retard, boutons Appeler (tel:), LinkedIn, ✓ Contacté
- **Données locales** : tout est stocké dans le `localStorage` du navigateur ; bouton d'export JSON pour sauvegarde

## Utilisation

Ouvrir `index.html` dans un navigateur (téléphone ou ordinateur). Le fichier est aussi publiable tel quel comme page statique (GitHub Pages, Netlify, etc.).

Note : le fichier est écrit comme un fragment (pas de `<html>`/`<head>`) pour être compatible avec l'hébergement d'artifacts Claude ; les navigateurs l'affichent correctement tel quel.
