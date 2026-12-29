# IA — Détection des maladies des plantes (tomate)

Application **PlantSafe** : à partir d'une photo de feuille, le modèle de machine
learning prédit la maladie de la plante concernée, avec un niveau de confiance.

## Architecture

- `frontend/` — React 19 + Vite + TypeScript + Tailwind CSS (port 5173)
  - **Accueil** (`/`) : présentation du service et de l'analyse par photo
  - **Détecter une maladie** (`/detecter`) : dépôt d'une image (JPEG/PNG/WEBP, 10 Mo max),
    aperçu, puis appel à l'API `POST /api/predict`
  - **Maladies** (`/maladies`) : page de liste des maladies (contenu en cours de détail)
- `backend/` — API FastAPI (port 8000) : prédiction de maladie à partir d'une image
- `models/` et `src/` — modèle entraîné (EfficientNet), scripts d'entraînement,
  de préparation des données et d'évaluation

## Lancer le frontend

```bash
cd frontend
npm install
npm run dev```

Puis ouvrir http://localhost:5173/. L'API est appelée sur
`http://localhost:8000` par défaut (configurable via `VITE_API_URL`).

## Tests

```bash
cd frontend
npm run build   # vérification TypeScript + build de production
npm test        # tests unitaires Vitest (8 tests sur les formats d'image acceptés)
```

## Travail d'équipe (intégration Git)

Le frontend a été réparti entre trois développeurs, chacun sur sa branche et avec
son compte GitHub, puis intégré par Pull Requests :

- **Dev1 — Marcellin360** : page Accueil et page Maladies
  (`feature/frontend-accueil-maladies`, commit `98a1e24`, PR #1)
- **Dev2 — Toussaint272** : page Détection (dropzone, aperçu, hook d'upload, service API)
  (`feature/frontend-detection`, commit `b525d1e`, PR #2)
- **Dev3 — Lionnel-anthonioh** : intégration — fusion des PR #1 et #2 dans
  `integration/frontend` (merges `599abf7`, `6d5e55c`), fusion de `main`
  (backend et modèles) dans l'intégration (commit `5bcd2c1`), tests finaux,
  puis PR finale #3 vers `main`.
