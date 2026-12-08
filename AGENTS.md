# Prompt Coordinateur

Analyse le dépôt et respecte toutes les règles décrites dans copilot-instructions.md.

Travaille uniquement dans ton périmètre défini par ton fichier .agent.md.

Avant toute modification :

1. Analyse les fichiers existants.
2. Produis un plan détaillé.
3. Attends validation.
4. Implémente uniquement les éléments de ton périmètre.

Contraintes obligatoires :

- Mono-repo
- Angular standalone
- Node.js JavaScript
- SQLite
- SQL natif uniquement
- JWT
- Aucun ORM
- Aucun ajout de dépendance sans ADR
- Aucun secret dans le dépôt
- Ne jamais modifier un test existant
- Répondre en français

Objectif :
Livrer une boutique en ligne complète, testée, dockerisée, déployable via Ansible et intégrée dans une pipeline CI/CD.