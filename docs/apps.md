# CAHIER DES CHARGES FONCTIONNEL ET TECHNIQUE
# APPLICATION DE GESTION ET DE FACTURATION D'UN PARKING

**Version :** 2.0  
**Date :** 14 décembre 2026  
**Statut :** Spécifications consolidées  
**Type de produit :** Application Web Progressive (PWA)  
**Approche UX :** Mobile First / Responsive Design  
**Devise :** Franc CFA (XOF)  
**Tarification :** 2 000 FCFA par période de 24 heures commencée  
**Utilisateurs :** Administrateurs, responsables et agents de parking  
**Mode de fonctionnement :** Connecté, multi-utilisateurs et hors connexion avec synchronisation différée.

---

# 1. PRÉSENTATION GÉNÉRALE DU PROJET

## 1.1. Contexte

Le projet consiste à concevoir et développer une application numérique destinée à automatiser la gestion quotidienne d'un parking.

Le parking applique un tarif forfaitaire de 2 000 FCFA par période de 24 heures commencée.

La gestion doit permettre de suivre individuellement chaque véhicule, depuis son arrivée jusqu'à son départ.

Le système devra notamment enregistrer les entrées, chronométrer les durées de stationnement, calculer automatiquement les montants dus, enregistrer les paiements et générer un ticket numérique à la sortie de chaque véhicule.

L'application sera utilisée par plusieurs agents à partir de différents appareils : smartphones, tablettes et ordinateurs.

Toutes les données devront être centralisées afin que chaque agent autorisé puisse accéder aux informations actualisées du parking.

L'application devra également pouvoir fonctionner temporairement sans connexion Internet, en conservant les opérations localement avant leur synchronisation avec le serveur.

## 1.2. Problématique

La gestion manuelle d'un parking peut entraîner plusieurs difficultés :

- Difficulté à connaître précisément les véhicules présents.
- Risque d'oubli lors de l'enregistrement des entrées.
- Erreurs dans le calcul des durées.
- Erreurs de facturation.
- Difficulté à retrouver les informations d'un véhicule.
- Manque de traçabilité des encaissements.
- Difficulté à contrôler les opérations réalisées par les agents.
- Risque de perte des informations.
- Difficulté à établir les recettes journalières et mensuelles.
- Absence de justificatif numérique normalisé pour les clients.

L'application doit apporter une solution centralisée, fiable et simple d'utilisation à ces différentes problématiques.

## 1.3. Objectif général

Développer une application Web progressive permettant de gérer intégralement les opérations d'un parking, avec un suivi automatique des stationnements, une facturation fiable et une traçabilité complète des entrées, sorties et paiements.

## 1.4. Objectifs spécifiques

L'application devra permettre de :

1. Enregistrer rapidement chaque véhicule entrant.
2. Identifier chaque stationnement par une référence unique.
3. Enregistrer automatiquement l'heure et la date d'entrée.
4. Suivre la durée de présence des véhicules en temps réel.
5. Calculer automatiquement le montant estimé du stationnement.
6. Retrouver rapidement un véhicule à partir de son immatriculation.
7. Enregistrer les sorties et les paiements.
8. Accepter les paiements en espèces et par Mobile Money.
9. Générer automatiquement un ticket numérique à chaque sortie validée.
10. Consulter l'historique complet des stationnements.
11. Produire des rapports financiers.
12. Contrôler les opérations effectuées par chaque agent.
13. Permettre à plusieurs utilisateurs de travailler simultanément.
14. Garantir un fonctionnement dégradé en cas d'interruption Internet.
15. Proposer une expérience utilisateur adaptée aux smartphones, tablettes et ordinateurs.

## 1.5. Principes fondamentaux du produit

Le développement devra respecter les principes suivants :

**Simplicité opérationnelle :** les entrées et les sorties doivent nécessiter le minimum d'interactions.

**Fiabilité financière :** aucun montant ne doit être calculé manuellement par les agents.

**Traçabilité :** chaque opération doit être associée à un utilisateur et à une date.

**Centralisation :** les données doivent être partagées entre les appareils.

**Résilience :** une interruption temporaire d'Internet ne doit pas provoquer la perte des opérations.

**Mobile First :** l'expérience mobile doit être conçue en priorité, sans négliger les écrans larges.

**Sécurité :** les utilisateurs ne doivent accéder qu'aux fonctionnalités autorisées par leur rôle.

---

# 2. PÉRIMÈTRE FONCTIONNEL

## 2.1. Fonctionnalités incluses dans le projet

Le périmètre comprend :

- Authentification et gestion des sessions.
- Gestion des utilisateurs et des rôles.
- Tableau de bord opérationnel.
- Enregistrement des entrées.
- Gestion des informations des véhicules.
- Suivi des véhicules présents.
- Chronométrage des stationnements.
- Calcul automatique des tarifs.
- Gestion des sorties.
- Enregistrement des paiements.
- Paiements en espèces et Mobile Money.
- Génération des tickets numériques.
- Vérification des tickets par QR code.
- Historique des stationnements.
- Gestion des transactions.
- Rapports et statistiques.
- Gestion des paramètres du parking.
- Journalisation des opérations.
- Application PWA installable.
- Interface responsive Mobile First.
- Utilisation simultanée sur plusieurs appareils.
- Fonctionnement hors connexion avec file d'attente.
- Synchronisation automatique au retour d'Internet.

## 2.2. Fonctionnalités exclues du MVP

Les fonctionnalités suivantes ne sont pas prévues dans la première version :

- Reconnaissance automatique des plaques d'immatriculation.
- Photographie des véhicules.
- Caméras de surveillance intégrées à l'application.
- Gestion des emplacements individuels.
- Gestion de la capacité maximale du parking.
- Réservation préalable des places.
- Abonnements mensuels.
- Gestion de plusieurs parkings.
- Intégration directe aux API des opérateurs Mobile Money.
- Comptabilité avancée.
- Application mobile native Android ou iOS distincte de la PWA.

Ces fonctionnalités pourront faire l'objet de versions ultérieures.

---

# 3. RÈGLES DE GESTION DU PARKING

Cette section définit les règles métier qui devront être respectées par toutes les interfaces et tous les services de l'application.

## 3.1. Tarification

Le tarif est fixé à :

**2 000 FCFA par période de 24 heures commencée.**

La facturation est effectuée à partir de l'heure exacte d'entrée du véhicule.

Il ne s'agit pas d'une facturation par journée calendaire.

Toute nouvelle période de 24 heures commencée entraîne une facturation supplémentaire de 2 000 FCFA.

### Formule de calcul

Durée totale = Heure de sortie - Heure d'entrée.

Nombre de périodes facturables :

`MAX(1, CEILING(Durée totale en secondes / 86 400))`

Montant :

`Nombre de périodes facturables × 2 000 FCFA`

Le calcul doit être réalisé côté serveur et reproduit côté interface uniquement pour l'affichage indicatif.

### Exemples de facturation

| Durée réelle | Périodes facturées | Montant |
|---|---:|---:|
| 1 heure | 1 | 2 000 F |
| 12 heures | 1 | 2 000 F |
| 23 h 59 min | 1 | 2 000 F |
| 24 heures exactement | 1 | 2 000 F |
| 24 h 01 min | 2 | 4 000 F |
| 36 heures | 2 | 4 000 F |
| 48 heures exactement | 2 | 4 000 F |
| 49 heures | 3 | 6 000 F |
| 72 heures exactement | 3 | 6 000 F |
| 73 heures | 4 | 8 000 F |

### Règles complémentaires

- Toute durée positive est facturée au minimum 2 000 FCFA.
- Une durée égale à un multiple exact de 24 heures ne déclenche pas de période supplémentaire.
- Le calcul doit être effectué à la seconde.
- Les arrondis d'affichage ne doivent pas modifier le montant réel.
- Le montant est exprimé en nombre entier de FCFA.
- Les heures d'entrée et de sortie sont enregistrées avec leur précision temporelle.
- Le tarif appliqué doit être conservé dans le dossier du stationnement.

## 3.2. Modification des tarifs

Seul l'administrateur peut modifier les tarifs.

Le système doit permettre de configurer :

- Le montant d'une période.
- La durée d'une période.
- La date d'effet du nouveau tarif.

Chaque modification doit être historisée.

Un changement de tarif ne doit jamais modifier rétroactivement le montant d'un stationnement déjà commencé.

Le tarif applicable au moment de l'entrée doit être enregistré comme référence pour ce stationnement.

## 3.3. Gestion des véhicules

L'immatriculation constitue l'identifiant principal de recherche des véhicules.

Les règles suivantes s'appliquent :

