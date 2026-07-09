# Le Fil 📞

**Gardez le lien avec ceux qui comptent.** Le Fil vous rappelle qui recontacter et quand — pour ne plus laisser filer les mois sans nouvelles des gens qu'on aime.

**➡️ Utiliser l'application : https://reg10000.github.io/lefil/**

## Fonctionnalités

- **Import du carnet d'adresses** du téléphone (fichier `.vcf` — iOS, Android, Google Contacts)
- **Import des connexions LinkedIn** (export CSV officiel) et lien de profil par contact
- **Fréquence de rappel par contact** : libre, de 1 jour à 10 ans, et **rappel programmable à une date précise**
- **Codes couleurs** : ambre = en retard, rouge = très en retard ; catégories Famille / Amis / Pro / Réseau avec filtres
- **Motif de rappel et sujet de la dernière discussion** pour reprendre la conversation naturellement
- **Anniversaires** : importés du carnet d'adresses, signalés le jour J et 7 jours avant
- **Recherche** dans la liste et dans l'import, **glisser-déposer** des fichiers, guide d'export intégré
- **Sauvegarde** : export et import JSON de sa liste (changement d'appareil)
- **Calendrier** : export .ics des échéances et anniversaires — les notifications natives du téléphone prennent le relais
- **Brouillons intelligents** : 2-3 propositions de message par contact (anniversaire, dernier sujet, motif ; tutoiement ou vouvoiement selon la catégorie) — un tap ouvre WhatsApp/SMS prêt à envoyer
- **Journal automatique** : après un appel ou un message lancé depuis l'app, elle demande au retour « Vous avez échangé ? » et remplit le journal
- **Ma semaine** : au-delà de 3 contacts en retard, l'app met en avant les 3 priorités et replie le reste
- **Écran de bienvenue** au premier lancement, avec l'aide à l'installation iPhone/Android
- **Journal de la relation** : historique des contacts (date + sujet) sur chaque fiche
- **4 thèmes de couleurs** au choix (vert, corail, indigo, océan), clair et sombre
- **Actions en un tap** : appeler, ouvrir WhatsApp, ouvrir LinkedIn, marquer comme contacté
- **Installable** (PWA) : « Ajouter à l'écran d'accueil » et utilisable hors connexion

## Confidentialité

Vos données restent **dans votre navigateur** (localStorage). Aucun compte, aucun serveur, rien ne quitte votre appareil. Un bouton d'export permet de sauvegarder sa liste en JSON.

## Développement

Application en un seul fichier (`index.html`), sans dépendance ni build. `sw.js` et `manifest.webmanifest` fournissent le mode hors-ligne et l'installation.
