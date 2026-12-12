# Cahier des charges - SENBibliotheque

## 1. Objet du document

Ce document decrit l'etat actuel de SENBibliotheque et propose une feuille de route pour ses prochaines evolutions. Il distingue les fonctionnalites deja presentes dans la version de test des idees qui restent a concevoir et a developper.

## 2. Presentation du projet

SENBibliotheque est une application web de gestion d'une bibliotheque. Elle permet au public de consulter un catalogue, aux lecteurs de gerer leurs emprunts et aux administrateurs de gerer les livres, les utilisateurs et le suivi des emprunts.

### Objectifs

- Centraliser le catalogue et les informations sur les livres.
- Permettre aux lecteurs de consulter la disponibilite et d'effectuer des emprunts.
- Donner a l'administration des outils de gestion et de suivi.
- Faire evoluer progressivement la plateforme vers la lecture numerique, si les droits de diffusion le permettent.

## 3. Utilisateurs et roles

### Visiteur

- Parcourir le catalogue public.
- Rechercher et filtrer les livres.
- Consulter la fiche d'un livre.
- Se connecter ou creer un compte pour emprunter.

### Lecteur connecte

- Emprunter un livre disponible apres acceptation des conditions.
- Consulter ses emprunts en cours et son historique.
- Signaler le retour d'un livre depuis son espace emprunts.
- Consulter son profil et les indicateurs de ses emprunts.

### Administrateur

- Ajouter ou supprimer des fiches de livres.
- Consulter la liste des utilisateurs et supprimer un compte non administrateur.
- Consulter les emprunts et les indicateurs de gestion.

## 4. Fonctionnalites deja presentes dans la version de test

### 4.1 Comptes et authentification

- Inscription avec nom, adresse e-mail et mot de passe.
- Connexion et deconnexion.
- Connexion automatique apres une inscription reussie.
- Demande de reinitialisation du mot de passe par e-mail.
- Envoi d'un message de bienvenue lors de l'inscription, si le service de messagerie est configure.
- Gestion de l'acces aux pages selon le role lecteur ou administrateur.

### 4.2 Catalogue des livres

- Affichage des livres dans une grille ou une liste.
- Recherche par titre ou auteur.
- Filtres par genre, disponibilite et intervalle d'annees.
- Tri par date d'ajout, titre ou annee.
- Affichage de la couverture lorsqu'une URL d'image est fournie.
- Fiche detaillee avec titre, auteur, genre, annee, stock et disponibilite.

### 4.3 Gestion des livres par l'administration

- Creation d'une fiche avec titre, auteur, genre, annee, stock et URL d'image facultative.
- Suppression d'une fiche.
- Affichage du stock et du statut de disponibilite dans la liste d'administration.

La version actuelle ne propose pas encore la modification d'une fiche existante ni l'ajustement manuel du stock.

### 4.4 Emprunts

- Emprunt reserve aux utilisateurs connectes.
- Presentation des conditions avant confirmation.
- Duree indiquee dans l'interface : 15 jours.
- Mise a jour du stock et de la disponibilite lors d'un emprunt.
- Consultation des emprunts en cours, en retard et retournes.
- Signalement du retour d'un livre depuis l'espace « Mes emprunts ».
- Affichage des dates d'emprunt, de retour prevu et, si disponible, de retour effectif.

Les conditions affichent egalement un renouvellement possible une fois et une penalite de retard. Le parcours et les regles associes doivent etre verifies et clarifies avant de considerer ces deux points comme entierement pris en charge.

### 4.5 Profil et administration

- Profil lecteur avec informations de compte et resume des emprunts.
- Tableau de bord avec statistiques de livres et, pour l'administration, des indicateurs de gestion.
- Interface d'administration avec les sections livres, utilisateurs et emprunts.
- Affichage d'informations meteo pour Dakar sur le tableau de bord, lorsque le service externe est disponible.

### 4.6 Interface et identite visuelle

- Interface adaptee aux telephones, tablettes et ordinateurs.
- Mode clair active par defaut pour une nouvelle visite; le choix entre mode clair et mode sombre est memorise sur l'appareil.
- Identite visuelle editoriale avec des tons bleu nuit et or, sur des fonds ivoire en mode clair.
- Catalogue avec un bandeau de presentation, des filtres visibles et un etat explicite lorsqu'aucun livre ne correspond.
- Les couleurs vertes sont reservees aux statuts semantiques tels que la disponibilite et les confirmations.

## 5. Parcours principaux existants

### Emprunter un livre

1. Le visiteur ouvre le catalogue et choisit un livre disponible.
2. S'il n'est pas connecte, il est invite a se connecter.
3. Le lecteur consulte puis accepte les conditions.
4. L'emprunt est enregistre et le stock est actualise.
5. Le lecteur retrouve l'emprunt dans « Mes emprunts ».

### Ajouter un livre

1. Un administrateur ouvre « Administration », puis l'onglet « Livres ».
2. Il choisit « Nouveau livre » et complete les champs.
3. Le livre est enregistre et devient visible dans le catalogue public.

