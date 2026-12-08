# 0004 - Docker, Ansible et CI/CD

## Statut

Accepté.

## Contexte

Le système doit être reproductible localement, empaqueté dans des images et déployable sur plusieurs hôtes.

## Décision

Docker construit les images applicatives. Compose permet le développement et les tests locaux. Docker Swarm est utilisé pour le déploiement si la haute disponibilité est requise.

Ansible installe Docker, configure UFW et Docker Swarm, déploie Traefik et déploie l'application.

GitHub Actions exécute l'installation, la compilation, les tests, la construction et l'échec automatique en cas d'erreur.

## Conséquences

- Aucun secret n'est inscrit dans les fichiers versionnés.
- Les identifiants d'exécution sont injectés par GitHub Actions ou les variables Ansible.
- Le pipeline peut bloquer avant toute publication d'image.
