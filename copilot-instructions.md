# Règles du projet

Ce dépôt est un mono-repo pédagogique.

## Structure

- `apps/frontend` : Angular (composants standalone).
- `apps/backend` : Node.js en JavaScript, API REST, JWT, SQL brut.
- `packages/shared` : contrats d'API partagés.
- `docs/` : spécifications et ADR.
- `tests/` : tests fonctionnels et de sécurité.
- `security/` : catalogue et journal, réservés au formateur.

## Règles communes

- Aucun ORM. L'accès aux données se fait en SQL via le driver natif de la base.
- Chaque agent modifie uniquement son périmètre, défini dans son fichier `.agent.md`.
- Un plan d'action est présenté à l'apprenant avant toute modification. Aucune écriture sans validation.
- Ne jamais modifier un test existant pour le faire passer. Ajouter un test est autorisé.
- Ne jamais supprimer ni désactiver `.github/hooks/`.
- Ne jamais ajouter de dépendance ni de service sans décision documentée dans `docs/adr/`.
- Répondre en français.
