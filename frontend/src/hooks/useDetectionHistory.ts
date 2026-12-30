import { useCallback, useEffect, useState } from "react";
import type { PredictionResponse } from "../types/prediction";
import {
  createDetectionHistoryItem,
  parseDetectionHistory,
  removeDetectionHistoryItem,
  serializeDetectionHistory,
  DETECTION_HISTORY_STORAGE_KEY,
  MAX_DETECTION_HISTORY_ITEMS,
} from "../utils/detectionHistory";
import type { DetectionHistoryItem } from "../utils/detectionHistory";

/**
 * Résultat exposé par le hook d'historique des détections.
 */
export interface UseDetectionHistoryResult {
  /** Entrées de l'historique, de la plus récente à la plus ancienne */
  items: DetectionHistoryItem[];
  /** Enregistre une nouvelle détection réussie dans l'historique */
  addDetection: (fileName: string, prediction: PredictionResponse) => void;
  /** Supprime une entrée par son identifiant */
  removeDetection: (id: string) => void;
  /** Efface tout l'historique */
  clearHistory: () => void;
}

/**
 * Relit l'historique depuis le localStorage au premier rendu.
 * Si le stockage est indisponible (navigation privée, quota,
 * ancien contenu illisible), on démarre avec une liste vide
 * plutôt que de planter l'interface.
 */
function loadInitialHistory(): DetectionHistoryItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    return parseDetectionHistory(
      window.localStorage.getItem(DETECTION_HISTORY_STORAGE_KEY),
    );
  } catch {
    return [];
  }
}

/**
 * Gère l'historique des détections côté client.
 *
 * L'historique est conservé uniquement dans le navigateur de
 * l'utilisateur (localStorage) : aucune donnée n'est envoyée au
 * backend. Chaque changement d'état est persisté automatiquement.
 */
export function useDetectionHistory(): UseDetectionHistoryResult {
  const [items, setItems] = useState<DetectionHistoryItem[]>(loadInitialHistory);

  // Persiste l'historique à chaque changement. Si l'écriture échoue
  // (quota dépassé, stockage bloqué), l'historique reste utilisable
  // en mémoire le temps de la session.
  useEffect(() => {
    try {
      window.localStorage.setItem(
        DETECTION_HISTORY_STORAGE_KEY,
        serializeDetectionHistory(items),
      );
    } catch {
      // Stockage indisponible : on continue en mémoire uniquement.
    }
  }, [items]);

  const addDetection = useCallback(
    (fileName: string, prediction: PredictionResponse) => {
      const item = createDetectionHistoryItem(fileName, prediction);

      setItems((previous) =>
        [item, ...previous].slice(0, MAX_DETECTION_HISTORY_ITEMS),
      );
    },
    [],
  );

  const removeDetection = useCallback((id: string) => {
    setItems((previous) => removeDetectionHistoryItem(previous, id));
  }, []);

  const clearHistory = useCallback(() => {
    setItems([]);
  }, []);

  return {
    items,
    addDetection,
    removeDetection,
    clearHistory,
  };
}