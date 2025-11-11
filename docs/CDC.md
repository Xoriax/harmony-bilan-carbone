# Cahier des charges — Site web de l’association Harmony

## 1 Contexte & objectifs

* **Contexte** : Harmony souhaite lancer un site web permettant aux adhérents/partenaires de réaliser un **bilan carbone simplifié** via un **questionnaire par catégories**.
* **Objectif principal** : collecter des réponses, **calculer l’empreinte carbone** des associations grâce aux **données de l’API myCO2 Impact**, puis **afficher des résultats** et compiler les résultats.

## 2 Périmètre (MVP)

* Une **landing page** présentant Harmony.
* Un **questionnaire par catégories** (ex. : Énergie, Transport, Alimentation/Événements, Achats/Matériel, Déchets, Numérique…).
* **Appel à l’API myCO2 Impact** pour transformer les réponses en **estimations d’émissions**.
* **Tableau de bord** avec résultats, comparatifs (vs moyenne).
* **Exports** (PDF/CSV) et **partage** (lien privé).
* **Back‑office** simple pour gérer catégories, questions, barèmes, et consulter statistiques.

## 3 Personas & parcours clés

* **Individu/référent efrei for good** : souhaite évaluer son impact personnel lié aux activités d’Harmony (ou à un événement). Parcours : Landing → Inscription → Questionnaire → Résultats → Conseils → Export.
* **Individu/référent efrei for good** : réalise le bilan des événements et activitées de l'association (inputs spécifiques : nb participants, transport, catering, scène…). Parcours : Nouveau bilan annuel → Résultats → Partage.
* **Administrateur Harmony** : configure les catégories/questions, suit les KPI agrégés.

## 4 Fonctionnalités détaillées (MVP)

### 4.1 Questionnaire par catégories

* **Types de questions** : numérique, choix unique, choix multiple, curseur, oui/non, estimation guidée.
* **Aide contextuelle** : infobulles, exemples, unités.
* **Sauvegarde** : auto‑save brouillon, reprise plus tard.
* **Validation** : champs obligatoires, bornes, unités.

### 4.2 Calcul & résultats

* **Appels API myCO2 Impact** : envoi des données structurées (cf. §8), récupération des **facteurs d’émission** / **estimations** par catégorie.
* **Agrégation** : total annuel, breakdown par catégorie, indicateurs par unité (kgCO₂e, tCO₂e).
* **Visualisations** : camembert par catégorie, barres comparatives, évolution (si historique).

### 4.3 Tableau de bord

* **Cartes‑résumé** (total, top 3 postes), **graphes**, **historique des bilans**.
* **Exports** : PDF (rapport synthèse), CSV (données brutes anonymisées).

### 4.4 Back‑office (admin)

* CRUD **Catégories** / **Questions** (libellé, type, unité, aide, obligatoire, ordre, dépendances).
* **Mappings API** (clé/valeur pour chaque question → champ attendu par myCO2 Impact).
* **Gestion des barèmes internes** (si complément aux facteurs API).

## 5 Pile technique cible (indicative)

* **Frontend** : React/Vite + TypeScript, state manager léger, graphique (Chart.js/Recharts), SSR/SSG (Next.js en option).
* **Backend API** : Node.js (Express/Nest) **ou** Symfony (PHP) selon compétences de l’équipe.
* **Base de données** : PostgreSQL (ou MongoDB si schéma très flexible).
* **Auth** : JWT (accès utilisateur) + clé/secret pour myCO2 Impact côté serveur.
* **CI/CD** : GitLab CI, déploiement Docker, hébergement (PaaS/VM), sauvegardes quotidiennes.
* **Observabilité** : logs centralisés, métriques (Prometheus/Grafana) si dispo, Sentry pour erreurs.

## 6 Modèle de données (MVP)

* **association**(email ref rse, dateCréation)
* **Bilan**(id, userId, contexte: {type: "assos sportive,artistique,humanitaire ect...}, statut: brouillon|soumis|calculé, résultats: json, date)
* **Réponse**(id, bilanId, questionId, valeur, unité)
* **Question**(id, catégorieId, type, libellé, aide, obligatoire, unité, ordre, mappingApiKey)
* **Catégorie**(id, nom, ordre)
* **Mapping API**(id, questionId, apiFieldPath, transform)

## 8 Intégration API myCO2 Impact (hypothèses à valider)

* **Authentification** : API key/secret, éventuellement OAuth2 (à confirmer). Stockage sécurisé (vault/variables CI).
* **Principaux endpoints** (exemples à adapter) :

  * `GET /factors` : récupérer facteurs d’émission par poste.
  * `POST /estimate` : envoyer un **payload normalisé** et recevoir émissions par catégorie et total.
* **Contrats d’échange (exemple)** :

```json
{
  "context": {"scope": "event|individual", "period": "2025"},
  "answers": {
    "energy.electricity.kwh": 1250,
    "transport.train.km": 4800,
    "transport.car.km": 600,
    "food.catering.meat_ratio": 0.3,
    "waste.kg": 120
  }
}
```

* **Rate‑limit & quotas** : à confirmer (mettre en cache les facteurs, batcher les appels, retries exponential backoff).
* **Gestion des erreurs** : timeouts, 4xx (validation), 5xx (fallback : calcul local approximatif, bannière d’info utilisateur).
* **Traçabilité** : journaliser `requestId`, payload filtré (sans PII), temps de réponse.

## 9 UX/UI (principes)

* Design **sobre et léger**, lisible, contrasté.
* **Stepper** par catégories, barre de progression, sauvegarde auto.
* **Unités claires** et convertisseur (kWh↔€ si utile).
* **Feedback** immédiat (erreurs, manquants), recommandations contextualisées.

## 10 KPI & métriques de succès

* Taux de complétion du questionnaire.
* Nombre de bilans créés.
* Réduction moyenne estimée (après actions) — si suivi longitudinal.

## 11 Recette & tests

* **Unitaires** (front/back), **intégration** (API distante), **E2E** (Cypress/Playwright).
 
## 12 Gouvernance & rôles

* **Product Owner Harmony** : priorisation, validation fonctionnelle.
* **Lead Tech** : architecture, qualité code, sécurité.
* **Designer/UX** : flux, maquettes, design system.
* **Dev Front/Back** : implémentation.
* **QA** : stratégie de tests, automatisation.


## 13 Annexes

* **Glossaire** : kgCO₂e, facteur d’émission, catégorie, scope.
* **Checklist RGPD** : base légale, DPA, mentions, consentement, purge.
* **Convention de nommage** pour `answers.*` et `mappingApiKey`.