- Une immatriculation doit être renseignée pour chaque entrée.
- La casse et les espaces superflus doivent être normalisés.
- Les caractères significatifs de l'immatriculation ne doivent pas être supprimés.
- Un même véhicule peut effectuer plusieurs stationnements successifs.
- Un véhicule ne peut avoir qu'un seul stationnement actif à la fois.
- Un véhicule ayant terminé un stationnement peut revenir ultérieurement.

L'application ne doit pas obliger l'utilisateur à créer une fiche permanente pour chaque véhicule avant de pouvoir enregistrer une entrée.

Les informations du véhicule peuvent être complétées progressivement.

## 3.4. Gestion des places

Le parking ne dispose pas d'une gestion informatisée de capacité ou d'emplacements dans le MVP.

Le système devra simplement afficher le nombre de véhicules actuellement présents.

Aucune limite de stationnement ne sera appliquée automatiquement.

## 3.5. Gestion des entrées

À chaque entrée, l'application doit créer une nouvelle session de stationnement.

Une session représente un passage complet du véhicule dans le parking.

Elle possède :

- Une référence unique.
- Un véhicule associé.
- Une date et une heure d'entrée.
- Un tarif applicable.
- Un agent responsable.
- Un appareil d'enregistrement.
- Un statut de stationnement.

Aucun ticket de sortie définitif n'est généré à l'entrée.

## 3.6. Gestion des sorties

La sortie d'un véhicule doit être réalisée par un agent autorisé.

L'application doit :

1. Identifier le stationnement actif.
2. Enregistrer l'heure de sortie.
3. Calculer la durée.
4. Calculer le nombre de périodes facturables.
5. Déterminer le montant dû.
6. Enregistrer le paiement.
7. Clôturer le stationnement.
8. Générer le ticket numérique.

Une même session ne peut être clôturée qu'une seule fois.

## 3.7. Gestion des paiements

Les moyens de paiement acceptés sont :

**Espèces :**
- Enregistrement du montant reçu.
- Calcul de la monnaie à rendre si nécessaire.
- Confirmation de l'encaissement.

**Mobile Money :**
- Orange Money.
- Wave.
- MTN Money.
- Moov Money.

Pour les paiements Mobile Money, l'agent devra renseigner le montant, l'opérateur et la référence de transaction lorsqu'elle est disponible.

Dans le MVP, l'application n'interroge pas directement les opérateurs pour vérifier automatiquement les transactions.

L'agent confirme la réception effective du paiement avant de valider la sortie.

La simple saisie d'une référence ne constitue pas une preuve automatique de paiement.

### Règle de paiement

Le MVP prévoit le règlement intégral du montant dû en une seule opération.

Les paiements partiels et les paiements combinant plusieurs moyens de règlement ne sont pas inclus dans le parcours standard.

Une éventuelle autorisation de sortie exceptionnelle sans paiement intégral devra être réservée à un responsable habilité, justifiée et historisée.

## 3.8. Gestion du temps

Les dates et heures seront stockées en UTC dans la base de données.

L'affichage sera effectué selon le fuseau horaire :

`Africa/Abidjan`

Le navigateur ne doit pas être considéré comme une source fiable de l'heure définitive.

En fonctionnement connecté, l'heure du serveur constitue la référence.

En fonctionnement hors connexion, l'heure de l'appareil est enregistrée comme heure locale provisoire, puis confrontée aux informations centrales au moment de la synchronisation.

Toute incohérence temporelle importante devra être signalée.

---

# 4. ACTEURS ET GESTION DES DROITS D'ACCÈS

L'application doit proposer trois niveaux fonctionnels.

## 4.1. Administrateur

L'administrateur possède tous les droits sur l'application.

Il peut :

- Accéder à tous les tableaux de bord.
- Enregistrer des véhicules.
- Consulter les véhicules présents.
- Effectuer des sorties.
- Consulter tous les stationnements.
- Consulter toutes les transactions.
- Consulter tous les tickets.
- Créer des utilisateurs.
- Modifier les utilisateurs.
- Désactiver des comptes.
- Attribuer des rôles.
- Configurer le parking.
- Modifier les tarifs.
- Consulter les rapports financiers.
- Effectuer les corrections autorisées.
- Gérer les annulations et remboursements.
- Consulter les journaux d'activité.
- Résoudre les conflits de synchronisation.
- Consulter l'activité de tous les agents.

## 4.2. Responsable / Superviseur

Le responsable possède des droits de supervision.

Il peut :

- Consulter les tableaux de bord.
- Consulter les véhicules présents.
- Consulter les entrées et sorties.
- Consulter les paiements.
- Consulter les tickets.
- Consulter les historiques.
- Consulter les rapports.
- Consulter les statistiques des agents.
- Valider les corrections exceptionnelles.
- Résoudre les conflits de synchronisation.
- Autoriser certaines opérations exceptionnelles.

Il ne peut pas modifier les paramètres critiques réservés à l'administrateur.

## 4.3. Agent de parking

L'agent est chargé des opérations quotidiennes.

Il peut :

- Se connecter.
- Enregistrer une entrée.
- Consulter les véhicules présents.
- Rechercher un véhicule.
- Consulter une session de stationnement.
- Enregistrer une sortie.
- Saisir un paiement.
- Confirmer un encaissement.
- Générer un ticket.
- Consulter son historique d'opérations.

Il ne peut pas :

- Modifier les tarifs.
- Créer des utilisateurs.
- Désactiver d'autres agents.
- Supprimer des transactions.
- Modifier les heures déjà validées.
- Effectuer des remboursements sans autorisation.
- Accéder aux paramètres sensibles.

## 4.4. Matrice synthétique des permissions

| Fonctionnalité | Agent | Responsable | Administrateur |
|---|---|---|---|
| Enregistrer une entrée | Oui | Oui | Oui |
| Consulter les présents | Oui | Oui | Oui |
| Enregistrer une sortie | Oui | Oui | Oui |
| Encaisser un paiement | Oui | Oui | Oui |
| Consulter son historique | Oui | Oui | Oui |
| Consulter tous les historiques | Non | Oui | Oui |
| Consulter les recettes globales | Non | Oui | Oui |
| Gérer les agents | Non | Selon permission | Oui |
| Modifier les tarifs | Non | Non | Oui |
| Gérer les remboursements | Non | Selon permission | Oui |
| Consulter les journaux complets | Non | Oui | Oui |
| Résoudre les conflits | Non | Oui | Oui |

Les contrôles de permissions doivent être réalisés côté backend, et pas uniquement par masquage des menus frontend.

---

# 5. MODULE 1 — AUTHENTIFICATION ET GESTION DES UTILISATEURS

## 5.1. Connexion

L'application doit proposer une page de connexion comportant :

- Identifiant ou adresse e-mail.
- Mot de passe.
- Bouton de connexion.
- Option d'affichage du mot de passe.
- Gestion des erreurs.

Après authentification, l'utilisateur est redirigé vers son espace.

La redirection dépend de ses permissions et de ses préférences d'accueil.

## 5.2. Gestion des sessions

Le système doit prévoir :

- Une session sécurisée.
- Un renouvellement sécurisé de session.
- Une déconnexion explicite.
- Une expiration configurable.
- Une révocation des sessions lorsque nécessaire.

## 5.3. Gestion des utilisateurs

L'administrateur doit disposer d'un espace permettant :

- De consulter les utilisateurs.
- D'ajouter un utilisateur.
- De modifier un utilisateur.
- De désactiver un compte.
- De réinitialiser un mot de passe.
- D'attribuer un rôle.
- De consulter les activités d'un agent.

## 5.4. Historique des connexions

Le système peut conserver :

- La date de connexion.
- La date de déconnexion lorsqu'elle est connue.
- L'appareil utilisé.
- L'adresse IP, lorsqu'elle est disponible.
- Les événements de sécurité.

---

# 6. MODULE 2 — TABLEAU DE BORD

Le tableau de bord constitue l'écran principal de supervision.

Il doit permettre de comprendre rapidement la situation actuelle du parking.

## 6.1. Indicateurs principaux

Le tableau de bord doit afficher :

**Véhicules présents :**
Nombre de sessions de stationnement actuellement actives.

**Entrées du jour :**
Nombre de véhicules enregistrés depuis le début de la journée locale.

**Sorties du jour :**
Nombre de stationnements clôturés durant la journée.

**Recettes du jour :**
Somme des paiements effectivement confirmés pendant la journée.

**Stationnements prolongés :**
Nombre de véhicules présents depuis plus de 24 heures.

**Paiements en attente :**
Nombre de paiements ou d'opérations hors connexion nécessitant une synchronisation ou une résolution.

## 6.2. Informations complémentaires

Le tableau de bord doit présenter :

- Les dernières entrées.
- Les dernières sorties.
- Les dernières transactions.
- Les véhicules présents depuis le plus longtemps.
- Les recettes par moyen de paiement.
- Les opérations en attente de synchronisation.

## 6.3. Actions rapides

