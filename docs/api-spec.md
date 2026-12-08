# Spécification API REST

La spécification OpenAPI exécutée se trouve dans `apps/backend/openapi.yaml`. Cette page décrit les règles métier communes.

## Format

- Langage JSON.
- Authentification Bearer JWT.
- Prix exprimés en centimes.
- Erreurs sous la forme `{ "error": "message" }`.
- Pas de données sensibles dans les réponses.

## Codes d'erreur

| Code | Signification |
|---|---|
| 400 | Requête ou donnée invalide |
| 401 | Jeton absent, invalide ou expiré |
| 403 | Permission insuffisante |
| 404 | Ressource inexistante |
| 409 | Conflit métier |
| 413 | Corps trop volumineux |
| 500 | Erreur interne non détaillée |

## Authentification

### POST /api/auth/register

Crée un utilisateur de rôle `customer`.

Entrée : `name`, `email`, `password`.

Conditions : nom non vide, adresse valide, mot de passe de 8 à 128 caractères.

### POST /api/auth/login

Authentifie un utilisateur.

Réponse : profil public et jeton JWT.

## Produits

### GET /api/products

Liste les produits. Les paramètres optionnels `category` et `search` filtrent les résultats.

### GET /api/products/:id

Retourne un produit.

### POST /api/products

Crée un produit. Réservé aux administrateurs.

### PUT /api/products/:id

Remplace les données d'un produit. Réservé aux administrateurs.

### DELETE /api/products/:id

Supprime un produit. Réservé aux administrateurs.

## Commandes

### POST /api/orders

Crée une commande pour l'utilisateur authentifié. Vérifie le stock et décrémente atomiquement les produits.

Entrée : `items` contenant `product_id` et `quantity`.

### GET /api/orders

Liste les commandes de l'utilisateur authentifié.

### GET /api/admin/orders

Liste toutes les commandes. Réservé aux administrateurs.

### PATCH /api/admin/orders/:id

Met à jour le statut d'une commande. Réservé aux administrateurs.

## Commentaires

### GET /api/products/:id/comments

Liste les commentaires d'un produit.

### POST /api/products/:id/comments

Crée un commentaire authentifié avec une note de 1 à 5.

## Assistant

### POST /api/assistant/recommend

Recherche des produits disponibles à partir d'une requête texte limitée à 100 caractères.

## Healthcheck

### GET /health

Retourne l'état opérationnel du service et vérifie l'accès SQLite.
