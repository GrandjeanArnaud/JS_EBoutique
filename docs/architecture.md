# Architecture du système

## Objectif

La boutique est une application web e-commerce organisée en mono-repo. Elle sépare l'expérience Angular, l'API Node.js, les contrats partagés et les automatismes d'exploitation.

## Structure

- `apps/frontend` : application Angular avec composants standalone.
- `apps/backend` : API REST Node.js JavaScript.
- `packages/shared` : contrats API, constantes et structures JavaScript partagées.
- `docs` : architecture, modèle de données, API et ADR.
- `tests` : tests fonctionnels, d'intégration, de sécurité et end-to-end.
- `ansible` : déploiement et exploitation des serveurs.
- `docker` : éléments de packaging des conteneurs.
- `.github` : hooks, workflows CI/CD et politique automatisée.

## Flux principal

1. Le navigateur Angular appelle l'API backend via HTTPS.
2. Le backend valide les entrées et authentifie les requêtes JWT.
3. Les autorisations vérifient le rôle `customer` ou `admin`.
4. Les données sont lues et modifiées exclusivement en SQL natif SQLite.
5. Les commandes décrémentent le stock atomiquement.
6. Le frontend affiche les erreurs utilisateur sans exposer les détails techniques.

## Composants backend

- Routeur HTTP et contrôleurs REST.
- Middleware JWT.
- Validation des entrées.
- Accès SQLite natif.
- Scripts SQL de création du schéma.
- Documentation OpenAPI.
- Healthcheck.

## Composants frontend

- Composants standalone pour les pages publiques et administrateur.
- Services HTTP pour les contrats API.
- Guards pour l'authentification et les droits administrateur.
- Gestion du panier côté application.
- Gestion explicite des erreurs réseau et métier.

## Sécurité

- Aucun secret dans les sources ou les images.
- JWT signé avec une clé injectée par l'environnement.
- Hash des mots de passe avec un sel individuel.
- Autorisation backend pour chaque opération sensible.
- Requêtes SQL paramétrées.
- Validation des identifiants, tailles et valeurs numériques.
- Réponses JSON sans données sensibles.

## Persistance

SQLite est utilisé pour une installation simple et mono-instance. Les écritures critiques utilisent des transactions explicites. Le volume SQLite est persistant dans le conteneur.

## Déploiement

Docker Compose ou Docker Swarm exécute le frontend, le backend et les services réseau. Traefik assure le routage HTTPS. Ansible prépare les hôtes, Docker, le firewall UFW, le réseau interne, Traefik et le déploiement de l'application.

