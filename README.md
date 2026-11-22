# Interface Utilisateur Web — « DriveEasy » (Frontend Angular 22 Bonus)

Cette application frontend web moderne a été développée dans le cadre du projet **DriveEasy** (Bonus jusqu'à +4 points) pour permettre aux agents d'agence de piloter l'ensemble de la flotte et le cycle de vie des locations.

---

## 1. Fonctionnalités & Pages Réalisées

Conformément à la section **6.2 du cahier des charges**, l'application implémente tous les écrans attendus avec composants standalone :

* **`/dashboard` — Tableau de Bord Direction** :
  * Indicateurs visuels (KPIs) : Véhicules disponibles / loués / en maintenance.
  * Suivi du chiffre d'affaires global et mensuel.
  * Suivi des locations en cours et récapitulatif de la flotte.
* **`/vehicules` — Catalogue des Véhicules** :
  * Grille de cartes responsive avec images et badges de statut.
  * Filtres combinés : recherche par mot-clé, carburant, statut, réglette de prix maximum.
* **`/vehicules/new` & `/vehicules/:id/edit` — Formulaire Véhicule** :
  * Formulaire réactif (`ReactiveFormsModule`) avec validations complètes.
  * Gestion du statut, des caractéristiques techniques et du prix.
* **`/clients` — Répertoire de la Clientèle** :
  * Tableau dynamique avec recherche temps-réel (nom, prénom, CIN, email).
  * Badges de fidélité (`STANDARD`, `FIDELE`, `VIP`).
  * Détection et alerte visuelle automatique si le permis de conduire est expiré.
* **`/clients/:id` — Fiche Client Approfondie** :
  * Informations complètes d'identité et contact.
  * Panneau de contrôle d'éligibilité (évaluation de l'âge ≥ 21 ans et validité du permis).
  * Historique complet des locations passées et en cours du client.
* **`/locations/new` — Assistant de Réservation en Étapes (Stepper)** :
  * Étape 1 : Choix du client et vérification immédiate de son éligibilité.
  * Étape 2 : Définition de la période (dates début et fin).
  * Étape 3 : Liste des véhicules disponibles pour la période.
  * Étape 4 : Devis instantané avec calcul automatique de la remise fidélité et validation.
* **`/locations` — Gestion du Cycle de Vie des Locations** :
  * Liste filtrable par statut (`RESERVEE`, `EN_COURS`, `TERMINEE`, `ANNULEE`).
  * Bouton d'action **Départ** (passe le véhicule à `LOUE` en temps réel).
  * Bouton d'action **Retour** (ouvre l'écran de restitution).
  * Bouton d'action **Annuler** (libère le véhicule).
* **`/locations/:id/retour` — Enregistrement du Retour & Restitution** :
  * Saisie du kilométrage réel au compteur.
  * Calcul automatique des pénalités de retard (1.5 × tarif journalier par jour de retard).
  * **Facture et récapitulatif final imprimable** (avec bouton d'impression navigateur).

---

## 2. Architecture & Communication

* **Point d'Entrée Unique** : L'application communique exclusivement avec l'**API Gateway** sur le port `8080` (`http://localhost:8080/api/...`).
* Aucun appel direct vers les microservices métier n'est effectué, respectant strictement le principe de passerelle.
* Support du **CORS** activé sur la Gateway pour l'origine `http://localhost:4200`.

---

## 3. Installation et Lancement Pas à Pas

### Prérequis
* Node.js version 20 ou supérieure (testé avec Node v22.23.4)
* npm (testé avec npm 10.9)

### Installation des dépendances
```bash
cd driveeasy-frontend
npm install
```

### Lancement du serveur de développement
```bash
npm start
# ou bien : npx ng serve --port 4200
```

L'application est immédiatement accessible dans votre navigateur à l'adresse :
👉 **http://localhost:4200**