Les actions principales doivent être accessibles directement depuis le tableau de bord :

- Nouvelle entrée.
- Voir les véhicules présents.
- Effectuer une sortie.
- Consulter l'historique.

Le bouton « Nouvelle entrée » doit être particulièrement visible.

Un formulaire d'enregistrement rapide pourra être intégré directement au tableau de bord sur les grands écrans.

## 6.4. Actualisation

Les indicateurs doivent être actualisés automatiquement lorsque des opérations sont réalisées depuis d'autres appareils.

La mise à jour doit utiliser les mécanismes temps réel disponibles, avec une actualisation de secours en cas d'interruption de la connexion WebSocket.

## 6.5. Préférences d'accueil

Chaque utilisateur ou appareil pourra choisir son écran de démarrage :

- Tableau de bord.
- Nouvelle entrée.
- Véhicules présents.
- Sortie véhicule.

Cette préférence doit permettre d'adapter l'application au poste occupé.

Par exemple :

- Poste d'entrée : écran Nouvelle entrée.
- Poste de sortie : écran Sortie.
- Poste de supervision : Tableau de bord.

---

# 7. MODULE 3 — ENREGISTREMENT DES ENTRÉES

## 7.1. Objectif

Permettre à un agent d'enregistrer rapidement un véhicule entrant dans le parking.

## 7.2. Formulaire d'entrée

Le formulaire doit comporter les champs suivants :

| Champ | Type | Obligatoire |
|---|---|---|
| Immatriculation | Texte | Oui |
| Type de véhicule | Liste | Oui |
| Marque | Texte | Non |
| Modèle | Texte | Non |
| Couleur | Texte ou liste | Non |
| Observations | Texte | Non |

Les photographies ne sont pas prévues.

## 7.3. Types de véhicules

La liste initiale comprendra :

- Berline.
- SUV / 4x4.
- Pick-up.
- Camionnette.
- Camion.
- Autre.

La liste pourra être administrable ultérieurement.

## 7.4. Contrôles du formulaire

Le système doit vérifier :

- La présence de l'immatriculation.
- La présence du type de véhicule.
- La validité du format saisi selon les règles retenues.
- L'absence de stationnement actif pour cette immatriculation.
- L'autorisation de l'utilisateur.
- La disponibilité du service de création ou, en mode hors connexion, la possibilité de mise en file d'attente.

La normalisation de l'immatriculation doit être effectuée avant les contrôles.

## 7.5. Création du stationnement

À la validation de l'entrée, le système crée une session comprenant :

- Un identifiant technique unique.
- Une référence de stationnement.
- Le véhicule.
- L'immatriculation normalisée.
- La date et l'heure d'entrée.
- Le tarif applicable.
- L'agent d'entrée.
- L'appareil utilisé.
- Le statut de la session.
- Le statut de synchronisation.

Exemple de référence :

`PARK-20261214-0001`

## 7.6. Confirmation

Après validation :

- Un message confirme la création du stationnement.
- Le véhicule apparaît dans la liste des véhicules présents.
- Le chronométrage commence.
- Les autres appareils connectés reçoivent l'information.
- Le formulaire est réinitialisé pour permettre un nouvel enregistrement rapide.

L'application ne doit pas demander au client de procéder à un paiement à l'entrée.

Aucun ticket de sortie définitif n'est généré à cette étape.

## 7.7. Gestion des doublons

Si l'immatriculation possède déjà une session active, l'application doit bloquer la création d'une nouvelle session normale.

Un message explicite doit afficher la référence du stationnement existant.

L'agent peut consulter cette session, mais ne peut pas créer une deuxième entrée pour le même véhicule.

---

# 8. MODULE 4 — SUIVI DES VÉHICULES PRÉSENTS

## 8.1. Objectif

Permettre aux agents de connaître à tout moment l'ensemble des véhicules enregistrés et encore présents dans le parking.

## 8.2. Liste des véhicules

Chaque ligne ou carte doit présenter :

- Immatriculation.
- Marque et modèle, si renseignés.
- Type de véhicule.
- Date et heure d'entrée.
- Durée du stationnement.
- Nombre de périodes de 24 heures commencées.
- Montant estimé.
- Agent d'entrée.
- Statut de synchronisation si nécessaire.

## 8.3. Chronométrage

Le temps écoulé doit être calculé à partir de l'heure d'entrée.

Exemple :

Entrée : 14 décembre 2026 à 08h30.

À 15h30, l'application affiche :

**7 heures de stationnement.**

La durée doit s'actualiser automatiquement sans nécessiter un rechargement complet de la page.

L'interface ne doit pas multiplier inutilement les appels réseau pour mettre à jour les compteurs.

## 8.4. Montant estimé

Le montant affiché doit être actualisé en fonction de la durée écoulée.

Il représente une estimation du montant dû à l'instant de consultation.

Le montant définitif est calculé lors de la validation de la sortie.

## 8.5. Recherche

Une zone de recherche doit permettre de retrouver un véhicule à partir :

- De son immatriculation.
- De sa référence de stationnement.

La recherche par immatriculation doit être accessible immédiatement.

## 8.6. Filtres et tri

L'agent doit pouvoir :

- Trier par heure d'entrée.
- Trier par durée.
- Rechercher une immatriculation.
- Filtrer par type de véhicule.
- Afficher les stationnements les plus anciens.

## 8.7. Détail d'un stationnement

En sélectionnant un véhicule, l'application affiche une fiche comportant :

- Toutes les informations du véhicule.
- La référence du stationnement.
- L'heure d'entrée.
- La durée écoulée.
- Le nombre de périodes commencées.
- Le montant estimé.
- L'agent responsable.
- Le statut de synchronisation.

Cette fiche doit également proposer un accès au processus de sortie pour les agents autorisés.

---

# 9. MODULE 5 — GESTION DES SORTIES

## 9.1. Objectif

Permettre à l'agent de retrouver un véhicule, de calculer automatiquement sa facture et de procéder à sa sortie.

## 9.2. Recherche du véhicule

L'écran de sortie doit afficher une zone de recherche très visible.

L'agent peut saisir :

- L'immatriculation.
- La référence du stationnement.

Si un véhicule possède une session active, ses informations sont affichées.

Si aucune session active n'existe, un message d'information est présenté.

## 9.3. Résumé du stationnement

Avant toute facturation, l'application doit afficher :

- Immatriculation.
- Type de véhicule.
- Marque et modèle.
- Date et heure d'entrée.
- Date et heure de sortie estimée ou confirmée.
- Durée totale.
- Nombre de périodes facturables.
- Tarif unitaire.
- Montant total.

## 9.4. Calcul définitif

Le montant définitif doit être calculé par le backend à partir :

- De l'heure d'entrée enregistrée.
- De l'heure de sortie de référence.
- Du tarif associé au stationnement.

L'application ne doit pas accepter un montant saisi librement par un agent ordinaire.

## 9.5. Confirmation de sortie

Après consultation de la facture, l'agent passe à l'étape de paiement.

La sortie ne doit être considérée comme définitivement terminée qu'après confirmation du paiement et enregistrement central de la clôture.

## 9.6. Protection contre les doubles sorties

Le serveur doit garantir qu'une session ne peut pas être clôturée deux fois.

Si deux agents tentent de sortir le même véhicule simultanément, une seule opération peut être validée.

L'autre agent doit recevoir un message indiquant que le stationnement a déjà été clôturé.

---

# 10. MODULE 6 — GESTION DES PAIEMENTS

## 10.1. Objectif

Enregistrer tous les paiements liés aux stationnements et permettre le suivi des recettes.

## 10.2. Modes de paiement

Le système doit gérer les moyens suivants :

| Code | Moyen |
|---|---|
| CASH | Espèces |
| ORANGE_MONEY | Orange Money |
| WAVE | Wave |
| MTN_MONEY | MTN Money |
| MOOV_MONEY | Moov Money |

## 10.3. Paiement en espèces

L'agent doit pouvoir :

- Sélectionner Espèces.
- Visualiser le montant attendu.
- Saisir le montant reçu.
- Consulter le montant de monnaie à rendre si nécessaire.
- Confirmer l'encaissement.

La validation doit vérifier que le montant reçu permet de couvrir la facture.

Le montant réellement affecté au paiement correspond au montant dû, et non au montant remis avant rendu de monnaie.

## 10.4. Paiement Mobile Money

L'agent doit pouvoir sélectionner l'opérateur :

- Orange Money.
- Wave.
- MTN Money.
- Moov Money.

Les informations enregistrées sont :

- Opérateur.
- Montant attendu.
- Montant confirmé.
- Référence de transaction, si disponible.
- Date et heure de confirmation.
- Agent responsable.

L'agent doit vérifier la réception effective du paiement avant de confirmer l'opération.

## 10.5. Statuts des paiements

