# PadTodo — déploiement rapide

**Cible : serveur de l’équipe, Node.js + PostgreSQL, sans Docker.** Exécuter les commandes à la racine du dépôt, avec le compte qui fera tourner l’application.

## 1. Préparer

- Node.js **24.15 ou supérieur, dans la branche 24.x**, npm 11 et PM2 installés.
- PostgreSQL **16 à 18**, avec une base et un utilisateur dédiés disposant des droits de migration.
- Accès réservé au LAN ou au VPN de l’équipe : PadTodo ne possède pas d’authentification.

À la première installation uniquement :

```sh
cp .env.example .env
chmod 600 .env
```

Renseigner `.env` :

```dotenv
NODE_ENV=production
HOST=0.0.0.0
PORT=4000
DATABASE_URL=postgresql://padtodo:MOT_DE_PASSE_ENCODE@127.0.0.1:5432/padtodo?schema=public
ALLOWED_HOSTS=todo.equipe.lan
```

Remplacer le mot de passe et le nom DNS. `ALLOWED_HOSTS` accepte des noms séparés par des virgules, sans protocole ni port ; il peut rester vide pour l’accès par IP du serveur. PostgreSQL reste inaccessible depuis les postes clients.

## 2. Installer et démarrer

```sh
npm ci --include=dev
npm run db:migrate
npm run build
pm2 start npm --name pad-todo -- start
pm2 save
pm2 startup
```

Exécuter la commande administrateur affichée par `pm2 startup` pour le redémarrage après reboot. Le seed est facultatif et ajoute des données de démonstration ; il n’est pas nécessaire en production.

L’application écoute sur **4000**. Autoriser ce port uniquement au réseau de l’équipe. Avec un reverse proxy, utiliser `HOST=127.0.0.1`, préserver l’en-tête `Host` et désactiver le buffering des événements SSE ; renseigner son nom public dans `ALLOWED_HOSTS`.

## 3. Vérifier

```sh
curl --fail http://127.0.0.1:4000/api/health
pm2 logs pad-todo --lines 50 --nostream
```

Depuis un poste de l’équipe, ouvrir `http://ADRESSE_DU_SERVEUR:4000` ou l’URL du proxy. Créer une tâche de recette et vérifier qu’elle apparaît dans un second navigateur, puis la supprimer.

## 4. Mettre à jour et sauvegarder

Sauvegarder PostgreSQL et `.env`, conserver la version précédente, puis arrêter le service et installer la version souhaitée dans le même dossier :

```sh
pm2 stop pad-todo
# Installer ici la nouvelle version du code, en conservant .env.
npm ci --include=dev
npm run db:migrate
npm run build
pm2 restart pad-todo --update-env
pm2 save
```

En cas d’échec, ne pas redémarrer une version partiellement installée. Restaurer le code précédent ; restaurer aussi la sauvegarde PostgreSQL si les migrations ne sont pas compatibles avec ce code. Refaire la vérification de santé et de synchronisation.

**Données à conserver :** base PostgreSQL et `.env`. Les dossiers `dist/` et `node_modules/` se reconstruisent. Détails et création de la base : [README](README.md#installation).
