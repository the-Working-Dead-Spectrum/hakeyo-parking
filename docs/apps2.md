# APPLICATION DE GESTION DE PARKING
## Mise à jour du cahier des charges et de l'architecture technique

**Version :** 2.1  
**Objet :** Livraison des tickets numériques par SMS automatique et partage WhatsApp manuel  
**Périmètre :** MVP  
**Statut :** Décision fonctionnelle retenue

---

# 1. DÉCISION FONCTIONNELLE

Le système de livraison des tickets numériques reposera sur deux canaux complémentaires.

| Canal | Mode d'envoi | Fonctionnement |
|---|---|---|
| SMS | Automatique | Envoi d'un SMS avec un lien sécurisé vers le ticket PDF |
| WhatsApp | Manuel | Partage du ticket PDF par l'agent depuis son appareil |

L'application ne devra pas dépendre de WhatsApp Business Cloud API ni d'une bibliothèque d'automatisation non officielle.

L'objectif est de permettre au propriétaire du véhicule de recevoir son ticket par SMS sans intervention supplémentaire, tout en donnant à l'agent la possibilité de lui transmettre également le PDF par WhatsApp.

# 2. MODIFICATION DU PARCOURS UTILISATEUR

Le processus de stationnement est désormais le suivant.

## 2.1. À l'entrée du véhicule

L'agent enregistre :

- L'immatriculation.
- Le type de véhicule.
- La marque, si disponible.
- Le modèle, si disponible.
- La couleur, si disponible.
- Les observations éventuelles.
- Le numéro de téléphone du propriétaire ou du destinataire du ticket.

Le numéro de téléphone constitue le contact de livraison du ticket.

Il ne doit pas être considéré comme une donnée permanente du véhicule, car différentes personnes peuvent utiliser le même véhicule.

Le numéro est associé à chaque session de stationnement.

### Nouveau formulaire

| Champ | Obligatoire |
|---|---|
| Immatriculation | Oui |
| Type de véhicule | Oui |
| Marque | Non |
| Modèle | Non |
| Couleur | Non |
| Numéro du destinataire | Oui dans le parcours standard |
| Consentement / information sur la réception du ticket | Oui |

Le numéro doit être normalisé au format international E.164.

Pour la Côte d'Ivoire, l'application proposera par défaut l'indicatif +225.

Un numéro de téléphone valide est nécessaire pour bénéficier de l'envoi SMS automatique.

Une exception doit rester possible lorsque le destinataire refuse de fournir son numéro ou lorsque le numéro n'est pas disponible. Dans ce cas, l'agent devra choisir un mode alternatif de remise du ticket et enregistrer le motif.

## 2.2. Pendant le stationnement

Le système conserve le numéro du destinataire dans la session active.

Il ne doit pas être nécessaire de ressaisir ce numéro à la sortie.

L'agent peut consulter ce numéro depuis la fiche détaillée du stationnement.

Une correction du numéro avant la sortie doit être autorisée et historisée.

## 2.3. À la sortie

Le parcours reste le suivant :

1. Recherche du véhicule.
2. Consultation du stationnement actif.
3. Calcul du montant à payer.
4. Sélection du moyen de paiement.
5. Confirmation de l'encaissement.
6. Clôture du stationnement.
7. Génération du ticket PDF.
8. Déclenchement automatique de l'envoi SMS.
9. Proposition du partage manuel WhatsApp.

La génération du ticket et la clôture du stationnement ne doivent pas dépendre de la disponibilité du fournisseur SMS.

# 3. MODULE DE LIVRAISON DES TICKETS

Un nouveau module fonctionnel nommé `Ticket Delivery` sera intégré au système.

## 3.1. Envoi automatique par SMS

Après confirmation de la sortie et du paiement, le backend doit automatiquement déclencher l'envoi d'un SMS au numéro enregistré.

Le SMS devra contenir :

- Le nom du parking.
- L'immatriculation.
- Le montant réglé.
- La référence du stationnement.
- Un lien sécurisé vers le ticket numérique.

### Exemple de SMS

Bonjour,

Votre stationnement est terminé.

Véhicule : AB 1234 CI  
Montant réglé : 4 000 FCFA  
Référence : PARK-20261215-0001

Consultez votre ticket numérique :
https://parking.example/t/xxxxxxxx

Merci de votre confiance.

