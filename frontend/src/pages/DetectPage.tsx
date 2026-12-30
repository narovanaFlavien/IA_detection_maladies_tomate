
import { useCallback } from "react";
import { useImageUpload } from "../hooks/useImageUpload";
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
          image: "/images/examples/Tomato-healthy.webp",
          name: "Tomato-healthy.webp",
        },
        {
          image: "/images/examples/Tomato-early-blight.webp",
          name: "Tomato-early-blight.webp",
        },
        {
          image: "/images/examples/Tomato-late-blight.jpg",
          name: "Tomato-late-blight.jpg",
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
    <div className="">
      <h1 className="font-display text-2xl font-medium text-ink-900">
        Détecter une maladie
      </h1>

      <p className="mt-2 text-ink-600">
        Déposez une photo nette d'une feuille de tomate pour obtenir une
        prédiction, ou utilisez l'un de nos exemples pour tester le modèle.
      </p>

      <div className="mt-8 space-y-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
            {!previewUrl && (
            <>
              <ImageDropzone
                onFileSelected={selectFile}
                onExampleDropped={selectDroppedExample}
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
        </div>
        <div>
          {!previewUrl && (
            <ExampleLeafGallery
                onSelectExample={(image, fileName) => {
                  void selectExample(image, fileName);
                }}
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
    </div>
  );
}