Les statuts prévus sont :

- En attente.
- Confirmé.
- Annulé.
- Remboursé.
- En attente de synchronisation.

Une opération hors connexion ne doit pas être présentée comme un encaissement central définitivement confirmé.

## 10.6. Protection contre les doublons

Chaque transaction doit disposer d'un identifiant unique.

Une même opération ne doit pas pouvoir être validée deux fois à la suite d'un double clic, d'une répétition de requête ou d'une synchronisation rejouée.

## 10.7. Historisation

Toute transaction doit conserver :

- La session concernée.
- Le montant.
- Le moyen de paiement.
- La référence externe, le cas échéant.
- L'agent responsable.
- La date et l'heure.
- Le statut.

Les transactions financières ne doivent pas être supprimées physiquement.

## 10.8. Intégration Mobile Money

L'intégration directe aux API des opérateurs est hors du MVP.

L'architecture doit néanmoins permettre de connecter ultérieurement des solutions de paiement ou des agrégateurs.

---

# 11. MODULE 7 — GÉNÉRATION DES TICKETS NUMÉRIQUES

## 11.1. Objectif

Générer automatiquement un justificatif numérique à chaque sortie définitivement validée.

Le ticket constitue la preuve du stationnement et du règlement associé.

## 11.2. Informations du ticket

### Identification du parking

- Nom du parking.
- Adresse.
- Téléphone.
- Logo, si disponible.

### Identification du ticket

- Numéro unique.
- Référence du stationnement.
- Date et heure d'émission.

### Informations du véhicule

- Immatriculation.
- Type de véhicule.
- Marque.
- Modèle.
- Couleur, si renseignée.

### Informations du stationnement

- Date d'entrée.
- Heure d'entrée.
- Date de sortie.
- Heure de sortie.
- Durée totale.
- Nombre de périodes facturées.
- Tarif unitaire.
- Montant total.

### Informations du paiement

- Moyen de paiement.
- Montant encaissé.
- Statut du paiement.
- Référence Mobile Money, si disponible.

### Informations opérationnelles

- Agent ayant enregistré l'entrée.
- Agent ayant effectué la sortie.
- Référence du ticket.
- QR code de vérification.

## 11.3. Format du ticket

Le ticket doit être généré au format PDF.

Il doit être :

- Lisible sur téléphone.
- Téléchargeable.
- Consultable depuis l'historique.
- Imprimable.
- Partageable par un mécanisme adapté au navigateur.

Le système pourra utiliser le partage natif du téléphone lorsque celui-ci est disponible.

## 11.4. QR Code

Chaque ticket doit disposer d'un QR code unique.

Le QR code renvoie vers une page de vérification.

Cette page doit permettre de vérifier :

- L'existence du ticket.
- Son numéro.
- L'immatriculation.
- Le montant.
- La date du stationnement.
- Le statut de vérification.

Aucune donnée personnelle inutile ne doit être accessible publiquement.

Le jeton de vérification doit être non devinable.

## 11.5. Réimpression et partage

L'utilisateur autorisé doit pouvoir :

- Télécharger le ticket.
- Réimprimer le ticket.
- Consulter le ticket.
- Partager son lien ou son document.

La réimpression ne doit jamais créer une nouvelle transaction financière.

Toute réimpression doit être historisée.

## 11.6. Génération hors connexion

En cas de sortie enregistrée hors connexion, le document local éventuellement produit doit porter clairement un statut provisoire.

Le ticket définitif et sa vérification publique ne sont disponibles qu'après validation et synchronisation avec le serveur.

---

# 12. MODULE 8 — HISTORIQUE DES STATIONNEMENTS

## 12.1. Objectif

Conserver une trace complète des passages de tous les véhicules.

## 12.2. Informations disponibles

L'historique doit présenter :

- Référence.
- Immatriculation.
- Type de véhicule.
- Date et heure d'entrée.
- Date et heure de sortie.
- Durée totale.
- Nombre de périodes facturées.
- Montant.
- Moyen de paiement.
- Agent d'entrée.
- Agent de sortie.
- Statut.

## 12.3. Recherche

La recherche doit fonctionner sur :

- Immatriculation.
- Référence de stationnement.
- Numéro de ticket.

## 12.4. Filtres

Filtres disponibles :

- Date d'entrée.
- Date de sortie.
- Période.
- Agent.
- Type de véhicule.
- Moyen de paiement.
- Montant.
- Statut du stationnement.

## 12.5. Consultation détaillée

Chaque élément de l'historique doit ouvrir une fiche détaillée.

Cette fiche doit permettre de consulter les informations du véhicule, le stationnement, le paiement, le ticket et les agents responsables.

## 12.6. Conservation

L'historique doit être conservé durablement.

Les opérations clôturées ne doivent pas être supprimées par les agents.

Les corrections doivent être historisées.

---

# 13. MODULE 9 — TABLEAU FINANCIER ET RAPPORTS

## 13.1. Objectif

Permettre au responsable de contrôler les recettes et les encaissements.

## 13.2. Indicateurs financiers

Le système doit calculer :

- Recettes du jour.
- Recettes de la veille.
- Recettes hebdomadaires.
- Recettes mensuelles.
- Recettes sur une période personnalisée.
- Total des paiements en espèces.
- Total des paiements par Mobile Money.
- Nombre de transactions.
- Montant moyen par stationnement.
- Nombre de stationnements terminés.

Les recettes doivent être calculées à partir des paiements effectivement confirmés, selon leur date d'encaissement.

Un paiement en attente de synchronisation ne doit pas être intégré aux recettes définitives.

Les remboursements doivent être comptabilisés séparément.

## 13.3. Répartition par moyen de paiement

L'administrateur doit pouvoir distinguer :

- Espèces.
- Orange Money.
- Wave.
- MTN Money.
- Moov Money.

## 13.4. Rapports par agent

Les statistiques doivent pouvoir être regroupées par agent :

- Nombre d'entrées.
- Nombre de sorties.
- Montant des paiements encaissés.
- Répartition par moyen de paiement.
- Nombre d'opérations annulées.
- Nombre d'opérations corrigées.

## 13.5. Exports

Les rapports doivent pouvoir être exportés en :

- PDF.
- Excel.

Les fichiers doivent comporter les critères de filtrage utilisés, la période et la date de génération.

---

# 14. MODULE 10 — GESTION DES PARAMÈTRES DU PARKING

L'administrateur doit disposer d'un écran de configuration.

## 14.1. Informations générales

- Nom du parking.
- Adresse.
- Téléphone.
- Logo.
- Devise.
- Fuseau horaire.

## 14.2. Paramètres tarifaires

- Montant par période.
- Durée de la période.
- Date d'effet.
- Historique des tarifs.

## 14.3. Paramètres des tickets

- Présentation du ticket.
- Coordonnées à afficher.
- Message de remerciement.
- Mentions complémentaires.
- Configuration de la vérification QR.

## 14.4. Paramètres d'interface

- Écran d'accueil préféré.
- Préférence d'affichage.
- Options de notification.
- Préférences personnelles.

---

# 15. MODULE 11 — JOURNAL D'ACTIVITÉ ET TRAÇABILITÉ

## 15.1. Objectif

Conserver une trace des actions importantes effectuées dans l'application.

## 15.2. Événements à historiser

- Connexion.
- Déconnexion.
- Création d'un utilisateur.
- Modification d'un utilisateur.
- Désactivation d'un utilisateur.
- Enregistrement d'une entrée.
- Enregistrement d'une sortie.
- Paiement confirmé.
- Annulation.
- Remboursement.
- Modification d'un tarif.
- Correction exceptionnelle.
- Réimpression d'un ticket.
- Résolution d'un conflit.
- Synchronisation d'une opération.

## 15.3. Données conservées

Chaque événement doit comporter :

- Identifiant de l'événement.
- Utilisateur.
- Type d'action.
- Entité concernée.
- Identifiant de l'entité.
- Date et heure.
- Appareil.
- Anciennes valeurs lorsque pertinentes.
- Nouvelles valeurs lorsque pertinentes.
- Motif de modification lorsque requis.

## 15.4. Protection du journal

Le journal doit être consultable par les utilisateurs autorisés.

Les agents ordinaires ne doivent pas pouvoir le modifier ou le supprimer.

---

# 16. MODULE 12 — APPLICATION PWA ET RESPONSIVE DESIGN

Cette partie constitue une exigence structurante du projet.

L'application devra être une véritable Progressive Web Application.

Elle devra être installable sur smartphone, tablette et ordinateur, sans nécessiter le développement immédiat d'applications mobiles natives distinctes.

## 16.1. Approche de conception

Le design doit suivre une approche :

**Mobile First, Responsive, Desktop Friendly.**

Les interfaces doivent être pensées d'abord pour le smartphone, puis enrichies et adaptées aux écrans plus larges.

