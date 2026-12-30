import { useMemo } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, History, Leaf, ScanLine } from "lucide-react";
import { DetectionHistoryList } from "../components/detect/DetectionHistoryList";
import { useDetectionHistory } from "../hooks/useDetectionHistory";
import {
  countHealthyDetections,
  formatDetectionDate,
} from "../utils/detectionHistory";

/**
 * Page « Historique » : récapitule les détections réussies de
 * l'utilisateur sur ce poste.
 *
 * Les données proviennent uniquement du localStorage (hook
 * `useDetectionHistory`) : aucun appel au backend n'est effectué
 * ici. La page affiche quelques compteurs de résumé (nombre total
 * de détections, plantes saines, date de la dernière analyse) puis
 * la liste complète, gérable entrée par entrée.
 */
export function HistoryPage() {
  const { items, removeDetection, clearHistory } = useDetectionHistory();

  const healthyCount = useMemo(() => countHealthyDetections(items), [items]);
  const lastDetection = items[0] ?? null;

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-2xl font-medium text-ink-900">
        Historique des détections
      </h1>

      <p className="mt-2 text-ink-600">
        Retrouvez ici toutes les analyses réussies effectuées sur cet
        appareil, de la plus récente à la plus ancienne. Cet historique est
        conservé uniquement dans votre navigateur.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white/60 px-5 py-4">
          <p className="flex items-center gap-2 text-xs font-medium text-ink-400">
            <History className="h-4 w-4" strokeWidth={2} />
            Détections enregistrées
          </p>
          <p className="mt-2 font-display text-2xl font-medium text-ink-900">
            {items.length}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-white/60 px-5 py-4">
          <p className="flex items-center gap-2 text-xs font-medium text-ink-400">
            <Leaf className="h-4 w-4" strokeWidth={2} />
            Plantes saines détectées
          </p>
          <p className="mt-2 font-display text-2xl font-medium text-ink-900">
            {healthyCount}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-white/60 px-5 py-4">
          <p className="flex items-center gap-2 text-xs font-medium text-ink-400">
            <CalendarDays className="h-4 w-4" strokeWidth={2} />
            Dernière détection
          </p>
          <p className="mt-2 truncate font-display text-lg font-medium text-ink-900">
            {lastDetection ? formatDetectionDate(lastDetection.createdAt) : "—"}
          </p>
        </div>
      </div>

      <DetectionHistoryList
        items={items}
        onRemove={removeDetection}
        onClear={clearHistory}
      />

      {items.length === 0 && (
        <p className="mt-6">
          <Link
            to="/detecter"
            className="inline-flex items-center gap-2 rounded-full bg-moss-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-moss-500"
          >
            <ScanLine className="h-4 w-4" strokeWidth={2} />
            Lancer une détection
          </Link>
        </p>
      )}
    </div>
  );
}