## 6. Environnement actuel

- Frontend React, TypeScript et Vite, publie sur GitHub Pages.
- API NestJS hebergee sur Render.
- Base PostgreSQL de test hebergee sur Render.
- L'environnement disponible est un environnement de test, pas une production.
- La navigation directe ou le rechargement de certaines routes frontend peut provoquer une erreur 404 GitHub Pages ; ce comportement doit etre corrige avant une mise en production.

## 7. Exigences non fonctionnelles

- Les mots de passe doivent rester haches en base et les secrets ne doivent jamais etre exposes dans le frontend ou dans le depot.
- Les acces administrateur doivent etre controles par l'API, et pas seulement en masquant des boutons dans l'interface.
- Les operations d'emprunt et de retour doivent garder le stock coherent, meme en cas de demandes simultanees.
- Les erreurs reseau et les echecs de service doivent etre presentes clairement a l'utilisateur.
- Les donnees de test et de production doivent rester separees.
- Les pages doivent rester utilisables sur telephone, tablette et ordinateur.
- Les interfaces claire et sombre doivent conserver une bonne lisibilite et une identite visuelle coherente.
- Les donnees personnelles doivent etre limitees a ce qui est necessaire et protegees.

## 8. Evolutions recommandees

### Priorite 1 - Fiabiliser la gestion du catalogue

- Modifier une fiche de livre existante.
- Augmenter ou diminuer le stock sans creer une nouvelle fiche.
- Ajouter un ISBN, un resume, un editeur, une langue et une localisation physique.
- Verifier les doublons, notamment par ISBN et par titre/auteur.
- Gerer les genres depuis l'administration au lieu d'une liste fixe.
- Ajouter une confirmation et un retour d'erreur visible pour les actions sensibles.

### Priorite 2 - Ameliorer les emprunts

- Permettre a l'administration d'enregistrer un retour physique et de corriger un emprunt.
- Definir et appliquer clairement les limites d'emprunt par lecteur.
- Implementer le renouvellement annonce dans les conditions, avec une seule prolongation si cette regle est retenue.
- Ajouter une reservation ou une liste d'attente quand tous les exemplaires sont empruntes.
- Envoyer des rappels avant l'echeance et des notifications de retard.
- Clarifier le calcul, l'affichage et la gestion des penalites avant leur mise en application.

### Priorite 3 - Lecture numerique

- Ajouter un fichier PDF ou EPUB a une fiche de livre.
- Ajouter un lecteur integre et une gestion des droits d'acces.
- Limiter l'acces aux lecteurs autorises et proteger les fichiers contre les acces publics non souhaites.
- Ne proposer que des livres numeriques dont la bibliotheque detient les droits de diffusion, des oeuvres du domaine public ou des contenus sous licence compatible.
- Definir les limites de telechargement, la duree d'acces et les regles de pret numerique.

### Priorite 4 - Ameliorations de l'experience

- Corriger les routes afin que le rechargement direct d'une page fonctionne sur GitHub Pages.
- Ajouter la pagination et des filtres plus precis.
- Permettre de marquer des livres comme favoris ou de creer une liste de souhaits.
- Ajouter une recherche par ISBN et un import/export CSV pour le catalogue.
- Ameliorer l'accessibilite, les messages d'erreur et les etats de chargement.

### Priorite 5 - Administration et exploitation

- Ajouter des journaux d'audit pour les changements de stock, les suppressions et les actions administratives.
- Ajouter des exports de rapports d'emprunts et de retards.
- Mettre en place des sauvegardes et une procedure de restauration de PostgreSQL.
- Remplacer la synchronisation automatique du schema par des migrations controlees avant toute production.
- Ajouter des tests automatises pour l'inscription, les roles, les emprunts, les retours et le calcul du stock.

## 9. Criteres d'acceptation a conserver

- Un visiteur peut consulter le catalogue sans compte.
- Seul un lecteur connecte peut demander un emprunt.
- Un livre indisponible ne peut pas etre emprunte.
- Un emprunt confirme diminue le stock d'un exemplaire et un retour le restaure.
- Un lecteur ne voit que ses propres emprunts.
- Un administrateur peut gerer les fiches et consulter les informations d'administration.
- Une fiche creee par l'administration apparait dans le catalogue public.
- Le mode clair est le mode initial pour une nouvelle visite et le choix de theme reste memorise.
- Les secrets et mots de passe ne sont pas exposes dans les reponses de l'API, les fichiers versionnes ou l'interface.
- Les fonctions de lecture numerique ne sont activees qu'apres validation des droits de diffusion.

## 10. Hors perimetre actuel

- La lecture des livres dans l'application.
- Le televersement et le stockage de fichiers PDF ou EPUB.
- La modification d'une fiche de livre et la gestion manuelle du stock.
- Les reservations et la liste d'attente.
- Le paiement ou le recouvrement automatise des penalites.
- Le deploiement en production et la gestion de donnees reelles.
