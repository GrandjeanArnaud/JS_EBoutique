# 0003 - Authentification JWT

## Statut

Accepté.

## Contexte

L'API doit identifier les utilisateurs et distinguer les clients des administrateurs.

## Décision

Le backend utilise des jetons JWT HMAC SHA-256 avec expiration. La clé doit être injectée par la variable d'environnement `JWT_SECRET` et ne doit jamais être versionnée.

Les mots de passe sont hachés avec PBKDF2, un sel individuel et une comparaison en temps constant.

## Conséquences

- La vérification des droits reste obligatoire côté backend.
- Le frontend ne doit pas faire confiance uniquement au contenu du jeton.
- Les rotations de secret invalident les jetons existants.