Le contenu doit être suffisamment court pour limiter le nombre de segments SMS facturés.

## 3.2. Lien sécurisé vers le ticket

Le lien envoyé par SMS doit permettre au destinataire de :

- Consulter son ticket.
- Télécharger le ticket PDF.
- Vérifier les informations du stationnement.

Chaque ticket doit disposer d'un jeton de vérification aléatoire, difficile à deviner.

Le système devra prévoir :

- Une URL en HTTPS.
- Une durée de validité configurable.
- La possibilité de révoquer un lien.
- Une protection contre les consultations non autorisées.
- Une page de présentation responsive.

Le QR code du ticket pourra utiliser une adresse de vérification distincte, exposant uniquement les informations nécessaires à l'authentification du document.

## 3.3. Gestion du fournisseur SMS

L'application devra communiquer avec un fournisseur SMS externe à travers une interface générique.

Le fournisseur définitif sera choisi lors de la phase de mise en œuvre technique, selon sa disponibilité en Côte d'Ivoire, ses coûts, sa couverture opérateur et ses capacités d'API.

L'intégration devra permettre :

- L'envoi de SMS.
- La réception de la référence du message.
- La gestion des réponses API.
- La réception des notifications de livraison lorsqu'elles sont proposées.
- La gestion des erreurs.
- Les nouvelles tentatives d'envoi.

Le fournisseur ne doit pas être directement dépendant des modules de gestion des stationnements ou des paiements.

## 3.4. Exécution asynchrone

L'envoi SMS sera effectué en arrière-plan.

Le processus sera :

1. Création du ticket.
2. Enregistrement du ticket en base.
3. Création d'une tâche de livraison.
4. Exécution de la tâche par un worker.
5. Transmission au fournisseur SMS.
6. Enregistrement de la réponse du fournisseur.
7. Mise à jour du statut de livraison.

Une erreur de transmission SMS ne doit jamais annuler un paiement confirmé ou rouvrir un stationnement clôturé.

## 3.5. Gestion des échecs

En cas d'échec temporaire :

- L'application conserve la tâche.
- Le système effectue une nouvelle tentative selon une politique de reprise.
- Le statut est actualisé.
- L'administrateur peut consulter l'erreur.

En cas d'échec définitif :

- La livraison passe au statut Échec.
- Une nouvelle tentative manuelle peut être déclenchée par un utilisateur autorisé.
- Le ticket reste disponible dans l'historique.

Le système doit éviter les doubles envois provoqués par la reprise d'une tâche déjà acceptée par le fournisseur.

## 3.6. Statuts SMS

| Statut | Description |
|---|---|
| PENDING | Livraison en attente |
| PROCESSING | Envoi en cours |
| ACCEPTED | Fournisseur ayant accepté le message |
| DELIVERED | Message confirmé comme livré |
| FAILED | Échec de transmission |
| RETRYING | Nouvelle tentative programmée |

La distinction entre ACCEPTED et DELIVERED est obligatoire lorsqu'un fournisseur propose les accusés de livraison.

L'acceptation d'un message par le fournisseur ne prouve pas nécessairement sa réception sur le téléphone du destinataire.

# 4. PARTAGE MANUEL PAR WHATSAPP

## 4.1. Objectif

Permettre à l'agent de transmettre facilement le ticket PDF au destinataire via WhatsApp.

Le partage est déclenché manuellement par l'agent après la génération du ticket.

Aucune connexion automatisée à WhatsApp ne sera mise en place.

## 4.2. Bouton de partage

Après la génération du ticket, l'écran doit afficher :

- Télécharger le ticket.
- Partager sur WhatsApp.
- Imprimer le ticket.

Le bouton WhatsApp doit être visuellement identifiable.

## 4.3. Fonctionnement sur smartphone

Lorsque le navigateur le permet :

1. L'application récupère le PDF du ticket.
2. Elle vérifie que le partage de fichiers est pris en charge.
3. Elle ouvre la boîte de partage native du téléphone.
4. L'agent sélectionne WhatsApp.
5. Le destinataire est sélectionné ou renseigné.
6. L'agent confirme l'envoi dans WhatsApp.

Le mécanisme de partage natif doit être déclenché directement par une action de l'utilisateur.

## 4.4. Fonctionnement sur ordinateur

Lorsque le partage natif de fichiers n'est pas disponible :