Le responsive ne doit pas se limiter à redimensionner les composants.

Les structures de navigation, les tableaux, les actions et les formulaires doivent évoluer selon la taille de l'écran.

## 16.2. Résolutions de référence

Les tests devront couvrir au minimum :

| Format | Largeur indicative |
|---|---|
| Petit smartphone | 320 à 374 px |
| Smartphone standard | 375 à 767 px |
| Tablette | 768 à 1023 px |
| Petit ordinateur | 1024 à 1279 px |
| Grand écran | 1280 à 1920 px et plus |

Ces plages servent de référence de conception. Les composants doivent également pouvoir s'adapter entre les tailles définies.

---

# 17. ORGANISATION DE L'INTERFACE SUR GRAND ÉCRAN

## 17.1. Structure générale

Sur ordinateur, l'application doit proposer :

- Une barre latérale de navigation permanente.
- Une barre supérieure.
- Une zone centrale de travail.
- Un accès rapide aux opérations principales.
- Un espace d'information sur la connexion et la synchronisation.

La navigation latérale doit être suffisamment large pour afficher les intitulés.

Elle peut être réductible.

## 17.2. Menu principal

Le menu doit présenter :

1. Tableau de bord.
2. Nouvelle entrée.
3. Véhicules présents.
4. Sortie véhicule.
5. Historique.
6. Transactions.
7. Rapports.
8. Utilisateurs.
9. Paramètres.

Les menus réservés à l'administration ne doivent pas être visibles pour les utilisateurs non autorisés.

## 17.3. Tableau de bord desktop

Le tableau de bord doit utiliser efficacement la largeur disponible.

Il devra afficher :

- Les indicateurs principaux en cartes.
- Les dernières opérations.
- Les véhicules présents.
- Les recettes.
- Les alertes.
- Les actions rapides.

Le formulaire de nouvelle entrée peut être affiché directement sur le tableau de bord afin que l'agent n'ait pas besoin de changer de page.

## 17.4. Formulaire d'entrée desktop

L'écran d'enregistrement doit être accessible directement depuis le menu.

Il doit pouvoir être affiché sans navigation complexe.

Le formulaire peut être intégré dans un panneau dédié à côté des véhicules présents ou dans un espace central.

L'immatriculation doit être le champ visuellement prioritaire.

## 17.5. Tables desktop

Les tableaux doivent afficher toutes les informations utiles sans être excessivement chargés.

Les colonnes doivent être sélectionnées en fonction de la finalité de chaque écran.

Les tableaux doivent prévoir :

- Recherche.
- Tri.
- Pagination.
- Filtres.
- Consultation détaillée.
- Actions contextuelles.

## 17.6. Raccourcis clavier

Des raccourcis clavier pourront être prévus pour les opérations répétitives :

- Accéder à la nouvelle entrée.
- Accéder à la recherche d'un véhicule.
- Placer le focus dans un champ de recherche.

Ils ne doivent jamais remplacer les contrôles de sécurité.

---

# 18. ORGANISATION DE L'INTERFACE SUR TABLETTE

La tablette doit disposer d'une présentation intermédiaire.

La navigation latérale peut être compacte.

Les statistiques doivent être organisées en deux ou trois colonnes.

Les formulaires peuvent utiliser deux colonnes lorsque l'espace est suffisant.

Les tableaux doivent afficher les colonnes essentielles.

Les actions de sortie et d'entrée doivent rester visibles et accessibles au toucher.

L'application doit fonctionner aussi bien en mode portrait qu'en mode paysage.

---

# 19. ORGANISATION DE L'INTERFACE SUR MOBILE

## 19.1. Structure générale

Sur smartphone, l'interface doit privilégier :

- Une navigation inférieure fixe.
- Des écrans verticaux.
- Des cartes.
- Des formulaires en une seule colonne.
- Des boutons larges.
- Des actions accessibles au pouce.
- Une hiérarchie visuelle claire.

La navigation principale doit être accessible sans passer par un menu secondaire.

## 19.2. Navigation inférieure

Les cinq destinations principales seront :

1. Accueil.
2. Entrée.
3. Présents.
4. Sortie.
5. Menu.

Le menu secondaire donnera accès à l'historique, aux transactions et aux autres fonctionnalités autorisées.

La navigation inférieure doit rester visible lorsque cela ne gêne pas la saisie d'un formulaire.

Elle devra respecter les zones de sécurité du système mobile.

## 19.3. Accueil mobile

L'écran d'accueil doit présenter :

- Le nom de l'application ou du parking.
- Le nom de l'utilisateur.
- L'état de connexion.
- Le nombre de véhicules présents.
- Les recettes du jour selon les droits.
- Les actions rapides.
- Les dernières opérations importantes.

Les actions principales doivent être accessibles en un seul geste depuis l'accueil.

## 19.4. Formulaire d'entrée mobile

Le formulaire doit comporter une seule colonne.

L'immatriculation doit être le premier champ.

Le système doit :

- Mettre automatiquement l'immatriculation en majuscules.
- Proposer un clavier adapté lorsque possible.
- Afficher clairement les champs obligatoires.
- Afficher immédiatement les erreurs.
- Présenter le bouton de validation dans une zone facilement accessible.
- Éviter les formulaires trop longs.

La saisie doit être possible sans défilement excessif.

## 19.5. Liste des véhicules présents mobile

Un tableau large ne doit pas être simplement compressé.

Chaque véhicule doit être présenté sous forme de carte.

La carte doit faire apparaître :

- Immatriculation.
- Type ou modèle.
- Heure d'entrée.
- Durée.
- Montant estimé.
- Bouton d'accès à la sortie.

La recherche par immatriculation doit rester immédiatement visible.

## 19.6. Sortie mobile

Le parcours doit être organisé en étapes simples :

1. Rechercher l'immatriculation.
2. Consulter le stationnement.
3. Vérifier le montant.
4. Choisir le paiement.
5. Confirmer le règlement.
6. Consulter le ticket.

Le montant à payer doit être visuellement très visible.

Le bouton de confirmation doit être facilement accessible.

Une confirmation explicite doit éviter les sorties accidentelles.

## 19.7. Ticket mobile

Le ticket doit être affiché de manière à être facilement lisible sur écran.

Les actions disponibles doivent être :

- Télécharger.
- Partager.
- Imprimer, lorsque pris en charge.

Le partage doit utiliser les capacités natives du navigateur si elles sont disponibles, avec une solution de secours lorsque ce n'est pas le cas.

---

# 20. EXIGENCES D'ERGONOMIE ET D'ACCESSIBILITÉ

L'interface devra respecter les exigences suivantes :

- Zones tactiles d'au moins 44 à 48 pixels.
- Taille de police confortable.
- Contraste suffisant entre textes et fonds.
- États actifs clairement identifiables.
- Erreurs affichées à proximité des champs concernés.
- Messages de confirmation explicites.
- Aucun défilement horizontal général.
- Navigation clavier sur ordinateur.
- Indications textuelles en complément des couleurs.
- Compatibilité avec l'orientation portrait et paysage.
- Boutons désactivés lorsqu'une opération n'est pas autorisée.
- Préservation des saisies lors d'une erreur réseau, dans la mesure du possible.

Les interactions les plus importantes ne doivent pas dépendre uniquement d'une icône dont la signification serait ambiguë.

---

# 21. MODULE 13 — MODE HORS CONNEXION ET SYNCHRONISATION

Ce module doit garantir la continuité des opérations en cas d'interruption Internet.

## 21.1. Objectif

Permettre aux agents de continuer à utiliser certaines fonctions de l'application même sans connexion.

## 21.2. Technologies fonctionnelles

L'application devra utiliser :

- Service Worker pour la gestion des ressources mises en cache.
- IndexedDB pour le stockage local.
- Une file d'attente pour les opérations.
- Un mécanisme de synchronisation.
- Des identifiants UUID pour éviter les doublons.
- Un mécanisme de résolution de conflits.

## 21.3. Fonctionnalités hors connexion

Les fonctionnalités suivantes doivent rester accessibles :

- Consultation des données déjà synchronisées.
- Consultation de certaines fiches de véhicules présentes.
- Saisie d'une nouvelle entrée.
- Saisie d'une sortie.
- Enregistrement provisoire d'un paiement.
- Consultation des opérations en attente.
- Consultation de l'état de synchronisation.

Les données qui ne sont pas présentes localement ne peuvent pas être considérées comme disponibles hors connexion.

## 21.4. File d'attente locale

Chaque opération hors connexion doit être conservée dans IndexedDB.

Les informations enregistrées doivent comprendre :

- Identifiant UUID.
- Identifiant de l'appareil.
- Identifiant de l'utilisateur.
- Type d'opération.
- Données de l'opération.
- Date et heure déclarées par l'appareil.
- Date et heure de mise en file.
- Statut.
- Nombre de tentatives de synchronisation.
- Message d'erreur, le cas échéant.

