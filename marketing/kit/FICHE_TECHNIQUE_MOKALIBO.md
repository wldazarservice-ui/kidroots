# Mokalibo — Fiche technique

**L'histoire du monde, racontée aux enfants.**
Application web éducative (4-12 ans) pour découvrir l'histoire des 195 pays du monde : histoires vraies lues à voix haute, quiz, jeux et passeport à tamponner.
🌐 https://mokalibo.com · Conçue et développée par Walid Azar (Wittlich, Allemagne), 2026

---

## Le projet en bref

| | |
| --- | --- |
| Type | Application web progressive (PWA), installable sur téléphone, tablette et ordinateur, sans store |
| Public | Enfants de 4 à 12 ans, parents, enseignants et écoles |
| Lancement | Octobre 2026 (développement depuis avril 2026) |
| Modèle | Freemium + abonnement Formule Famille, Formule Enseignant, licence École |
| Langues | Français, anglais, allemand, portugais, arabe (avec mise en page de droite à gauche), bambara |
| Engagement | 5 % de chaque abonnement reversés à la protection de l'enfance |

## Contenu

- **195 pays** sur 5 continents, chacun avec un enfant guide du pays
- **Plus de 1 000 chapitres** et plus de 3 500 histoires vraies, datées et vérifiées
- **3 niveaux de lecture** : Petit explorateur (4-5 ans), Explorateur (6-7 ans), Grand explorateur (8-12 ans, histoires longues)
- Un **quiz** à chaque chapitre, un **tampon de passeport** par pays terminé, des **badges**
- **Jeux** : chasse au trésor sur une carte du monde interactive, « Qui habite où ? » (animaux), énigmes des monuments, Memory des drapeaux (seul ou **à deux joueurs**)
- **Fiches pédagogiques** PDF gratuites pour les enseignants (cycle 3 / 6e)

## Fonctionnalités clés

- **Voix off** : lecture à voix haute de toutes les histoires et questions, dans la langue choisie, avec sélection automatique de la voix la plus naturelle de l'appareil
- **Essai sans compte** : l'enfant joue un chapitre complet avant que le parent crée son compte ; la progression est transférée
- **Comptes famille** : jusqu'à 5 enfants et 5 appareils, chacun avec sa progression synchronisée
- **Reprise de lecture** : l'app retient la page exacte où l'enfant s'est arrêté
- **Mode voyage (hors-ligne)** : téléchargement des pays et des jeux pour jouer sans réseau
- **Espace parents** protégé par un calcul : statistiques (temps, pays explorés), temps d'écran réglable, abonnement, appareils, réglages
- **Musique de fond** originale avec volume réglable par l'enfant
- **Cartes cadeaux** « Offrir Mokalibo » avec code et carte à imprimer
- **Parrainage** : un mois offert au parrain et au filleul
- **E-mails automatiques** : bienvenue, fin d'essai, bilan hebdomadaire des enfants (avec accord RGPD et désinscription en 1 clic)

## Architecture technique

| Couche | Technologies |
| --- | --- |
| Front-end | React 18, Vite, Tailwind CSS, JavaScript, chargement à la demande des écrans et des pays (code splitting) |
| Application | PWA (manifest, installation, hors-ligne), cache local Firestore |
| Back-end | Netlify Functions (serverless, 19 fonctions) : paiement, abonnements, webhooks, comptes, e-mails planifiés, suivi anonyme, tableau de bord |
| Base de données | Firebase Firestore, règles de sécurité strictes (chaque parent ne lit que ses données ; les champs d'abonnement ne sont modifiables que par le serveur) |
| Authentification | Firebase Auth : e-mail + mot de passe, Google, vérification d'adresse |
| Paiement | Stripe : abonnements mensuels/annuels, essai gratuit 3 jours (anti-abus par carte), portail client, factures, cartes cadeaux, codes de parrainage |
| E-mails | Resend (envoi transactionnel), domaine mokalibo.com |
| Traduction | Traduction automatique du contenu avec cache local, corrections manuelles |
| Voix | Web Speech API (synthèse vocale de l'appareil), lecture phrase par phrase |
| Hébergement | Netlify (déploiement continu depuis GitHub), domaine et HTTPS |
| SEO | Pages par pays et par langue générées au build, sitemap, balises Open Graph localisées |

## Qualité, sécurité et conformité

- **RGPD** : aucune publicité, aucun traceur publicitaire, statistiques anonymes uniquement, données hébergées en Europe, suppression du compte en libre-service
- **Droit allemand** : mentions légales, CGV, politique de confidentialité générées automatiquement (FR/DE), bouton de résiliation en ligne (§ 312k BGB)
- **Protection des enfants** : le compte est toujours créé et contrôlé par un parent ; espace parents verrouillé
- **Accessibilité** : textes lus à voix haute pour les enfants qui ne lisent pas encore, gros boutons, contrastes, mode « mouvement réduit »
- **Fiabilité** : remontée automatique des erreurs, tests au build, rechargement automatique après une mise à jour

## Outils internes

- **Tableau de bord propriétaire** : entonnoir de conversion complet (visites → essai → compte → offre → paiement), abonnés, sources de trafic, demandes des écoles, messages du support, erreurs
- **Production marketing automatisée** : génération des visuels Instagram, des Reels et de la série animée **« Moka & Libo »** (animation et sons créés par code, rendu vidéo automatique)

## En chiffres

| | |
| --- | --- |
| Pays | 195 |
| Chapitres | 1 000+ |
| Langues | 6 |
| Écrans et composants | ~60 |
| Fonctions serveur | 19 |
| Versions mises en ligne | 200+ |
