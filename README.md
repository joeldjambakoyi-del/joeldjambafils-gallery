# Galerie officielle — Mr. Joël Djamba Fils

Site GitHub Pages avec Supabase (authentification, base de données et stockage).

## Déploiement
1. Créer le dépôt public `joeldjambafils-gallery` sur `joeldjambafils-cloud`.
2. Envoyer le contenu de ce dossier à la racine du dépôt.
3. GitHub → Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.
4. Adresse prévue : https://joeldjambafils-cloud.github.io/joeldjambafils-gallery/

## Supabase
- URL du projet déjà configurée dans `config.js`.
- Clé publishable déjà configurée. Ne jamais ajouter une clé `sb_secret_` au code.
- Bucket utilisé : `gallery-media`.
- Les comptes doivent être présents dans `public.gallery_admins`.

## Fonctions
- Écran d'accueil de 4 secondes, bouton après 3 secondes et textes de motivation alternés.
- Trois images d'arrière-plan avec transition toutes les 5 secondes.
- Cinq images d'accueil intégrées par URL RAW GitHub.
- Galerie dynamique, archives, administration avec connexion, ajout et suppression.
- Présentation personnelle, liens vers les plateformes, WhatsApp et e-mail.

## Sécurité et SEO
Le bucket `gallery-media` est public selon la configuration initiale. Les fichiers qu'on y dépose peuvent être accessibles par URL même si leur ligne est dépubliée. Ne pas y placer de fichiers confidentiels. Les métadonnées, données structurées Person et textes alternatifs aident au référencement, mais Google ne garantit jamais l'indexation. Les médias ajoutés depuis l'administration sont chargés dynamiquement; pour un référencement d'images plus robuste, il faudra ensuite générer des pages HTML individuelles et un sitemap d'images actualisé à chaque publication.