## 21.5. Statuts de synchronisation

Les statuts suivants doivent être disponibles :

| Statut | Description |
|---|---|
| LOCAL_PENDING | Enregistré localement |
| SYNCING | Synchronisation en cours |
| SYNCED | Synchronisé avec le serveur |
| CONFLICT | Conflit détecté |
| FAILED | Erreur nécessitant une reprise |

## 21.6. Synchronisation automatique

Lorsque la connexion revient :

1. L'application détecte la disponibilité du réseau.
2. Elle identifie les opérations en attente.
3. Elle envoie les opérations dans leur ordre de dépendance.
4. Le serveur vérifie chaque opération.
5. Les opérations valides sont enregistrées.
6. Les opérations conflictuelles sont signalées.
7. L'application met à jour les statuts locaux.

La synchronisation doit pouvoir reprendre après interruption sans recréer les opérations déjà traitées.

## 21.7. Gestion des identifiants

Chaque entrée locale doit posséder un identifiant UUID stable.

Une entrée hors ligne suivie d'une sortie hors ligne doit conserver une relation cohérente à travers les deux opérations.

La synchronisation devra d'abord créer ou résoudre l'entrée avant de synchroniser sa sortie.

## 21.8. Gestion des conflits

Exemple :

Deux agents sont hors connexion et tentent d'enregistrer simultanément le même véhicule.

Les deux appareils peuvent accepter provisoirement les saisies.

Au retour d'Internet, le serveur identifie le doublon.

Une seule session peut devenir la session active officielle.

L'opération concurrente doit passer au statut CONFLICT et être soumise à une résolution autorisée.

Le système ne doit pas supprimer silencieusement les informations du second agent.

## 21.9. Protection des opérations financières

Une sortie enregistrée hors connexion est provisoire.

Un paiement enregistré hors connexion est provisoire.

Le ticket définitif ne peut être généré qu'après acceptation centrale de la sortie et du paiement.

Si une synchronisation échoue, les données doivent rester conservées localement.

## 21.10. Horodatage hors connexion

En l'absence de serveur accessible, l'heure de l'appareil doit être enregistrée comme heure déclarée.

Le système doit également enregistrer l'heure de réception serveur au moment de la synchronisation.

Les écarts inhabituels doivent être signalés.

Une opération présentant une anomalie temporelle ou une incohérence financière ne doit pas être automatiquement validée sans contrôle selon les règles configurées.

## 21.11. Authentification hors connexion

Un agent déjà authentifié sur l'appareil pourra accéder au mode hors connexion pendant une durée limitée et définie par la politique de sécurité.

L'application utilisera les informations d'autorisation déjà obtenues.

Au retour du réseau, les opérations devront être revalidées en fonction des permissions centrales.

Une opération effectuée par un compte désormais désactivé ne devra pas être acceptée automatiquement.

---

# 22. MODULE 14 — INSTALLATION ET FONCTIONNEMENT PWA

## 22.1. Installation

L'application doit être installable depuis un navigateur compatible.

Elle devra disposer :

- D'un Web App Manifest.
- D'un nom d'application.
- D'icônes adaptées.
- D'une couleur de thème.
- D'un écran de démarrage approprié.
- D'un mode d'affichage standalone.

## 22.2. Cache de l'application

Le Service Worker doit conserver les ressources nécessaires à l'ouverture de l'application sans réseau.

Les ressources statiques doivent être mises à jour de manière contrôlée.

## 22.3. Mise à jour

Lorsque une nouvelle version est disponible :

- L'application doit détecter la mise à jour.
- Informer l'utilisateur si un rechargement est nécessaire.
- Préserver les opérations locales non synchronisées.
- Appliquer la mise à jour sans perte de données.

## 22.4. Gestion de la connectivité

Une indication doit apparaître lorsque l'appareil est :

- En ligne.
- Hors ligne.
- En cours de synchronisation.
- En erreur de synchronisation.

L'utilisateur doit pouvoir consulter le nombre d'opérations en attente.

Le navigateur peut déclarer une connexion disponible alors que le serveur reste inaccessible. L'application doit donc distinguer l'état réseau de l'état réel de disponibilité de son backend.

---

# 23. ARCHITECTURE TECHNIQUE RECOMMANDÉE

L'application doit reposer sur une architecture client-serveur.

## 23.1. Frontend

**Technologies recommandées :**

- Vue 3.
- Nuxt.
- TypeScript.
- Tailwind CSS.
- PWA / Service Worker.
- IndexedDB.
- Pinia pour la gestion d'état, si nécessaire.

Responsabilités :

- Interfaces utilisateurs.
- Formulaires.
- Navigation.
- Chronométrage visuel.
- Affichage des données.
- Gestion des opérations locales.
- Gestion des états hors connexion.
- Synchronisation.
- Consultation des tickets.

## 23.2. Backend

**Technologies recommandées :**

- NestJS.
- TypeScript.
- API REST.
- WebSocket pour les notifications temps réel.
- Prisma ORM.

Responsabilités :

- Authentification.
- Autorisations.
- Gestion des utilisateurs.
- Gestion des véhicules.
- Gestion des stationnements.
- Calcul des tarifs.
- Paiements.
- Génération des tickets.
- Journalisation.
- Synchronisation.
- Rapports.

## 23.3. Base de données

PostgreSQL est recommandé.

Elle doit stocker les données centralisées et garantir les contraintes de cohérence.

## 23.4. Génération des documents

La génération PDF doit être réalisée de manière fiable côté serveur pour produire les tickets définitifs.

## 23.5. Synchronisation temps réel

Les événements suivants doivent pouvoir être diffusés aux appareils connectés :

- Nouvelle entrée.
- Sortie validée.
- Paiement confirmé.
- Mise à jour d'une session.
- Changement de statut.
- Résolution de conflit.
- Modification des paramètres impactant l'affichage.

## 23.6. Séparation des responsabilités

Les règles métier doivent rester dans le backend.

Le frontend ne constitue pas la source d'autorité pour les tarifs, les paiements ou les statuts définitifs.

---

# 24. MODÈLE DE DONNÉES PRÉVISIONNEL

Les principales entités sont présentées ci-dessous.

## 24.1. Users

Gestion des utilisateurs.

Champs principaux :

- id
- name
- email ou username
- password_hash
- role_id
- is_active
- created_at
- updated_at

## 24.2. Roles

Gestion des rôles.

Champs :

- id
- name
- description
- permissions

## 24.3. Vehicles

Informations des véhicules.

Champs :

- id
- plate_number
- normalized_plate_number
- type
- brand
- model
- color
- created_at
- updated_at

## 24.4. ParkingSessions

Informations des stationnements.

Champs :

- id
- reference
- vehicle_id
- entry_at
- exit_at
- tariff_amount
- tariff_duration_hours
- billable_periods
- total_amount
- status
- entry_user_id
- exit_user_id
- entry_device_id
- exit_device_id
- created_at
- updated_at

## 24.5. Payments

Informations des transactions.

Champs :

- id
- parking_session_id
- reference
- amount
- method
- external_reference
- amount_received
- change_amount
- status
- received_by
- payment_at
- created_at

## 24.6. Tickets

Informations des tickets.

Champs :

- id
- parking_session_id
- ticket_number
- verification_token
- pdf_path
- issued_at
- created_at

## 24.7. Tariffs

Historique des tarifs.

Champs :

- id
- amount
- duration_hours
- effective_at
- is_active
- created_by
- created_at

## 24.8. AuditLogs

Traçabilité.

Champs :

- id
- user_id
- action
- entity_type
- entity_id
- old_values
- new_values
- device_id
- created_at

## 24.9. Devices

Gestion des appareils.

Champs :

- id
- user_id
- device_identifier
- label
- last_seen_at
- created_at

## 24.10. SyncOperations

Gestion des opérations hors connexion.

Champs :

- id
- operation_uuid
- device_id
- user_id
- operation_type
- payload
- status
- attempt_count
- local_created_at
- synced_at
- error_message

## 24.11. Préférences utilisateur

Une entité ou un mécanisme équivalent devra conserver :

- L'écran d'accueil préféré.
- Les préférences d'affichage.
- Les préférences de notification.

## 24.12. Contraintes techniques

- Les références doivent être uniques.
- Les identifiants doivent être stables.
- Les montants sont des entiers en FCFA.
- Les paiements doivent être associés à des sessions.
- Une session ne peut être clôturée qu'une seule fois.
- Une immatriculation ne peut posséder qu'une seule session active.
- Les opérations financières ne doivent pas être supprimées physiquement.
- Les transactions importantes doivent être atomiques.
- Les clés étrangères doivent garantir la cohérence des relations.
- Les opérations synchronisées doivent être idempotentes.

