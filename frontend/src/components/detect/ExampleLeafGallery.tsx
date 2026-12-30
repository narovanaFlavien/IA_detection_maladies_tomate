
import { CheckCircle2, Hand, TriangleAlert } from "lucide-react";

export interface LeafExample {
  id: string;
  name: string;
  description: string;
  image: string;
  fileName: string;
  tone: "healthy" | "early" | "late";
}

const EXAMPLES: LeafExample[] = [
  {
    id: "healthy",
    name: "Tomate saine",
    description: "Feuille sans symptôme apparent",
    image: "/images/examples/tomato-healthy.png",
    fileName: "tomato-healthy.png",
    tone: "healthy",
  },
  {
    id: "early-blight",
    name: "Early Blight",
    description: "Alternariose",
    image: "/images/examples/tomato-early-blight.png",
    fileName: "tomato-early-blight.png",
    tone: "early",
  },
  {
    id: "late-blight",
    name: "Late Blight",
    description: "Mildiou",
    image: "/images/examples/tomato-late-blight.png",
    fileName: "tomato-late-blight.png",
    tone: "late",
  },
];

interface ExampleLeafGalleryProps {
  onSelectExample: (image: string, fileName: string) => void;
}

export function ExampleLeafGallery({
  onSelectExample,
}: ExampleLeafGalleryProps) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-medium text-ink-900">
            Essayez avec une feuille exemple
          </h2>
          <p className="mt-1 text-sm text-ink-400">
            Cliquez sur une image ou faites-la glisser dans la zone ci-dessus.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-50 px-3 py-1.5 text-xs text-moss-600">
          <Hand className="h-3.5 w-3.5" />
          Glisser-déposer disponible
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {EXAMPLES.map((example) => (
          <button
            key={example.id}
            type="button"
            draggable
            onClick={() =>
              onSelectExample(example.image, example.fileName)
            }
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = "copy";

              event.dataTransfer.setData(
                "application/x-plant-leaf-example",
                example.image,
              );

              event.dataTransfer.setData("text/plain", example.image);
            }}
            className="group overflow-hidden rounded-xl border border-line bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-moss-500/60 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss-500"
            aria-label={`Tester le modèle avec l'exemple ${example.name}`}
            title="Cliquer ou glisser cette image vers la zone de téléversement"
          >
            <div className="aspect-[16/10] overflow-hidden bg-parchment-100">
              <img
                src={example.image}
                alt={`Exemple de feuille de tomate : ${example.name}`}
                draggable={false}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                loading="lazy"
              />
            </div>

            <div className="flex items-center gap-2 px-3 py-3">
              {example.tone === "healthy" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-moss-600" />
              ) : (
                <TriangleAlert
                  className={`h-4 w-4 shrink-0 ${
                    example.tone === "early"
                      ? "text-amber-500"
                      : "text-coral-500"
                  }`}
                />
              )}

              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink-900">
                  {example.name}
                </span>
                <span className="block text-xs text-ink-400">
                  {example.description}
                </span>
              </span>
            </div>
          </button>
        ))}
      </div>

      <p className="mt-4 rounded-lg bg-sage-50 px-3 py-2 text-xs leading-relaxed text-ink-600">
        Ces images sont des exemples de démonstration. Le résultat dépend
        du modèle et ne constitue pas un diagnostic agronomique.
      </p>
    </section>
  );
}
