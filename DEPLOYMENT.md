# PadTodo — déploiement rapide

**Cible : serveur de l’équipe, Node.js + PostgreSQL, sans Docker.** Exécuter les commandes à la racine du dépôt, avec le compte qui fera tourner l’application.

## 1. Préparer

- Node.js **24.15 ou supérieur, dans la branche 24.x**, npm 11 et PM2 installés.
- PostgreSQL **16 à 18**, avec une base et un utilisateur dédiés disposant des droits de migration.
- Accès réservé au LAN ou au VPN de l’équipe : une connexion GitHub autorisée est désormais obligatoire.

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
DATABASE_URL=postgresql://padtodo:mot-de-passe-a-remplacer@127.0.0.1:5432/padtodo?schema=public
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
pm2 stop todo
# Installer ici la nouvelle version du code, en conservant .env.
npm ci --include=dev
npm run db:migrate
npm run build
pm2 restart todo --update-env
pm2 save
```

En cas d’échec, ne pas redémarrer une version partiellement installée. Restaurer le code précédent ; restaurer aussi la sauvegarde PostgreSQL si les migrations ne sont pas compatibles avec ce code. Refaire la vérification de santé et de synchronisation.

**Données à conserver :** base PostgreSQL et `.env`. Les dossiers `dist/` et `node_modules/` se reconstruisent. Détails et création de la base : [README](README.md#installation).

## Livraisons versionnées avec Pad-Suite

Pour une installation déjà préparée et prise en charge par le script central, lancer depuis le dépôt voisin `Pad-Suite` :

```sh
./redeploy.sh --release-plan releases/ma-livraison.json --dry-run todo
./redeploy.sh --release-plan releases/ma-livraison.json todo
```

Préparer l'entrée `todo` du plan selon le [guide des versions de Pad-Suite](../Pad-Suite/VERSIONING.md) : `major` pour une rupture, `minor` pour une fonctionnalité compatible, `patch` pour une correction ou maintenance. Python 3.9+ est requis sur le poste et le serveur, Git sur le poste. Le script calcule la version de livraison sous verrou, conserve les notes, la référence Git et les sources reçues, puis valide la livraison après la sonde de santé. Cette version est distincte des versions de paquets ; leurs manifestes ne sont pas réécrits.

Sauvegarder séparément `/var/www/.pad-suite-releases/`. Ne pas remettre ce registre à une ancienne version lors d'une restauration ; un numéro réservé après une tentative échouée reste consommé. La copie `.pad-suite-release.json` dans le dossier du domaine décrit le dernier succès. Les commandes manuelles de ce guide restent utiles pour la première installation et la reprise ; les livraisons habituelles passent par le script central. Le versionnement a été testé localement, pas en production.

## Mise à jour : connexion GitHub obligatoire

Avant cette livraison, sauvegarder PostgreSQL et compléter le `.env` existant (ne pas le remplacer) : `APP_URL=https://todo.team-dev.local`, `GITHUB_CLIENT_ID` (commence par `Iv`) et `GITHUB_CLIENT_SECRET`. Installer la GitHub App sur le dépôt privé `PaddockOne/Paddock-one` avec lecture des métadonnées ; déclarer le callback exact `https://todo.team-dev.local/api/auth/callback`. Le même enregistrement GitHub App peut être utilisé avec plusieurs callbacks autorisés, ou chaque application peut avoir sa propre App. Le serveur doit joindre `github.com` et `api.github.com` en HTTPS.

La migration `20261207000000_github_audit` est additive et s’exécute par `npm run db:migrate` avant le build, y compris via le redéploiement central. Elle conserve les dates existantes et laisse les anciens auteurs inconnus. Les anciennes catégories gardent leurs dates inconnues. `GET /api/health` reste la sonde ; vérifier **aussi** la connexion, la création et l’édition d’une tâche, ses auteurs, puis la déconnexion. Les appels API et clients externes doivent désormais fournir une session et l’en-tête `Origin` exact pour écrire. Utiliser une seule instance PM2 : les sessions en mémoire sont perdues au redémarrage.

Le redéploiement central contrôle ces paramètres avant arrêt. En cas de retour arrière du code, conserver les colonnes additives et la sauvegarde ; une ancienne version rétablit l’accès anonyme, elle ne constitue donc pas un retour arrière sûr de l’authentification. Conserver l’accès réseau restreint jusqu’au rétablissement de la version authentifiée. Les jetons ne sont pas sauvegardés ; les informations d’auteur sont dans PostgreSQL.

Validation locale du 7 décembre 2026 pour cette évolution : TypeScript et build réussis ; 17 tests API/logique/migration PostgreSQL et 18 parcours Playwright réussis. GitHub simulé uniquement dans les fixtures ; aucune connexion OAuth réelle ni recette de production effectuée.

### Validation du menu et du décor de décembre — 8 décembre 2026

npm run build réussi sous Node 24.19.0 avec DATABASE_URL fictive, sans connexion à PostgreSQL. Le premier lancement dans le bac à sable s'est interrompu ; le build hors bac à sable a réussi. Aucun test API/PostgreSQL relancé pour cette évolution d'interface.

Recette Chrome commune avec API simulées : navigation bureau/mobile (1440, 780 et
390 px), clair/sombre et persistance, clavier, sélecteur inter-applications,
activation en décembre et retrait en janvier. Les captures ont été inspectées ;
le mode réduit Todo est également couvert. Le lien public PadDrive utilise
`https://file-viewer.team-dev.local`. Aucune nouvelle configuration ni migration.
Cette validation locale ne remplace pas une recette OAuth/API/stockage sur le serveur.
Plan central : `releases/2026-12-08-menus-noel.json`, niveau `minor`. Aucun déploiement
exécuté dans cette intervention.

### Thème Noël renforcé et neige — 8 décembre 2026

npm run build réussi sous Node 24.19.0 avec DATABASE_URL fictive, sans connexion PostgreSQL.

Recette Chrome locale avec API simulées sur les quatre apps : bureau/mobile,
clair/sombre, menus, neige en mouvement, pause persistante, respect des mouvements
réduits et disparition hors décembre. Captures inspectées. Trois tests centraux de
navigation réussis. Pas de nouvelle configuration serveur, migration ou dépendance ;
les ressources décoratives sont embarquées dans les fichiers de navigation existants.
Aucun contrôle OAuth/PostgreSQL/SFTP de production effectué. Plan central
`releases/2026-12-08-noel-neige.json`, niveau `minor` ; aucun déploiement lancé.
