 # Projet AOKA - Étape 3 Sommaire : Backend Laravel

## Vue d'ensemble
Backend Laravel PHP + MySQL pour supporter l'application React frontend.

## Commandes Clé
```bash
# Créer le projet backend
cd d:\red shalk
mkdir backend
cd backend
composer create-project laravel/laravel .

# Installer Sanctum
composer require laravel/sanctum
php artisan sanctum:install

# Générer la clé
php artisan key:generate
```

## Modèles et Migrations
1. **Famille** (Module Momana) - nom, membres, besoins, lieu rassemblement, contact confiance
2. **Dégat** (Module Mifanampy) - type (habitation/route/école/infrastructure), description, localisation, statut (reçu/en vérification/traité), photo
3. **Confirmation** (Module Mifandray) - lien sécurité unique, date expiration, actif

## API Routes
- `GET/POST /api/familles` - Gestion familiale
- `GET/POST /api/degats` - Signalement dégâts avec photo
- `GET/PUT /api/degats/{id}/status` - Mise à jour statut
- `GET /api/confirmations/generate/{id}` - Lien sécurité
- `GET /api/confirmations/verify/{token}` - Vérification lien

## Authentification
- Laravel Sanctum pour tokens API
- Stockage token dans localStorage frontend
- Intercepteurs Axois pour ajouter token aux requêtes

## Photos
- Stockage sur filesystem Laravel
- URL dans les signalements
- Redimensionnement possible avec Intervention Image

## Calendrier
- Étape 3 : 8 heures (backend + API)
- Étape 4 : 6 heures (intégration React)
- Étape 5 : 6 heures (tests + corrections)
- Présentation : 2 heures
- Total : 30 heures