1. L'application télécharge le PDF.
2. Elle ouvre une conversation WhatsApp Web ou WhatsApp Desktop avec le destinataire et un message prérempli, lorsque possible.
3. L'agent joint le PDF téléchargé ou partage le lien sécurisé du ticket.
4. L'agent valide l'envoi manuellement.

Le système ne doit pas prétendre avoir envoyé le message simplement parce que WhatsApp a été ouvert.

## 4.5. Message WhatsApp prérempli

Le texte proposé est :

Bonjour,

Voici votre ticket de stationnement.

Véhicule : AB 1234 CI  
Montant réglé : 4 000 FCFA  
Référence : PARK-20261215-0001

Merci de votre confiance.

Le message pourra être adapté aux informations disponibles.

## 4.6. Statuts du partage WhatsApp

Le partage manuel ne permet pas toujours de connaître l'état réel du message envoyé.

Les statuts suivants seront donc utilisés :

| Statut | Description |
|---|---|
| NOT_STARTED | Aucun partage initié |
| READY | Ticket prêt à être partagé |
| SHARE_OPENED | Interface de partage ouverte |
| AGENT_CONFIRMED | Agent ayant confirmé le partage |
| NOT_SHARED | Partage abandonné ou non effectué |

Le statut AGENT_CONFIRMED correspond à une déclaration de l'agent et ne constitue pas un accusé de réception WhatsApp.

L'application ne doit jamais afficher « Message livré » pour un partage manuel sans preuve technique correspondante.

# 5. COMPORTEMENT EN CAS DE PROBLÈME

| Situation | Comportement attendu |
|---|---|
| Fournisseur SMS indisponible | Ticket conservé, SMS mis en attente |
| Numéro invalide | Alerte et mode alternatif de remise |
| Téléphone du propriétaire éteint | Livraison dépendante du fournisseur, statut consultable |
| Erreur SMS définitive | Ticket disponible, possibilité de réessayer |
| WhatsApp indisponible | Téléchargement PDF toujours disponible |
| Navigateur incompatible avec le partage de fichiers | Téléchargement et ouverture WhatsApp Web |
| Absence d'Internet après validation | Ticket conservé localement provisoirement jusqu'à synchronisation |
| Échec de synchronisation | Aucun ticket définitif annoncé comme envoyé |
| Double déclenchement de l'envoi SMS | Protection contre le double envoi |

# 6. MODIFICATIONS DU MODÈLE DE DONNÉES

## 6.1. ParkingSessions

Ajouter les champs :

- recipient_phone
- recipient_phone_normalized
- recipient_consent
- recipient_consent_at

Ces informations seront enregistrées pour chaque session de stationnement.

## 6.2. Tickets

Conserver :

- id
- parking_session_id
- ticket_number
- verification_token
- pdf_path
- issued_at

## 6.3. TicketDeliveries

Créer une nouvelle entité pour tracer les livraisons.

Champs :

- id
- ticket_id
- channel
- recipient
- status
- provider
- provider_message_id
- attempt_count
- last_error
- requested_at
- submitted_at
- delivered_at
- created_at
- updated_at

Valeurs possibles de channel :

- SMS
- WHATSAPP_MANUAL

Chaque canal doit disposer de son propre historique.

Un ticket peut ainsi avoir une livraison SMS et plusieurs tentatives de partage manuel WhatsApp.

## 6.4. Outbox / Delivery Jobs

Ajouter un mécanisme de tâches persistantes pour les opérations de transmission.

Champs principaux :

- id
- event_uuid
- event_type
- payload
- status
- attempt_count
- available_at
- processed_at
- last_error

La création du ticket et l'enregistrement de la tâche SMS doivent être cohérents, idéalement dans une même transaction PostgreSQL.

# 7. ARCHITECTURE TECHNIQUE MISE À JOUR

La stack globale reste inchangée.

| Couche | Technologie |
|---|---|
| Frontend | Nuxt 4 / Vue 3 |
| Langage | TypeScript |
| UI | Tailwind CSS / shadcn-vue |
| Backend | NestJS |
| API | REST |
| Base de données | PostgreSQL |
| ORM | Prisma |
| PWA | Vite PWA / Workbox |
| Offline | Dexie.js / IndexedDB |
| Temps réel | Socket.IO |
| PDF | PDFKit |
| QR Code | qrcode |
| SMS | Fournisseur SMS via API |
| File de tâches | PostgreSQL Outbox + Worker NestJS |
| Tests | Vitest / Playwright |

