Spécification — Application démonstrative de gestion de notes

1. Objectif

Créer une application démonstrative complète permettant de gérer des notes personnelles.

L’objectif n’est pas seulement d’avoir une petite application fonctionnelle, mais aussi de montrer une approche propre de développement logiciel avec :

* des spécifications claires avant de coder ;
* une architecture simple mais réaliste ;
* une API backend ;
* une base de données persistante ;
* un frontend pour interagir avec l’application ;
* une containerisation avec Docker ;
* des tests automatisés ;
* une logique de validation à chaque commit.

L’application doit pouvoir être utilisée comme projet d’apprentissage ou comme démonstrateur pour travailler avec un assistant IA de développement.

⸻

2. Fonctionnalités principales

2.1 Gestion des notes

L’utilisateur doit pouvoir :

Fonction	Description
Créer une note	Ajouter une nouvelle note avec un titre et un contenu
Voir toutes les notes	Afficher la liste des notes existantes
Voir une note	Consulter le détail d’une note spécifique
Modifier une note	Mettre à jour le titre ou le contenu d’une note
Supprimer une note	Éliminer une note existante

⸻

3. Modèle de données

3.1 Entité Note

Une note contient les champs suivants :

Note
- id: identifiant unique
- title: titre de la note
- content: contenu de la note
- created_at: date de création
- updated_at: date de dernière modification

3.2 Exemple JSON

{
  "id": 1,
  "title": "Ma première note",
  "content": "Ceci est le contenu de ma première note.",
  "created_at": "2026-06-08T10:00:00Z",
  "updated_at": "2026-06-08T10:00:00Z"
}

⸻

4. Backend API

4.1 Choix technique proposé

Pour une application démonstrative propre et facile à tester :

Backend: FastAPI
Langage: Python
Base de données: PostgreSQL
ORM: SQLAlchemy
Validation: Pydantic
Tests: Pytest

FastAPI est un bon choix parce qu’il permet de créer rapidement une API claire, typée, documentée automatiquement, et facile à tester.

⸻

5. Endpoints API

5.1 Créer une note

POST /notes

Code HTTP attendu :

201 Created

Body

{
  "title": "Titre de la note",
  "content": "Contenu de la note"
}

Réponse attendue

{
  "id": 1,
  "title": "Titre de la note",
  "content": "Contenu de la note",
  "created_at": "2026-06-08T10:00:00Z",
  "updated_at": "2026-06-08T10:00:00Z"
}

⸻

5.2 Lister toutes les notes

GET /notes

Code HTTP attendu :

200 OK

Les notes sont triées par `created_at` décroissant, puis par `id` décroissant
pour garantir un ordre stable.

Réponse attendue

[
  {
    "id": 1,
    "title": "Titre de la note",
    "content": "Contenu de la note",
    "created_at": "2026-06-08T10:00:00Z",
    "updated_at": "2026-06-08T10:00:00Z"
  }
]

⸻

5.3 Voir une note spécifique

GET /notes/{note_id}

Code HTTP attendu :

200 OK

Exemple

GET /notes/1

Réponse attendue

{
  "id": 1,
  "title": "Titre de la note",
  "content": "Contenu de la note",
  "created_at": "2026-06-08T10:00:00Z",
  "updated_at": "2026-06-08T10:00:00Z"
}

⸻

5.4 Modifier une note

PUT /notes/{note_id}

Code HTTP attendu :

200 OK

`PUT` remplace entièrement les champs modifiables de la note. `title` et
`content` sont donc tous les deux obligatoires. Une mise à jour partielle avec
`PATCH` ne fait pas partie du MVP.

Body

{
  "title": "Nouveau titre",
  "content": "Nouveau contenu"
}

Réponse attendue

{
  "id": 1,
  "title": "Nouveau titre",
  "content": "Nouveau contenu",
  "created_at": "2026-06-08T10:00:00Z",
  "updated_at": "2026-06-08T11:00:00Z"
}

⸻

5.5 Supprimer une note

DELETE /notes/{note_id}

Code HTTP attendu :

200 OK

Réponse attendue

{
  "message": "Note deleted successfully"
}

⸻

6. Validation des données

6.1 Règles métier

Champ	Règle
title	obligatoire
title	minimum 1 caractère après suppression des espaces en début et fin
title	maximum 200 caractères
content	obligatoire
content	peut être vide et peut être long
id	généré automatiquement
created_at	généré automatiquement
updated_at	mis à jour à chaque modification