---

# 25. SÉCURITÉ ET PROTECTION DES DONNÉES

## 25.1. Authentification

Les mots de passe doivent être stockés sous forme hachée avec un algorithme adapté.

Les sessions doivent être protégées.

## 25.2. Autorisations

Les accès doivent être contrôlés côté serveur.

Une interface masquée ne constitue pas une protection suffisante.

## 25.3. Communications

Toutes les communications de production doivent passer par HTTPS.

## 25.4. Protection contre les modifications non autorisées

Les agents ne doivent pas pouvoir modifier directement :

- Les heures d'entrée.
- Les heures de sortie.
- Les tarifs historiques.
- Les montants définitifs.
- Les paiements confirmés.
- Les transactions archivées.

Les corrections doivent être réservées aux utilisateurs autorisés.

## 25.5. Sauvegardes

Des sauvegardes régulières de la base de données doivent être organisées.

Les procédures de restauration doivent être testées.

## 25.6. Protection des données locales

Les données conservées sur les appareils doivent être limitées aux informations nécessaires.

L'application doit prévoir la protection des données locales sensibles et leur suppression sécurisée lors de la déconnexion ou du retrait de l'autorisation, selon la politique retenue.

Les données financières locales en attente ne doivent toutefois pas être supprimées avant leur synchronisation ou leur traitement contrôlé.

---

# 26. EXIGENCES NON FONCTIONNELLES

## 26.1. Performance

L'application doit :

- Charger rapidement les écrans courants.
- Afficher rapidement les résultats de recherche.
- Éviter les rechargements complets inutiles.
- Utiliser la pagination pour les grands historiques.
- Optimiser les ressources statiques.
- Limiter les appels API inutiles.

Objectifs indicatifs de recette :

- Les écrans principaux doivent pouvoir être utilisables en moins de 3 secondes dans des conditions réseau normales.
- Une recherche courante doit afficher ses résultats en moins de 2 secondes dans des conditions normales.
- La mise à jour des véhicules présents doit être visible rapidement sur les autres appareils connectés.

Ces objectifs devront être vérifiés lors des tests de performance.

## 26.2. Compatibilité

L'application devra être testée sur :

- Chrome Android.
- Safari iOS.
- Chrome desktop.
- Edge.
- Firefox, dans la mesure des fonctionnalités PWA prises en charge.

Les fonctionnalités d'installation et de synchronisation en arrière-plan devront tenir compte des différences de support entre navigateurs.

## 26.3. Disponibilité

Le backend doit être conçu pour limiter les interruptions.

Les erreurs temporaires doivent être gérées sans perte des opérations locales.

## 26.4. Maintenabilité

Le code doit être organisé par modules fonctionnels.

Le frontend et le backend doivent être séparés.

Les règles de gestion critiques doivent disposer de tests automatisés.

Les API doivent être documentées.

## 26.5. Évolutivité

L'architecture doit faciliter l'ajout ultérieur de :

- Plusieurs parkings.
- Plusieurs grilles tarifaires.
- Intégrations Mobile Money.
- Abonnements.
- Impression thermique.
- Reconnaissance des plaques.
- Nouveaux rôles.
- Nouveaux rapports.

---

# 27. PARCOURS UTILISATEURS COMPLETS

## 27.1. Parcours d'entrée

1. L'agent ouvre l'application.
2. Il accède à l'écran Nouvelle entrée.
3. Il saisit l'immatriculation.
4. Il sélectionne le type de véhicule.
5. Il ajoute éventuellement les informations complémentaires.
6. Il valide l'entrée.
7. Le backend contrôle l'immatriculation.
8. Le stationnement est enregistré.
9. Le chronométrage commence.
10. Le véhicule apparaît dans la liste des présents.
11. Les autres appareils connectés sont actualisés.

Résultat attendu : un stationnement actif est créé.

## 27.2. Parcours de sortie

1. L'agent ouvre l'écran Sortie.
2. Il recherche l'immatriculation.
3. Il sélectionne le stationnement actif.
4. Il consulte le résumé.
5. L'application calcule la facture.
6. L'agent choisit le moyen de paiement.
7. Il confirme la réception du règlement.
8. Le système valide la transaction et la clôture.
9. Le ticket est généré.
10. Le véhicule disparaît des véhicules présents.
11. Le ticket peut être téléchargé ou partagé.

Résultat attendu : le stationnement est terminé et le paiement est enregistré.

## 27.3. Parcours hors connexion

1. L'agent ouvre une application déjà installée et préparée pour le mode hors connexion.
2. L'application détecte l'indisponibilité du backend.
3. L'agent enregistre l'opération.
4. Les données sont conservées dans IndexedDB.
5. L'opération est affichée comme provisoire.
6. La connexion revient.
7. La synchronisation démarre.
8. Le serveur contrôle l'opération.
9. Le résultat est retourné à l'appareil.
10. L'opération passe au statut Synchronisé ou Conflit.

Résultat attendu : aucune opération locale acceptée en file d'attente ne disparaît silencieusement.

---

# 28. CRITÈRES DE RECETTE FONCTIONNELLE

Les scénarios suivants doivent être validés avant la mise en production.

| N° | Scénario | Résultat attendu |
|---|---|---|
| 1 | Connexion avec un compte valide | Accès autorisé |
| 2 | Connexion avec un compte invalide | Accès refusé |
| 3 | Enregistrement d'une entrée | Stationnement créé |
| 4 | Entrée avec immatriculation vide | Validation refusée |
| 5 | Entrée avec véhicule déjà présent | Doublon refusé |
| 6 | Durée de 12 heures | 2 000 FCFA |
| 7 | Durée de 24 heures exactement | 2 000 FCFA |
| 8 | Durée de 24 h 01 | 4 000 FCFA |
| 9 | Durée de 48 heures exactement | 4 000 FCFA |
| 10 | Durée de 49 heures | 6 000 FCFA |
| 11 | Paiement en espèces | Paiement enregistré |
| 12 | Paiement Wave | Paiement enregistré |
| 13 | Paiement Orange Money | Paiement enregistré |
| 14 | Paiement MTN Money | Paiement enregistré |
| 15 | Paiement Moov Money | Paiement enregistré |
| 16 | Sortie validée | Session clôturée |
| 17 | Double sortie | Deuxième opération refusée |
| 18 | Génération du ticket | PDF créé |
| 19 | Vérification du QR code | Ticket reconnu |
| 20 | Réimpression du ticket | Pas de nouveau paiement |
| 21 | Consultation de l'historique | Session retrouvée |
| 22 | Consultation des recettes | Montants cohérents |
| 23 | Entrée sur un appareil | Visible sur les autres appareils connectés |
| 24 | Sortie sur un appareil | Mise à jour sur les autres appareils |
| 25 | Double entrée hors connexion | Conflit détecté à la synchronisation |
| 26 | Opération hors connexion | Conservée localement |
| 27 | Retour de la connexion | Synchronisation reprise |
| 28 | Coupure pendant une synchronisation | Reprise sans double enregistrement |
| 29 | Utilisateur désactivé | Accès central refusé |
| 30 | Agent tente de modifier un tarif | Opération refusée |
| 31 | Affichage mobile à 320 px | Interface utilisable sans défilement horizontal |
| 32 | Affichage tablette | Navigation adaptée |
| 33 | Affichage desktop à 1920 px | Interface exploitant correctement la largeur |
| 34 | Changement d'écran d'accueil | Préférence appliquée |
| 35 | Mise à jour de la PWA | Données locales préservées |

---

# 29. STRATÉGIE DE TESTS

La qualité du produit devra être contrôlée à plusieurs niveaux.

## 29.1. Tests unitaires

Tester notamment :

- Le calcul des tarifs.
- La normalisation des immatriculations.
- Les contrôles de doublons.
- Les permissions.
- Les statuts des stationnements.
- Les règles de paiement.
- Les transitions de synchronisation.

## 29.2. Tests d'intégration

Tester :

- Entrée et base de données.
- Sortie et facturation.
- Paiement et clôture.
- Ticket et QR code.
- Synchronisation et détection de conflits.
- Authentification et autorisations.

## 29.3. Tests end-to-end

Reproduire les parcours complets des agents.

## 29.4. Tests responsive

Tester les écrans :

- 320 px.
- 360 px.
- 375 px.
- 390 px.
- 768 px.
- 1024 px.
- 1280 px.
- 1440 px.
- 1920 px.

## 29.5. Tests multi-utilisateurs

Vérifier :

- Deux agents travaillant simultanément.
- Une entrée réalisée pendant qu'un autre agent consulte les présents.
- Deux sorties concurrentes.
- Deux appareils hors connexion.
- Le retour simultané de plusieurs appareils en ligne.

## 29.6. Tests de résilience

