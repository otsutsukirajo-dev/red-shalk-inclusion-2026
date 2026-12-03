# AOKA

Prototype bilingue (français / malagasy) pour aider les familles à se préparer aux cyclones, à rester en contact et à partager des signalements. AOKA complète les dispositifs officiels d’alerte et de secours ; elle ne les remplace pas.

## Frontend

Le frontend React, TypeScript, Vite et Tailwind CSS se trouve à la racine du workspace.

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Le jeton Sanctum est conservé dans `sessionStorage` pour la session de l’onglet. L’URL de l’API se configure avec `VITE_API_BASE_URL` dans `.env`.

Vérifications : `npm run build` et `npm run lint`.

Après connexion, le profil familial et sa checklist sont enregistrés via l’API ; les liens de confirmation expirent après 24 h, et les signalements sont associés au compte. La consultation hors connexion du plan n’est pas encore activée. Les indicateurs affichés sur le tableau de bord restent des données fictives de présentation.

## Backend Laravel

Prérequis : PHP 8.2+, Composer et MySQL/MariaDB avec l’extension PHP `pdo_mysql`.

1. Démarrer le service MySQL/MariaDB local.
2. Créer une base `aoka` avec le jeu de caractères `utf8mb4`.
3. Dans `backend/.env`, renseigner `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` et `DB_PASSWORD` avec les paramètres locaux. Ne pas partager ni committer ce fichier.
4. Depuis `backend/`, lancer :

```powershell
composer install
php artisan key:generate
php artisan migrate
php artisan serve
```

Le modèle de configuration est dans [backend/.env.example](./backend/.env.example). Les informations d’accès de la base ne sont pas incluses dans le dépôt.

## API v1

Les routes sont définies dans `backend/routes/api.php`. L’inscription et la connexion retournent un jeton Sanctum à envoyer dans l’en-tête `Authorization: Bearer <token>`. Les routes privées exigent ce jeton ; la confirmation via lien est publique, à usage limité par expiration et stockage du jeton sous forme hachée.

- `POST /api/v1/register`, `POST /api/v1/login`, `POST /api/v1/logout`, `GET /api/v1/user`
- `GET /api/v1/family-profile`, `PUT /api/v1/family-profile`
- `GET /api/v1/safety-links`, `POST /api/v1/safety-links`, `POST /api/v1/safety-confirmations`
- `GET /api/v1/damage-reports`, `POST /api/v1/damage-reports` (photo facultative)
- `GET /api/v1/admin/dashboard`, `GET /api/v1/admin/damage-reports`, `GET /api/v1/admin/damage-reports/{id}`, `GET /api/v1/admin/damage-reports/{id}/photo`, `PATCH /api/v1/admin/damage-reports/{id}/status`

Les routes d’administration exigent un compte dont `is_admin` a été activé par un opérateur ; les comptes créés par inscription ont toujours ce droit désactivé. Pour promouvoir un compte local, utiliser Tinker depuis `backend/` :

```php
\App\Models\User::where('email', 'admin@votre-domaine')->firstOrFail()
    ->forceFill(['is_admin' => true])
    ->save();
```

Les tests backend utilisent SQLite en mémoire afin de ne pas dépendre d’un service MySQL actif : depuis `backend/`, exécuter `php artisan test`.