Règles complémentaires :

- un titre composé uniquement d’espaces est invalide ;
- le titre est stocké après suppression des espaces en début et fin ;
- le contenu est conservé exactement comme envoyé ;
- `id` doit être un entier strictement positif ;
- les dates sont générées côté serveur, stockées avec fuseau horaire et
  exposées en UTC au format ISO 8601 ;
- `created_at` ne change jamais après la création ;
- `updated_at` est actualisé à chaque modification ;
- le client ne peut pas fournir `id`, `created_at` ou `updated_at`.

6.2 Erreurs attendues

Note inexistante

GET /notes/999

Réponse :

{
  "detail": "Note not found"
}

Code HTTP :

404 Not Found

La même réponse `404` avec `{"detail": "Note not found"}` est utilisée pour
GET, PUT et DELETE lorsqu’une note n’existe pas.

Titre vide

{
  "title": "",
  "content": "Contenu valide"
}

Réponse attendue :

422 Unprocessable Entity

⸻

7. Frontend

7.1 Choix technique proposé

Frontend: React
Build tool: Vite
Langage: TypeScript
Routage: React Router
Appels API: fetch
Tests: Vitest + React Testing Library

7.2 Pages principales

Page	Description
Liste des notes	Affiche toutes les notes
Détail d’une note	Affiche une note complète
Création de note	Formulaire pour créer une note
Édition de note	Formulaire pour modifier une note
Suppression	Bouton de suppression avec confirmation

7.3 Routes frontend

Route	Page
/	Liste des notes
/notes/new	Création d’une note
/notes/{note_id}	Détail d’une note
/notes/{note_id}/edit	Édition d’une note
Toute autre route	Page 404 frontend

⸻

8. Comportement frontend attendu

8.1 Liste des notes

L’utilisateur doit voir :

* le titre de chaque note ;
* une partie du contenu ;
* la date de création ;
* un bouton pour ouvrir la note ;
* un bouton pour modifier la note ;
* un bouton pour supprimer la note.

La liste doit également gérer explicitement :

- l’état de chargement ;
- l’état vide ;
- les erreurs de chargement ;
- un aperçu du contenu tronqué uniquement par l’affichage CSS.

8.2 Formulaire de création

Champs :

- title
- content

Actions :

- Save
- Cancel

Le bouton Save est désactivé pendant l’envoi afin d’empêcher les doubles
soumissions. Après une création réussie, l’utilisateur est redirigé vers le
détail de la nouvelle note. Cancel retourne à la liste sans enregistrer.

8.3 Formulaire d’édition

Même logique que la création, mais avec les valeurs déjà pré-remplies.

Après une modification réussie, l’utilisateur est redirigé vers le détail de
la note mise à jour.

8.4 Suppression

- une confirmation est obligatoire avant l’appel API ;
- l’annulation de la confirmation ne déclenche aucun appel API ;
- le bouton est désactivé pendant la suppression ;
- après succès, l’utilisateur revient à la liste ;
- en cas d’échec, l’erreur est affichée et la page actuelle est conservée.

8.5 Accessibilité et compatibilité

- utiliser du HTML sémantique ;
- associer chaque champ de formulaire à un label ;
- permettre l’utilisation au clavier ;
- conserver un indicateur de focus visible ;
- annoncer les états de chargement et les erreurs de manière accessible ;
- fournir un contraste lisible ;
- créer une interface responsive à partir de 320 px de largeur ;
- prendre en charge les versions courantes de Chrome, Firefox, Safari et Edge.

⸻

9. Base de données

9.1 Choix proposé

PostgreSQL

9.2 Table notes

CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

9.3 Initialisation

Au démarrage de l’environnement Docker, la base de données doit être initialisée automatiquement.

Alembic est l’unique source de vérité pour le schéma.

- Le conteneur backend exécute `alembic upgrade head` avant de démarrer
  Uvicorn.
- Aucun `db/init.sql` ne doit dupliquer la création des tables.
- `Base.metadata.create_all()` ne doit pas être utilisé pour initialiser le
  schéma en production.
- Les migrations doivent supporter un aller-retour
  `upgrade head -> downgrade base -> upgrade head`.

⸻

10. Dockerisation

10.1 Services Docker

L’application doit être composée de trois services principaux :

