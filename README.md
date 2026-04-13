# PROJET FART - Système de Facturation Électronique (DGI RDC)

## Présentation
Le Projet FART est une solution logicielle complète de gestion de facturation électronique, conçue spécifiquement pour répondre aux exigences fiscales de la Direction Générale des Impôts (DGI) en République Démocratique du Congo. L'application permet aux entreprises de digitaliser leur processus de vente tout en assurant une conformité totale avec les normes en vigueur.

## Fonctionnalités Principales
- Tableau de bord financier : Suivi en temps réel du chiffre d'affaires, de la TVA collectée et des indicateurs de performance.
- Gestion des Factures : Création, émission et archivage sécurisé des factures avec génération automatique de rapports PDF.
- Gestion des Produits et Stocks : Monitoring intelligent des niveaux de stock avec alertes de rupture.
- Annuaire Clients : Centralisation des informations partenaires (NIF, coordonnées, adresses).
- Multi-devises : Prise en charge transparente du Franc Congolais (CDF) et du Dollar Américain (USD).

## Architecture Technique
L'application repose sur une architecture moderne et légère pour garantir rapidité et simplicité de déploiement :
- Frontend : React.js avec Vite (Interface moderne, responsive et fluide).
- Backend : Node.js et Express (API REST performante).
- Base de données : NeDB (Stockage local par fichiers pour une portabilité maximale sans configuration de serveur BD complexe).
- Sécurité : Authentification sécurisée par JWT (JSON Web Tokens).

## Installation et Lancement

### Prérequis
- Node.js (version 16 ou supérieure)
- npm (gestionnaire de paquets)

### Installation
1. Clonez le dépôt sur votre machine locale.
2. À la racine du projet, lancez l'installation des dépendances :
   cd client && npm install
   cd ../server && npm install

### Exécution (Mode Développement)
Pour lancer l'application, il est recommandé d'ouvrir deux terminaux distincts :

Terminal 1 (Serveur) :
cd server
npm run dev

Terminal 2 (Client) :
cd client
npm run dev

L'application sera accessible par défaut sur http://localhost:3000.

## Configuration
Le serveur utilise un fichier .env (à créer dans le dossier /server) pour configurer les variables d'environnement telles que le port ou les secrets d'authentification.

## Conformité
Ce système a été développé pour respecter la structure des données et les obligations déclaratives imposées par la DGI-RDC, facilitant ainsi la transparence et la traçabilité des transactions commerciales.
