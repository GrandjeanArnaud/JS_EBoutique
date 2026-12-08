# Boutique e-commerce

## Développement

1. Copier `.env.example` vers `.env` localement.
2. Remplacer les valeurs par des secrets locaux.
3. Exécuter `docker compose up -d --build`.
4. Ouvrir `http://localhost:8080`.

Le dossier `.env` ne doit pas être versionné.

## Tests

- `npm test` exécute les tests unitaires, d'intégration et de sécurité.
- `npm run test:e2e` exécute le test e2e de fumée.
- `npm run check` vérifie la syntaxe backend.

## API

Le healthcheck est disponible sur `/health`.
La spécification OpenAPI est dans `apps/backend/openapi.yaml`.