1. database
2. backend
3. frontend

10.2 Exemple de structure Docker

docker-compose.yml
backend/Dockerfile
frontend/Dockerfile
backend/alembic.ini
backend/alembic/

10.3 Exemple docker-compose.yml

services:
  database:
    image: postgres:16
    environment:
      POSTGRES_USER: ${POSTGRES_USER:-notes_user}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-notes_password}
      POSTGRES_DB: ${POSTGRES_DB:-notes_db}
    ports:
      - "5432:5432"
    volumes:
      - notes_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $$POSTGRES_USER -d $$POSTGRES_DB"]
      interval: 5s
      timeout: 5s
      retries: 5
  backend:
    build:
      context: ./backend
    environment:
      DATABASE_URL: postgresql://${POSTGRES_USER:-notes_user}:${POSTGRES_PASSWORD:-notes_password}@database:5432/${POSTGRES_DB:-notes_db}
      CORS_ORIGINS: '["http://localhost:3000"]'
    ports:
      - "8000:8000"
    depends_on:
      database:
        condition: service_healthy
    healthcheck:
      test:
        [
          "CMD",
          "python",
          "-c",
          "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')"
        ]
      interval: 5s
      timeout: 5s
      retries: 5
  frontend:
    build:
      context: ./frontend
      args:
        VITE_API_URL: http://localhost:8000
    ports:
      - "3000:80"
    depends_on:
      backend:
        condition: service_healthy
volumes:
  notes_data:

⸻

11. Architecture du projet

11.1 Structure recommandée

notes-app/
├── .cursor/
│   └── rules/
│       └── project.mdc
├── .github/
│   └── workflows/
│       └── ci.yml
├── README.md
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── alembic.ini
│   ├── alembic/
│   ├── pyproject.toml
│   ├── src/
│   │   └── notes_app/
│   │       ├── main.py
│   │       ├── config.py
│   │       ├── database.py
│   │       ├── models.py
│   │       ├── schemas.py
│   │       ├── repositories/
│   │       │   └── notes_repository.py
│   │       ├── services/
│   │       │   └── notes_service.py
│   │       └── api/
│   │           └── notes_routes.py
│   └── tests/
│       ├── unit/
│       │   └── test_notes_service.py
│       └── integration/
│           └── test_notes_api.py
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── api/
│   │   │   └── notesApi.ts
│   │   ├── components/
│   │   │   ├── NoteList.tsx
│   │   │   ├── NoteForm.tsx
│   │   │   └── NoteDetail.tsx
│   │   ├── pages/
│   │   └── test/
│   │       └── setup.ts
│   └── vite.config.ts

⸻

12. Tests

12.1 Objectif des tests

Les tests doivent vérifier que l’application fonctionne correctement et que chaque changement de code ne casse pas le comportement existant.

Le but est d’avoir un filet de sécurité quand l’assistant IA génère ou modifie du code.

⸻

12.2 Types de tests

Type de test	Objectif
Unit tests	Tester une fonction ou une classe isolée
Integration tests	Tester l’API avec la base de données
Frontend tests	Tester le comportement des composants React
End-to-end tests	Tester le flux complet utilisateur, optionnel

⸻

13. Tests backend

13.1 Unit tests

Exemples à tester :

- création d’une note valide
- refus d’une note avec titre vide
- modification d’une note existante
- erreur si la note n’existe pas
- suppression d’une note

13.2 Integration tests

Exemples :

POST /notes crée une note en base
GET /notes retourne la liste des notes
GET /notes/{id} retourne la bonne note
PUT /notes/{id} modifie la note
DELETE /notes/{id} supprime la note

13.3 Exemple de test API

