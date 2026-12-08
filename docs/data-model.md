# Modèle relationnel SQLite

## Tables

### users

| Colonne | Type | Contraintes |
|---|---|---|
| id | INTEGER | Clé primaire, auto-incrément |
| name | TEXT | Obligatoire |
| email | TEXT | Unique, obligatoire |
| password_hash | TEXT | Obligatoire |
| password_salt | TEXT | Obligatoire |
| role | TEXT | `customer` ou `admin` |
| created_at | TEXT | Date UTC par défaut |

### products

| Colonne | Type | Contraintes |
|---|---|---|
| id | INTEGER | Clé primaire, auto-incrément |
| name | TEXT | Obligatoire |
| description | TEXT | Facultatif |
| price_cents | INTEGER | Positif ou nul |
| stock | INTEGER | Positif ou nul |
| category | TEXT | Facultatif |
| image_url | TEXT | Facultatif |
| created_at | TEXT | Date UTC par défaut |

### orders

| Colonne | Type | Contraintes |
|---|---|---|
| id | INTEGER | Clé primaire, auto-incrément |
| user_id | INTEGER | Référence `users(id)` |
| status | TEXT | `pending`, `paid`, `shipped` ou `cancelled` |
| total_cents | INTEGER | Positif ou nul |
| created_at | TEXT | Date UTC par défaut |

### order_items

| Colonne | Type | Contraintes |
|---|---|---|
| id | INTEGER | Clé primaire, auto-incrément |
| order_id | INTEGER | Référence `orders(id)` |
| product_id | INTEGER | Référence `products(id)` |
| quantity | INTEGER | Supérieure à zéro |
| unit_price_cents | INTEGER | Positif ou nul |

### comments

| Colonne | Type | Contraintes |
|---|---|---|
| id | INTEGER | Clé primaire, auto-incrément |
| product_id | INTEGER | Référence `products(id)` |
| user_id | INTEGER | Référence `users(id)` |
| rating | INTEGER | Entre 1 et 5 |
| content | TEXT | Obligatoire |
| created_at | TEXT | Date UTC par défaut |

## Relations

- Un utilisateur possède zéro ou plusieurs commandes.
- Une commande appartient à un utilisateur.
- Une commande contient une ou plusieurs lignes `order_items`.
- Un produit peut apparaître dans plusieurs lignes de commande.
- Un produit peut avoir plusieurs commentaires.
- Un utilisateur peut publier plusieurs commentaires.

## Règles d'intégrité

- Les clés étrangères sont activées.
- Les suppressions de commandes suppriment leurs lignes.
- Les suppressions de produits doivent échouer si des commentaires existent avec une protection de clé étrangère.
- Les prix sont stockés en centimes entiers.
- Les opérations de stock utilisent une transaction et une condition de stock disponible.
- Les adresses électroniques sont normalisées en minuscules.

