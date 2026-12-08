# 0002 - SQLite natif sans ORM

## Statut

Accepté.

## Contexte

Le projet nécessite une base locale simple, portable et adaptée à une installation pédagogique.

## Décision

SQLite est la base de données. L'accès se fait uniquement par le driver natif Node.js et des requêtes SQL paramétrées. Aucun ORM n'est utilisé.

## Conséquences

- Les scripts SQL restent explicites et auditables.
- Les écritures critiques utilisent des transactions.
- La migration vers une autre base nécessite une modification explicite.
