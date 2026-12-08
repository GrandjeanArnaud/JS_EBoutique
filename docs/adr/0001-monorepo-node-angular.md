# 0001 - Architecture mono-repo Node.js et Angular

## Statut

Accepté.

## Contexte

Le projet pédagogique doit fournir une boutique complète tout en conservant une séparation claire des responsabilités.

## Décision

Le dépôt utilise une structure mono-repo. Angular fournit les composants standalone dans `apps/frontend`, Node.js JavaScript fournit l'API dans `apps/backend`, et les contrats sont centralisés dans `packages/shared`.

## Conséquences

- Les livrables sont intégrés dans un seul pipeline.
- Les contrats doivent être définis avant l'implémentation des applications.
- Chaque agent respecte strictement son périmètre.
