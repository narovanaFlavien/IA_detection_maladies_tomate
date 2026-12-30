import { useCallback, useEffect, useRef } from "react";
import { useImageUpload } from "../hooks/useImageUpload";
import { useDetectionHistory } from "../hooks/useDetectionHistory";
import { ImageDropzone } from "../components/detect/ImageDropzone";
import { ExampleLeafGallery } from "../components/detect/ExampleLeafGallery";
import { ImagePreview } from "../components/detect/ImagePreview";
import { LoadingState } from "../components/detect/LoadingState";
import { ErrorState } from "../components/detect/ErrorState";
import { PredictionResult } from "../components/detect/PredictionResult";

export function DetectPage() {
  const {
    file,
    previewUrl,
    status,
    result,
    errorMessage,
    selectFile,
    analyze,
    reset,
  } = useImageUpload();

  const { addDetection } = useDetectionHistory();

  // Enregistre chaque détection réussie une seule fois dans
  // l'historique local (stockage du navigateur uniquement,
  // aucun envoi supplémentaire au backend).
  const recordedSignatureRef = useRef<string | null>(null);

  useEffect(() => {
    if (status !== "success" || !result || !file) {
      return;
    }

    const signature = `${file.name}|${result.class_name}|${result.confidence}`;

    if (recordedSignatureRef.current === signature) {
      return;
    }

    recordedSignatureRef.current = signature;
    addDetection(file.name, result);
  }, [status, result, file, addDetection]);

  // Charge une image locale et la transforme en véritable File.
  const selectExample = useCallback(
    async (image: string, fileName: string) => {
      try {
        const response = await fetch(image);

        if (!response.ok) {
          throw new Error(`Impossible de charger : ${image}`);
        }

        const blob = await response.blob();

        const exampleFile = new File([blob], fileName, {
          type: blob.type || "image/png",
          lastModified: Date.now(),
        });

        selectFile(exampleFile);
      } catch (error) {
        console.error("Erreur de chargement de l'exemple :", error);
      }
    },
    [selectFile],
  );

  // Accepte uniquement les chemins des trois exemples locaux.
  const selectDroppedExample = useCallback(
    (image: string) => {
      const examples = [
        {
          image: "/images/examples/tomato-healthy.png",
          name: "tomato-healthy.png",
        },
        {
          image: "/images/examples/tomato-early-blight.png",
          name: "tomato-early-blight.png",
        },
        {
          image: "/images/examples/tomato-late-blight.png",
          name: "tomato-late-blight.png",
        },
      ];

      const example = examples.find((item) => item.image === image);

      if (example) {
        void selectExample(example.image, example.name);
      }
    },
    [selectExample],
  );

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-2xl font-medium text-ink-900">
        Détecter une maladie
      </h1>

      <p className="mt-2 text-ink-600">
        Déposez une photo nette d'une feuille de tomate pour obtenir une
        prédiction, ou utilisez l'un de nos exemples pour tester le modèle.
      </p>

      <div className="mt-8 space-y-5">
        {!previewUrl && (
          <>
            <ImageDropzone
              onFileSelected={selectFile}
              onExampleDropped={selectDroppedExample}
            />

            <ExampleLeafGallery
              onSelectExample={(image, fileName) => {
                void selectExample(image, fileName);
              }}
            />
          </>
        )}

        {previewUrl && file && (
          <ImagePreview
            previewUrl={previewUrl}
            fileName={file.name}
            isAnalyzing={status === "loading"}
            onAnalyze={analyze}
            onReset={reset}
          />
        )}

        {status === "loading" && <LoadingState />}

        {status === "error" && errorMessage && (
          <ErrorState message={errorMessage} />
        )}

        {status === "success" && result && (
          <PredictionResult
            diseaseClass={result.class_name}
            confidence={result.confidence}
          />
        )}
      </div>
    </div>
  );
}