Vérifier :

- Coupure réseau.
- Reconnexion.
- Fermeture du navigateur.
- Redémarrage de l'appareil.
- Interruption d'une synchronisation.
- Mise à jour de l'application.
- Conservation des données locales.

---

# 30. ORGANISATION DU PROJET ET BACKLOG DE DÉVELOPPEMENT

Le développement doit être organisé en Epics.

## EPIC 01 — Architecture et initialisation

- TECH-01 : Initialiser le frontend.
- TECH-02 : Initialiser le backend.
- TECH-03 : Configurer PostgreSQL et Prisma.
- TECH-04 : Configurer les environnements.
- TECH-05 : Configurer les tests.
- TECH-06 : Configurer Swagger.
- TECH-07 : Mettre en place la gestion des erreurs.

## EPIC 02 — Authentification et utilisateurs

- AUTH-01 : Connexion.
- AUTH-02 : Déconnexion.
- AUTH-03 : Renouvellement des sessions.
- AUTH-04 : Gestion des utilisateurs.
- AUTH-05 : Gestion des rôles.
- AUTH-06 : Gestion des permissions.
- AUTH-07 : Activation et désactivation des comptes.

## EPIC 03 — Gestion des entrées

- ENTRY-01 : Formulaire d'entrée.
- ENTRY-02 : Gestion des immatriculations.
- ENTRY-03 : Gestion des types de véhicules.
- ENTRY-04 : Création des stationnements.
- ENTRY-05 : Génération des références.
- ENTRY-06 : Détection des doublons.
- ENTRY-07 : Confirmation des entrées.

## EPIC 04 — Véhicules présents

- PARK-01 : Liste des présents.
- PARK-02 : Recherche.
- PARK-03 : Filtres.
- PARK-04 : Chronométrage.
- PARK-05 : Montant estimé.
- PARK-06 : Fiche détaillée.
- PARK-07 : Actualisation temps réel.

## EPIC 05 — Sorties et facturation

- EXIT-01 : Recherche à la sortie.
- EXIT-02 : Récapitulatif du stationnement.
- EXIT-03 : Calcul automatique.
- EXIT-04 : Confirmation de sortie.
- EXIT-05 : Protection contre les doubles sorties.

## EPIC 06 — Paiements

- PAY-01 : Espèces.
- PAY-02 : Orange Money.
- PAY-03 : Wave.
- PAY-04 : MTN Money.
- PAY-05 : Moov Money.
- PAY-06 : Confirmation.
- PAY-07 : Historique des transactions.
- PAY-08 : Annulations et remboursements autorisés.

## EPIC 07 — Tickets

- TKT-01 : Numérotation.
- TKT-02 : Construction du ticket.
- TKT-03 : Génération PDF.
- TKT-04 : QR code.
- TKT-05 : Page de vérification.
- TKT-06 : Téléchargement.
- TKT-07 : Impression.
- TKT-08 : Partage.

## EPIC 08 — Historique et rapports

- HIST-01 : Historique des stationnements.
- HIST-02 : Recherche.
- HIST-03 : Filtres.
- HIST-04 : Détails des opérations.
- HIST-05 : Recettes journalières.
- HIST-06 : Recettes mensuelles.
- HIST-07 : Répartition par paiement.
- HIST-08 : Export Excel.
- HIST-09 : Export PDF.

## EPIC 09 — Tableau de bord et paramètres

- DASH-01 : Indicateurs.
- DASH-02 : Dernières entrées.
- DASH-03 : Dernières sorties.
- DASH-04 : Dernières transactions.
- DASH-05 : Actions rapides.
- ADMIN-01 : Paramètres du parking.
- ADMIN-02 : Gestion des tarifs.
- ADMIN-03 : Gestion des préférences d'accueil.

## EPIC 10 — Responsive Design et expérience utilisateur

- UX-01 : Architecture Mobile First.
- UX-02 : Navigation desktop.
- UX-03 : Navigation mobile.
- UX-04 : Adaptation tablette.
- UX-05 : Dashboard responsive.
- UX-06 : Formulaire d'entrée rapide.
- UX-07 : Véhicules sous forme de cartes sur mobile.
- UX-08 : Tableaux desktop.
- UX-09 : Sortie et paiement simplifiés.
- UX-10 : Préférences d'accueil.
- UX-11 : Tests responsive.
- UX-12 : Tests d'accessibilité et interactions tactiles.

## EPIC 11 — PWA et synchronisation

- PWA-01 : Web App Manifest.
- PWA-02 : Service Worker.
- PWA-03 : Installation.
- PWA-04 : Cache des ressources.
- SYNC-01 : IndexedDB.
- SYNC-02 : File d'attente.
- SYNC-03 : Identifiants UUID.
- SYNC-04 : Synchronisation des entrées.
- SYNC-05 : Synchronisation des sorties.
- SYNC-06 : Synchronisation des paiements.
- SYNC-07 : Détection des conflits.
- SYNC-08 : Reprise des opérations.
- SYNC-09 : Gestion du statut de synchronisation.
- SYNC-10 : Mise à jour temps réel.

## EPIC 12 — Journalisation et sécurité

- SEC-01 : Journal d'activité.
- SEC-02 : Historique des modifications.
- SEC-03 : Protection des transactions.
- SEC-04 : Contrôle des accès.
- SEC-05 : Sauvegardes.
- SEC-06 : Tests de sécurité.

---

# 31. PLAN DE LIVRAISON INDICATIF

Le projet peut être organisé en plusieurs phases de développement.

| Phase | Contenu | Livrable |
|---|---|---|
| Phase 0 | Architecture et conception UI/UX | Maquettes et socle technique |
| Phase 1 | Authentification et administration | Gestion des accès |
| Phase 2 | Entrées et suivi des véhicules | Gestion opérationnelle |
| Phase 3 | Sorties et facturation | Calcul et clôture |
| Phase 4 | Paiements et tickets | Encaissement et justificatifs |
| Phase 5 | Historique et reporting | Supervision |
| Phase 6 | PWA et synchronisation | Mode hors connexion |
| Phase 7 | Tests et recette | Version prête à déployer |

Le mode hors connexion doit être pris en compte dès la conception de l'architecture, même si sa finalisation intervient dans une phase ultérieure.

Le responsive design doit également être appliqué dès la première interface, et non ajouté à la fin du développement.

---

# 32. LIVRABLES ATTENDUS

L'équipe devra remettre :

1. Maquettes UI/UX desktop.
2. Maquettes UI/UX mobile.
3. Maquettes tablette.
4. Design system et composants.
5. Code source frontend.
6. Code source backend.
7. Schéma et migrations de la base de données.
8. Documentation API.
9. Application PWA installable.
10. Interface administrateur.
11. Interface agent.
12. Système de facturation.
13. Système de gestion des paiements.
14. Génération des tickets PDF.
15. Vérification QR code.
16. Historique.
17. Rapports financiers.
18. Synchronisation multi-appareils.
19. Fonctionnement hors connexion.
20. Documentation d'installation.
21. Documentation utilisateur.
22. Rapport de tests.
23. Procès-verbal de recette.

---

# 33. CONDITIONS DE VALIDATION FINALE

Le produit sera considéré comme livré lorsque :

- Les fonctionnalités du MVP sont opérationnelles.
- Les calculs de facturation sont exacts.
- Les entrées et sorties sont correctement enregistrées.
- Les paiements sont traçables.
- Les tickets sont générés correctement.
- Les données sont synchronisées entre les appareils.
- Les opérations hors connexion sont conservées.
- Les conflits sont détectés et peuvent être résolus.
- Les utilisateurs disposent uniquement des permissions qui leur sont accordées.
- Les recettes sont cohérentes avec les paiements enregistrés.
- Les écrans sont utilisables sur smartphone, tablette et ordinateur.
- Les tests fonctionnels et techniques sont validés.
- La documentation est disponible.

---

# 34. VISION FINALE DU PRODUIT

L'application doit devenir l'outil central de gestion quotidienne du parking.

Un agent doit pouvoir ouvrir son application, enregistrer un véhicule en quelques instants, suivre les véhicules présents et effectuer une sortie sans avoir à calculer manuellement le montant à encaisser.

Un responsable doit pouvoir connaître à tout moment la situation du parking, consulter les recettes, contrôler les opérations et identifier les agents responsables.

L'application doit rester utilisable depuis différents appareils, même lorsqu'une connexion Internet est temporairement indisponible.

**La règle fondamentale du produit est la suivante : chaque véhicule doit avoir un parcours de stationnement identifiable, chaque montant doit être calculé automatiquement, chaque paiement doit être traçable et chaque sortie définitivement validée doit produire un ticket numérique.**

**Le produit doit réunir trois qualités essentielles : simplicité d'utilisation, fiabilité financière et continuité opérationnelle.**