## 7.1. Nouveau module backend

Créer le module :

ticket-delivery/

Structure proposée :

ticket-delivery/
- ticket-delivery.module.ts
- ticket-delivery.service.ts
- ticket-delivery.controller.ts
- ticket-delivery.repository.ts
- channels/
  - delivery-channel.interface.ts
  - sms/
    - sms.service.ts
    - sms-provider.interface.ts
    - sms-webhook.controller.ts
  - whatsapp/
    - whatsapp-share.service.ts
- workers/
  - sms-delivery.worker.ts
- dto/
- entities/

## 7.2. Responsabilités du module

Le module devra :

- Recevoir une demande de livraison de ticket.
- Identifier le destinataire.
- Choisir le canal.
- Préparer le contenu du message.
- Enregistrer la demande.
- Ajouter une tâche d'envoi SMS.
- Exécuter les tentatives d'envoi.
- Recevoir les notifications du fournisseur.
- Actualiser les statuts.
- Permettre le renvoi autorisé d'un SMS.
- Consulter l'historique des livraisons.

Le service WhatsApp manuel sera principalement piloté par le frontend.

Le backend fournit le PDF, le lien sécurisé et les informations nécessaires au partage.

# 8. NOUVEAU PARCOURS TECHNIQUE DE SORTIE

Après la confirmation du paiement, le backend effectue les opérations suivantes :

1. Vérification du stationnement actif.
2. Calcul du montant définitif.
3. Confirmation de la transaction.
4. Clôture du stationnement.
5. Génération du numéro de ticket.
6. Génération du PDF.
7. Conservation du document.
8. Création d'un lien sécurisé.
9. Création d'une tâche SMS.
10. Transmission du ticket au service de livraison.
11. Retour du résultat de l'envoi à l'application.

Le frontend affiche ensuite :

- Ticket disponible.
- SMS en attente ou envoyé.
- Bouton Partager sur WhatsApp.
- Bouton Télécharger le PDF.
- Bouton Imprimer.

La livraison SMS et le partage WhatsApp ne doivent pas être des conditions de validation financière du stationnement.

# 9. MODIFICATION DE L'INTERFACE UTILISATEUR

## 9.1. Formulaire d'entrée

Ajouter :

- Numéro du destinataire.
- Indicatif international.
- Information sur la livraison SMS.
- Consentement / information appropriée.

## 9.2. Fiche de stationnement

Afficher le numéro de téléphone associé au stationnement.

## 9.3. Écran de sortie

Après confirmation du paiement, afficher une zone de livraison du ticket.

Cette zone indique :

- Destinataire.
- Numéro de téléphone.
- État de la livraison SMS.
- Accès au partage WhatsApp.

## 9.4. Écran du ticket

Actions :

- Télécharger PDF.
- Partager sur WhatsApp.
- Imprimer.
- Copier le lien sécurisé.

## 9.5. Historique

Ajouter une colonne ou un panneau de suivi de livraison.

Exemple :

| Ticket | SMS | WhatsApp |
|---|---|---|
| PARK-0001 | Delivered | Agent confirmé |
| PARK-0002 | Pending | Non partagé |
| PARK-0003 | Failed | Agent confirmé |

## 9.6. Tableau de bord

Ajouter éventuellement des indicateurs administratifs :

- SMS en attente.
- SMS en échec.
- SMS livrés.
- Tickets nécessitant une intervention.

Ces indicateurs sont destinés à la supervision et ne doivent pas encombrer l'espace de travail quotidien des agents.

# 10. BACKLOG JIRA MIS À JOUR

## EPIC 12 — Livraison des tickets