def test_create_note_returns_created_note(client):
    response = client.post(
        "/notes",
        json={
            "title": "Test note",
            "content": "This is a test note"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Test note"
    assert data["content"] == "This is a test note"
    assert "id" in data
    assert "created_at" in data
    assert "updated_at" in data

⸻

14. Tests frontend

14.1 Composants à tester

- NoteList
- NoteForm
- NoteDetail

14.2 Comportements à tester

- les notes sont affichées
- le formulaire bloque une note sans titre
- le bouton save déclenche la création
- le bouton delete demande confirmation
- une erreur API est affichée à l’utilisateur

⸻

15. CI/CD

15.1 Objectif

À chaque commit, les tests doivent être exécutés automatiquement.

L’objectif est simple :

Si un changement casse quelque chose, on doit le savoir immédiatement.

⸻

15.2 Pipeline recommandé avec GitHub Actions

name: CI
on:
  push:
  pull_request:
jobs:
  backend-tests:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_USER: notes_user
          POSTGRES_PASSWORD: notes_password
          POSTGRES_DB: notes_test_db
        ports:
          - 5432:5432
        options: >-
          --health-cmd "pg_isready -U notes_user -d notes_test_db"
          --health-interval 5s
          --health-timeout 5s
          --health-retries 5
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - name: Install backend dependencies
        working-directory: backend
        run: |
          pip install -e ".[dev]"
      - name: Run backend tests
        working-directory: backend
        env:
          DATABASE_URL: postgresql://notes_user:notes_password@localhost:5432/notes_test_db
        run: |
          pytest
  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
      - name: Set up Node
        uses: actions/setup-node@v4
        with:
          node-version: "22"
      - name: Install frontend dependencies
        working-directory: frontend
        run: npm ci
      - name: Run frontend tests
        working-directory: frontend
        run: npm test

⸻

16. Qualité de code

16.1 Backend

Outils recommandés :

ruff
mypy
pytest
coverage

16.2 Frontend

Outils recommandés :

eslint
prettier
typescript
vitest

16.3 Commandes attendues

# Backend
pytest
ruff check .
mypy src
# Frontend
npm test
npm run lint
npm run build

⸻

17. Règles pour le développement avec IA

17.1 Principe général

L’assistant IA ne doit pas simplement générer du code au hasard. Il doit suivre les spécifications et valider chaque étape avec des tests.

17.2 Règles proposées

1. Lire les specs avant de coder.
2. Ne pas modifier plusieurs couches en même temps sans raison.
3. Écrire ou adapter les tests avant ou pendant l’implémentation.
4. Lancer les tests après chaque changement important.
5. Ne jamais considérer une tâche comme terminée si les tests échouent.
6. Expliquer les décisions techniques importantes.
7. Garder une architecture simple.
8. Ne pas ajouter de complexité inutile.

⸻

18. Workflow de développement recommandé

18.1 Étapes

1. Créer la structure du projet
2. Créer docker-compose.yml
3. Créer la base PostgreSQL
4. Créer le backend FastAPI
5. Ajouter le modèle Note
6. Ajouter les routes CRUD
7. Ajouter les tests backend
8. Créer le frontend React
9. Connecter le frontend à l’API
10. Ajouter les tests frontend
11. Ajouter GitHub Actions
12. Documenter le projet dans README.md

⸻

19. Definition of Done

Une tâche est considérée terminée seulement si :

- le code fonctionne localement ;
- les tests unitaires passent ;
- les tests d’intégration passent ;
- le frontend compile ;
- Docker Compose démarre tous les services ;
- l’API est accessible ;
- le frontend peut créer, afficher, modifier et supprimer des notes ;
- la documentation est à jour.

⸻

20. Commandes attendues pour lancer le projet

20.1 Lancement complet

docker compose up --build

20.2 Accès aux services

Frontend: http://localhost:3000
Backend API: http://localhost:8000
Documentation API: http://localhost:8000/docs
Database: localhost:5432

⸻

21. README attendu

Le fichier README.md doit contenir :

- description du projet
- architecture générale
- technologies utilisées
- instructions d’installation
- instructions Docker
- endpoints API
- commandes de test
- règles de contribution
- explication du pipeline CI

⸻

22. Prompt initial pour l’assistant IA de développement

You are an AI software development assistant.
We are building a demonstrative full-stack Notes application.
Before writing code, read the project specifications carefully.
The application must include:
- A FastAPI backend
- A PostgreSQL database
- A React + TypeScript frontend
- Docker Compose orchestration
- Unit tests
- Integration tests
- GitHub Actions CI
Core features:
- Create notes
- Read all notes
- Read one note
- Update notes
- Delete notes
Development rules:
1. Follow the existing specifications.
2. Keep the architecture simple and clean.
3. Do not introduce unnecessary complexity.
4. Write tests for every important behavior.
5. Run tests after each meaningful change.
6. Do not mark a task as complete if tests fail.
7. Explain important technical decisions.
8. Prefer small commits and incremental changes.
Expected first task:
Create the initial repository structure with:
- backend/
- frontend/
- .cursor/rules/
- .github/workflows/
- docker-compose.yml
- README.md
- .gitignore
- .env.example
Do not implement all features at once.
Start with the minimal project skeleton.

⸻

23. Version courte du projet

Créer une application full-stack de gestion de notes avec FastAPI, PostgreSQL, React et Docker.
L’utilisateur doit pouvoir créer, voir, modifier et supprimer des notes.
Le projet doit être structuré proprement, containerisé avec Docker Compose, testé avec des unit tests et integration tests, et validé automatiquement à chaque commit via GitHub Actions.

⸻

24. Mon avis critique

Pour une démo, c’est un très bon projet parce qu’il couvre les bases essentielles :

API
Base de données
Frontend
Docker
Tests
CI
Architecture
Specs
Développement assisté par IA

Mais attention à ne pas partir trop large dès le début.

Je ferais une version progressive :

Version 1 — Backend seulement

FastAPI + PostgreSQL + CRUD + tests backend

Version 2 — Docker Compose

Backend + database dans Docker

Version 3 — Frontend

React + affichage + création/modification/suppression

Version 4 — CI

GitHub Actions avec tests backend et frontend

Version 5 — Bonus

Authentification utilisateur
Recherche dans les notes
Tags
Markdown dans les notes
Export

Le piège serait de demander à l’IA de tout faire d’un coup. Elle va probablement générer beaucoup de code, mais avec des incohérences. Le bon workflow, c’est petit incrément + test + commit + validation.

⸻

25. Décisions définitives et périmètre

Cette section est normative. En cas d’ambiguïté avec un exemple précédent, les
décisions de cette section prévalent.

25.1 Versions et dépendances

- Python 3.12
- FastAPI avec Pydantic 2
- SQLAlchemy 2 en mode synchrone
- PostgreSQL 16
- Node.js 22
- React avec TypeScript et Vite
- versions directes backend bornées dans `pyproject.toml`
- dépendances frontend verrouillées dans `package-lock.json`
- images Docker épinglées au minimum à une version majeure

Le mode synchrone est choisi pour limiter la complexité d’un projet CRUD de
démonstration. Une conversion asynchrone ne doit être faite que si une exigence
de charge la justifie.

25.2 Contrat API complet

Endpoint	Code succès	Réponse
POST /notes	201	Note créée
GET /notes	200	Liste de toutes les notes
GET /notes/{note_id}	200	Note demandée
PUT /notes/{note_id}	200	Note remplacée
DELETE /notes/{note_id}	200	`{"message": "Note deleted successfully"}`
GET /health	200	`{"status": "ok"}`

Règles :

- le MVP n’utilise pas de préfixe `/api/v1` ;
- `GET /notes` ne comporte ni pagination, ni filtre, ni recherche dans le MVP ;
- cette absence de pagination est une limitation acceptée du démonstrateur ;
- le tri de la liste est `created_at DESC, id DESC` ;
- une ressource absente retourne toujours `404` avec
  `{"detail": "Note not found"}` ;
- les erreurs de validation FastAPI/Pydantic retournent `422` ;
- les erreurs serveur inattendues retournent `500` sans exposer de trace,
  requête SQL, secret ou détail interne au client ;
- le backend journalise les erreurs inattendues côté serveur ;
- les schémas Pydantic sont distincts des modèles SQLAlchemy.

25.3 Transactions et persistance

- une session SQLAlchemy est créée par requête et toujours fermée ;
- chaque écriture réussie est validée par une transaction explicite ;
- une erreur d’écriture déclenche un rollback avant toute réutilisation de la
  session ;
- la note est rafraîchie après création ou modification avant sérialisation ;
- les routes ne contiennent pas directement de requêtes SQLAlchemy ;
- le repository contient les requêtes, le service porte les cas d’utilisation
  et les routes gèrent HTTP ;
- Alembic est la seule source de vérité du schéma.

25.4 Configuration et secrets

Variables minimales :

- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `DATABASE_URL`
- `CORS_ORIGINS`
- `VITE_API_URL`

Règles :

- `.env.example` contient des valeurs locales non sensibles ;
- `.env` est ignoré par Git ;
- aucun secret n’est écrit dans le code source, l’image Docker ou le workflow
  CI ;
- `CORS_ORIGINS` est une liste configurable d’origines exactes ;
- aucune origine wildcard n’est autorisée avec des credentials ;
- le frontend utilise `http://localhost:8000` depuis le navigateur ;
- le hostname Docker `backend` est réservé aux communications internes entre
  conteneurs et ne doit pas être utilisé par le JavaScript exécuté dans le
  navigateur.

25.5 Conteneurs

- PostgreSQL utilise un volume nommé et un healthcheck ;
- le backend attend une base saine, exécute `alembic upgrade head`, puis lance
  Uvicorn ;
- le backend s’exécute avec un utilisateur non-root ;
- le frontend utilise un Dockerfile multi-stage : build Vite avec Node, puis
  service des fichiers statiques avec Nginx ;
- le port Nginx 80 du conteneur frontend est publié sur le port hôte 3000 ;
- `VITE_API_URL` est fourni comme argument de build, car les variables Vite sont
  intégrées au bundle au moment du build ;
- le frontend doit gérer le fallback SPA vers `index.html` dans Nginx ;
- les images ne contiennent ni caches de dépendances inutiles, ni fichiers de
  test, ni secrets ;
- le Compose par défaut n’utilise pas de bind mount du code source ;
- `docker compose down` conserve les données ;
- la suppression du volume exige une commande explicite
  `docker compose down -v`.

25.6 Stratégie de test

Backend :

- les tests unitaires n’utilisent pas PostgreSQL ;
- les tests d’intégration utilisent PostgreSQL 16, comme la production ;
- la base de test est distincte de la base locale ;
- Alembic initialise la base de test ;
- chaque test est isolé par rollback transactionnel ou nettoyage garanti ;
- les tests ne dépendent ni de leur ordre ni de données laissées par un autre
  test ;
- les timestamps sont testés sans temporisations fragiles.

Frontend :

- les composants et pages mockent la couche `notesApi` ;
- les tests de `notesApi` mockent `fetch` ;
- aucun test frontend unitaire ne requiert un backend actif ;
- Vitest s’exécute avec `--run` dans CI ;
- les tests vérifient les états chargement, vide, succès et erreur ;
- les interactions utilisent React Testing Library et `user-event`.

End-to-end :

- un test Playwright du flux CRUD complet est recommandé après le MVP ;
- il n’est pas requis pour valider la première version.

25.7 Qualité et CI

La CI s’exécute sur `push` et `pull_request`.

Gates obligatoires :

- backend : `ruff check .`, `mypy src`, migrations Alembic et `pytest` ;
- frontend : `npm ci`, lint, tests Vitest en mode non-watch et build ;
- validation de `docker compose config` ;
- échec du pipeline dès qu’un gate obligatoire échoue.

Une couverture minimale chiffrée n’est pas imposée artificiellement. Les tests
doivent couvrir tous les comportements métier et contrats HTTP listés dans les
spécifications. La couverture est publiée pour détecter les zones non testées.

25.8 Sécurité et limites assumées

- le MVP ne comporte ni authentification ni autorisation ;
- toutes les notes sont accessibles à tout client capable de joindre l’API ;
- l’application est donc un démonstrateur local, pas un service public ;
- les entrées sont affichées comme texte, sans interprétation HTML ;
- Markdown et HTML riche sont hors périmètre afin d’éviter un traitement XSS
  incomplet ;
- HTTPS, rate limiting, sauvegardes, supervision, déploiement, gestion de
  secrets de production et reprise après incident sont hors périmètre ;
- toute mise en production nécessite une nouvelle spécification couvrant ces
  sujets ainsi que l’authentification et la propriété des notes.

25.9 Design frontend

- aucune bibliothèque de composants, Redux ou React Query n’est requise ;
- l’état React local suffit pour ce périmètre ;
- le design doit être sobre, responsive et cohérent ;
- les dates sont affichées avec `Intl.DateTimeFormat` selon la locale du
  navigateur, tout en conservant les valeurs UTC dans l’API ;
- les erreurs API sont affichées dans un message accessible et compréhensible ;
- les contrôles en attente sont désactivés pour éviter les requêtes dupliquées ;
- une page 404 frontend est obligatoire.

25.10 Critère de changement

Toute modification future de ces décisions doit :

1. mettre à jour `SPECS.md` ;
2. mettre à jour `CURSOR_ROADMAP.md` ;
3. adapter les tests concernés ;
4. expliquer la raison et les impacts dans le commit ou la pull request.
