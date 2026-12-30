import type { PredictionResponse } from "../types/prediction";

/**
 * Un élément de l'historique des détections enregistré sur le poste
 * de l'utilisateur (localStorage). Il ne contient ni l'image complète,
 * ni de données envoyées au serveur : uniquement le résultat de la
 * prédiction et la date à laquelle elle a été obtenue.
 */
export interface DetectionHistoryItem {
  /** Identifiant unique de l'entrée dans l'historique */
  id: string;
  /** Nom du fichier analysé par l'utilisateur */
  fileName: string;
  /** Classe prédite par le modèle (ex : "Tomato___Late_blight") */
  className: string;
  /** Niveau de confiance de la prédiction, compris entre 0 et 1 */
  confidence: number;
  /** Date de la détection, au format ISO (ex : "2026-12-30T08:51:35.000Z") */
  createdAt: string;
}

/** Clé de stockage utilisée dans le localStorage du navigateur */
export const DETECTION_HISTORY_STORAGE_KEY = "plantsafe.detection-history.v1";

/** Nombre maximal d'entrées conservées dans l'historique */
export const MAX_DETECTION_HISTORY_ITEMS = 50;

/**
 * Rend une classe du jeu de données lisible pour l'utilisateur.
 * Les classes sont nommées "Plante___Maladie" avec des underscores
 * (ex : "Tomato___Early_blight") ; on les transforme ici en libellés
 * simples à afficher dans l'interface.
 */
export function formatDiseaseLabel(rawClassName: string): {
  plant: string | null;
  condition: string;
  isHealthy: boolean;
} {
  const parts = rawClassName.split("___");
  const readable = (value: string) => value.replace(/_/g, " ").trim();
  const isHealthy = /healthy/i.test(rawClassName);

  if (parts.length === 2) {
    return {
      plant: readable(parts[0]),
      condition: readable(parts[1]),
      isHealthy,
    };
  }

  return { plant: null, condition: readable(rawClassName), isHealthy };
}

/**
 * Convertit une confiance (0 à 1) en pourcentage entier affichable.
 * Toute valeur invalide (NaN, infinie) est ramenée à 0 %, et les
 * valeurs hors intervalle sont bornées entre 0 et 100 %.
 */
export function formatConfidencePercent(confidence: number): number {
  if (!Number.isFinite(confidence)) {
    return 0;
  }

  const clamped = Math.min(1, Math.max(0, confidence));
  return Math.round(clamped * 100);
}

/**
 * Formate la date ISO d'une détection en français lisible
 * (ex : "30 déc. 2026, 08:51"). Renvoie "Date inconnue" si la
 * date stockée est illisible.
 */
export function formatDetectionDate(isoDate: string): string {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return "Date inconnue";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Vérifie qu'une valeur inconnue (issue du localStorage) a bien la
 * forme d'un élément d'historique. Tout le reste est rejeté : un
 * historique corrompu ou modifié à la main ne doit jamais casser
 * l'application.
 */
export function isDetectionHistoryItem(
  value: unknown,
): value is DetectionHistoryItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;

  return (
    typeof item.id === "string" &&
    item.id.length > 0 &&
    typeof item.fileName === "string" &&
    typeof item.className === "string" &&
    typeof item.confidence === "number" &&
    Number.isFinite(item.confidence) &&
    typeof item.createdAt === "string"
  );
}

/**
 * Crée une nouvelle entrée d'historique à partir du nom du fichier
 * analysé et de la prédiction reçue du backend.
 */
export function createDetectionHistoryItem(
  fileName: string,
  prediction: PredictionResponse,
  now: Date = new Date(),
): DetectionHistoryItem {
  return {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 10)}`,
    fileName,
    className: prediction.class_name,
    confidence: prediction.confidence,
    createdAt: now.toISOString(),
  };
}

/**
 * Relit et nettoie l'historique stocké : JSON invalide, valeur qui
 * n'est pas un tableau, ou entrées mal formées donnent une liste
 * vide ou filtrée, jamais une erreur. Le résultat est trié de la
 * détection la plus récente à la plus ancienne.
 */
export function parseDetectionHistory(
  raw: string | null,
): DetectionHistoryItem[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(isDetectionHistoryItem)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, MAX_DETECTION_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

/**
 * Prépare l'historique à être écrit dans le localStorage : tri de
 * la plus récente à la plus ancienne, et limitation au nombre
 * maximal d'entrées conservées.
 */
export function serializeDetectionHistory(
  items: DetectionHistoryItem[],
): string {
  const sorted = [...items]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, MAX_DETECTION_HISTORY_ITEMS);

  return JSON.stringify(sorted);
}

/** Retire une entrée de l'historique sans modifier le tableau d'origine */
export function removeDetectionHistoryItem(
  items: DetectionHistoryItem[],
  id: string,
): DetectionHistoryItem[] {
  return items.filter((item) => item.id !== id);
}

/** Compte les détections de plantes saines dans une liste d'historique */
export function countHealthyDetections(
  items: DetectionHistoryItem[],
): number {
  return items.filter((item) => /healthy/i.test(item.className)).length;
}
