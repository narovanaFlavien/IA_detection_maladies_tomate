import { AlertTriangle, History, Leaf, Trash2 } from "lucide-react";
import {
  formatConfidencePercent,
  formatDetectionDate,
  formatDiseaseLabel,
} from "../../utils/detectionHistory";
import type { DetectionHistoryItem } from "../../utils/detectionHistory";

/**
 * Propriétés du composant de liste d'historique.
 */
interface DetectionHistoryListProps {
  /** Détections enregistrées, de la plus récente à la plus ancienne */
  items: DetectionHistoryItem[];
  /** Supprime une détection de l'historique (par son identifiant) */
  onRemove: (id: string) => void;
  /** Efface tout l'historique */
  onClear: () => void;
}

/**
 * Affiche l'historique des détections d'une maladie sur une plante.
 *
 * Chaque détection réussie est conservée côté client (localStorage,
 * via le hook `useDetectionHistory`) : cette liste permet de la
 * retrouver, de consulter son niveau de confiance et sa date, de
 * supprimer une entrée ou de tout effacer. Quand l'historique est
 * vide, un message invite l'utilisateur à lancer sa première analyse
 * depuis la page de détection.
 */
export function DetectionHistoryList({
  items,
  onRemove,
  onClear,
}: DetectionHistoryListProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-white/60 px-6 py-10 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-moss-500/15 text-moss-600">
          <History className="h-6 w-6" strokeWidth={2} />
        </span>
        <h2 className="mt-4 font-display text-lg font-medium text-ink-900">
          Aucune détection pour le moment
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">
          Vos analyses réussies apparaîtront ici, dans l'ordre chronologique
          inverse, avec le nom de la maladie prédite et le niveau de confiance
          du modèle.
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Historique des détections" className="mt-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-lg font-medium text-ink-900">
          Historique des détections{" "}
          <span className="text-ink-400">({items.length})</span>
        </h2>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-coral-500 transition-colors hover:text-coral-600"
        >
          <Trash2 className="h-4 w-4" strokeWidth={2} />
          Tout effacer
        </button>
      </div>

      <ul className="mt-4 space-y-3">
        {items.map((item) => {
          const { plant, condition, isHealthy } = formatDiseaseLabel(
            item.className,
          );
          const confidencePercent = formatConfidencePercent(item.confidence);

          return (
            <li
              key={item.id}
              className="flex items-start gap-4 rounded-2xl border border-line bg-white/60 px-5 py-4"
            >
              <span
                className={[
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                  isHealthy
                    ? "bg-moss-500/15 text-moss-600"
                    : "bg-coral-500/15 text-coral-500",
                ].join(" ")}
              >
                {isHealthy ? (
                  <Leaf className="h-5 w-5" strokeWidth={2} />
                ) : (
                  <AlertTriangle className="h-5 w-5" strokeWidth={2} />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink-900">{condition}</p>
                <p className="mt-0.5 truncate text-sm text-ink-600">
                  {plant ? `${plant} · ` : ""}
                  {item.fileName}
                </p>
                <p className="mt-1 text-xs text-ink-400">
                  {formatDetectionDate(item.createdAt)}
                </p>

                <div className="mt-3 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                    <div
                      className={[
                        "h-full rounded-full",
                        isHealthy ? "bg-moss-500" : "bg-coral-500",
                      ].join(" ")}
                      style={{ width: `${confidencePercent}%` }}
                    />
                  </div>
                  <span className="shrink-0 text-xs font-medium text-ink-600">
                    {confidencePercent} %
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`Supprimer la détection du ${formatDetectionDate(item.createdAt)}`}
                className="shrink-0 rounded-full border border-line p-2 text-ink-400 transition-colors hover:border-coral-500/40 hover:text-coral-500"
              >
                <Trash2 className="h-4 w-4" strokeWidth={2} />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}