| ID | User Story | Priorité |
|---|---|---|
| DEL-01 | Ajouter le numéro du destinataire à l'entrée | P0 |
| DEL-02 | Normaliser les numéros internationaux | P0 |
| DEL-03 | Enregistrer le consentement / l'information de livraison | P0 |
| DEL-04 | Créer le module Ticket Delivery | P0 |
| DEL-05 | Créer l'interface générique SMS | P0 |
| DEL-06 | Connecter le fournisseur SMS | P0 |
| DEL-07 | Générer un lien sécurisé pour chaque ticket | P0 |
| DEL-08 | Envoyer automatiquement un SMS après la sortie | P0 |
| DEL-09 | Enregistrer les références des messages | P0 |
| DEL-10 | Gérer les accusés de livraison | P1 |
| DEL-11 | Gérer les erreurs et tentatives | P0 |
| DEL-12 | Ajouter le bouton WhatsApp | P0 |
| DEL-13 | Partager le PDF par partage natif | P0 |
| DEL-14 | Prévoir le fallback WhatsApp Web | P0 |
| DEL-15 | Permettre le téléchargement du ticket | P0 |
| DEL-16 | Historiser les partages manuels | P1 |
| DEL-17 | Permettre de relancer un SMS | P1 |
| DEL-18 | Afficher les statuts de livraison | P0 |

# 11. CRITÈRES DE RECETTE SPÉCIFIQUES

| N° | Scénario | Résultat attendu |
|---|---|---|
| 1 | Entrée avec numéro valide | Numéro enregistré |
| 2 | Entrée avec numéro invalide | Validation refusée |
| 3 | Stationnement sans destinataire | Parcours alternatif avec motif |
| 4 | Sortie et paiement confirmés | Ticket créé |
| 5 | Ticket créé | Tâche SMS générée |
| 6 | SMS accepté par fournisseur | Statut ACCEPTED |
| 7 | Accusé de livraison reçu | Statut DELIVERED |
| 8 | Fournisseur indisponible | Tâche conservée |
| 9 | Erreur temporaire | Nouvelle tentative |
| 10 | Nouvelle tentative | Pas de doublon non contrôlé |
| 11 | Partage WhatsApp sur Android compatible | PDF proposé au partage natif |
| 12 | Partage WhatsApp sur ordinateur | WhatsApp Web et solution de partage proposés |
| 13 | Annulation du partage | Statut non partagé |
| 14 | Téléchargement du ticket | PDF accessible |
| 15 | SMS en échec | Ticket toujours disponible |
| 16 | Reprise de synchronisation | Livraison déclenchée après validation serveur |
| 17 | Nouvelle consultation de l'historique | Statuts de livraison conservés |

# 12. RÈGLES DE SÉCURITÉ

- Les clés API SMS doivent rester exclusivement côté backend.
- Les identifiants du fournisseur doivent être conservés dans des variables d'environnement ou un gestionnaire de secrets.
- Les numéros de téléphone ne doivent pas apparaître inutilement dans les journaux techniques.
- Les liens des tickets doivent utiliser des jetons non devinables.
- Les documents PDF ne doivent pas être stockés dans un répertoire public sans contrôle.
- Les notifications fournisseur doivent être vérifiées et traitées de manière idempotente.
- Les tentatives d'envoi doivent être historisées.
- L'accès aux informations de livraison doit respecter les permissions des utilisateurs.

# 13. PÉRIMÈTRE FINAL DE LA LIVRAISON DES TICKETS

Le MVP comprend désormais :

1. Collecte du numéro du destinataire à l'entrée.
2. Conservation du numéro dans le stationnement.
3. Génération automatique du ticket PDF.
4. Génération d'une URL sécurisée.
5. Envoi automatique du SMS.
6. Historique des tentatives SMS.
7. Suivi de livraison lorsque le fournisseur le permet.
8. Partage manuel du PDF sur WhatsApp.
9. Téléchargement du PDF.
10. Solution de secours en cas d'échec d'envoi.

Ne sont pas inclus :

- Envoi WhatsApp automatique.
- Automatisation de WhatsApp Web.
- Bibliothèque WhatsApp non officielle.
- API WhatsApp Business.
- Confirmation automatique de lecture WhatsApp.

---

# 14. DÉCISION ARCHITECTURALE FINALE

Le système de livraison doit être indépendant du fonctionnement du stationnement.

La génération du ticket est une opération métier liée à la clôture du stationnement.

La livraison est une opération complémentaire pouvant échouer sans remettre en cause le paiement ou la clôture.

Le SMS sera géré par le backend et envoyé automatiquement.

WhatsApp sera utilisé comme canal de partage manuel, avec assistance de l'application.

Cette architecture permet de conserver une application simple, maîtrisée et évolutive, tout en donnant au propriétaire du véhicule plusieurs possibilités pour récupérer son justificatif de stationnement.