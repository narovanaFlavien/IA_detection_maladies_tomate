# Détection des maladies de la tomate par intelligence artificielle: Groupe 13

Application web permettant d'envoyer une photo d'une feuille de tomate afin d'obtenir une prédiction de la maladie détectée par un modèle de deep learning, accompagnée d'un score de confiance.

**Application en ligne :** https://ia-detection-maladies-tomate.onrender.com/

## Membres du groupe 13

- **1511 HF** RANDRIANANDRASANA Charles Marcellin
- **1608 HF** RAHERIMAMONJY Doré Anthonio
- **1662 HF** RATOLOJANAHARY Toussaint Toky
- **1669 HF** RANDRIAMAMONJISOA Narovana Flavien
- **1674 HF** RABENDRAINY Nirina Gilbertin
- **1679 HF** RAKOTONANDRIANINA Charles Patrick


## Pipeline

![pipiline](pipeline.png)

## Fonctionnalités

- Importer une image de feuille au format **JPG, PNG ou WEBP**.
- Envoyer l'image à une API pour effectuer la prédiction.
- Afficher la classe prédite et le niveau de confiance du modèle.
- Gérer les erreurs liées aux fichiers invalides ou à l'indisponibilité de l'API.


## Technologies utilisées

| Élément | Technologies | Rôle |
|---|---|---|
| Interface web | React, TypeScript, Vite, Tailwind CSS | Interface utilisateur |
| API backend | Python, FastAPI | Réception des images et exposition de la prédiction |
| Intelligence artificielle | PyTorch, TorchVision | Entraînement et exécution du modèle de classification |
| Données | PlantVillage et jeux de données complémentaires | Images de feuilles saines et malades |
| Environnement d'entraînement | Google Colab | Préparation des données et entraînement du modèle |
| Versionnement des données et modèles | DVC, stockage distant Google Drive | Suivi des versions des fichiers volumineux |
| Code source | Git, GitHub | Historique et collaboration |
| CI/CD | GitHub Actions | Automatisation des vérifications et du processus de livraison |
| Hébergement | Render | Mise en ligne de l'application et/ou de l'API |

Les jeux de données complémentaires peuvent provenir de plateformes telles que **Hugging Face Datasets** ou **Mendeley Data**, selon les données effectivement retenues dans la version finale du dataset.

## Entraînement du modèle avec Google Colab

L'entraînement a été réalisé dans **Google Colab**, afin de bénéficier d'un environnement Python hébergé et d'un accélérateur GPU, sans dépendre des ressources matérielles de l'ordinateur local.

Le processus général est le suivant :

1. Récupération des données.
2. Organisation des images par classes et séparation des données en ensembles d'entraînement, de validation et de test.
3. Prétraitement des images (redimensionnement, conversion en tenseurs et normalisation). Des transformations peuvent également être appliquées pour diversifier les images d'entraînement.
4. Entraînement du réseau de neurones avec PyTorch/TorchVision, en s'appuyant sur l'approche de **transfer learning**.
5. Évaluation du modèle sur des données non utilisées pour l'apprentissage, à l'aide de métriques de classification.
6. Sauvegarde du modèle entraîné et de ses informations nécessaires à l'inférence, puis transfert/versionnement des artefacts.

Le fichier du modèle obtenu est ensuite chargé par le backend FastAPI. Le serveur charge le modèle disponible, puis l'utilise pour analyser les images envoyées par les utilisateurs.

## Modèle et résultats

Le modèle retenu est **EfficientNet-B0**, adapté à une classification en trois classes. Les images sont redimensionnées en **224 × 224 pixels**.

| Paramètre | Valeur |
|---|---:|
| Fichier du modèle | `efficientnet_b0_v1_2.pt` |
| Époques | 10 |
| Meilleure époque (F1 validation) | 9 |
| Optimiseur | Adam |
| Learning rate | 0,001 |
| Batch size | 32 |
| Images d'entraînement | 2 075 |
| Images de validation | 444 |
| Images de test | 448 |

**Classes prédites :** `Tomato_Early_Blight`, `Tomato_Healthy` et `Tomato_Late_Blight`.

Résultats obtenus sur l'ensemble de test :

| Métrique | Résultat |
|---|---:|
| Accuracy | **94,20 %** |
| Precision | **94,22 %** |
| Recall | **94,20 %** |
| F1-score | **94,20 %** |

La matrice de confusion est enregistrée dans `outputs/figures/confusion_matrix.png`.
![Matrice de confusion](outputs/figures/confusion_matrix.png)

Git et DVC sont complémentaires : **Git versionne le code et les pointeurs DVC ; DVC gère les versions des données et des artefacts volumineux.**

## API et fonctionnement d'une prédiction

Le frontend communique avec le backend FastAPI. Lorsqu'un utilisateur sélectionne une image, celle-ci est envoyée à l'endpoint :

```http
POST /api/predict
Content-Type: multipart/form-data
```

Le fichier est transmis dans le champ `file`. Le backend vérifie l'image, applique les mêmes opérations de prétraitement que celles attendues par le modèle, exécute l'inférence et renvoie notamment :

```json
{
  "class_name": "Tomato___Late_blight",
  "confidence": 0.94
}
```

`confidence` représente le score de confiance associé à la classe prédite (entre 0 et 1). Il ne doit pas être interprété comme une garantie de diagnostic exact.

## Déploiement sur Render : comprendre le premier chargement

L'application est accessible à l'adresse suivante :

**https://ia-detection-maladies-tomate.onrender.com/**

Le déploiement sur Render permet de rendre le service accessible publiquement sans héberger le serveur sur un ordinateur personnel.

Si le service backend utilise une **instance gratuite Render**, il peut être mis en veille après **15 minutes sans requête entrante**. Lorsqu'un visiteur revient après cette période, Render doit redémarrer le service. Le réveil prend généralement **environ une minute** ; le premier accès peut donc sembler lent ou afficher temporairement une page de chargement.

Une fois le service réveillé, les requêtes suivantes sont normalement plus rapides tant qu'il reste actif. Après une nouvelle période d'inactivité, le même délai de réveil peut se reproduire. Ce comportement est une limitation de l'offre gratuite Render, et non nécessairement une erreur de l'application.


## Tests et intégration continue

Le frontend contient des tests avec **Vitest** pour vérifier notamment les types d'images acceptés. ESLint permet de contrôler certaines erreurs et incohérences du code.

Les workflows **GitHub Actions** peuvent automatiser les étapes de vérification à chaque modification du dépôt : installation des dépendances, lint, tests et build. Selon la configuration du workflow et du service Render, un changement poussé sur GitHub peut également déclencher un nouveau déploiement.

## Utilisation

1. Ouvrir [l'application](https://ia-detection-maladies-tomate.onrender.com/).
2. Si le service vient de sortir de veille, patienter pendant son démarrage.
3. Sélectionner une photo nette d'une feuille de tomate.
4. Lancer l'analyse et consulter la classe prédite ainsi que le score de confiance.

## Limites connues

- Les prédictions sont limitées aux classes apprises par le modèle.
- Une image floue, mal éclairée, éloignée ou contenant plusieurs feuilles peut réduire la fiabilité.
- Les performances sur des photos prises dans des conditions réelles peuvent différer des résultats obtenus sur le dataset d'entraînement.
- L'hébergement gratuit Render peut entraîner un délai de démarrage après une période d'inactivité.

---

Projet académique de détection des maladies des feuilles de tomate par intelligence artificielle.
