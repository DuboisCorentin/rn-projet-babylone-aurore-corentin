import { useState } from "react";

import { compressPhoto, photoErrorMessage, pickPhotoFromLibrary, takePhoto } from "@/services/photo-service";

// Choix de la photo du plat : appareil photo ou galerie, puis compression.
// onPicked reçoit la photo prête à être enregistrée (data URI base64).
export function usePhotoPicker(onPicked: (dataUri: string) => void) {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (open: () => Promise<string | null>) => {
    setError(null);
    try {
      const uri = await open();
      if (!uri) return; // annulé
      setProcessing(true);
      onPicked(await compressPhoto(uri));
    } catch (e) {
      setError(photoErrorMessage(e));
    } finally {
      setProcessing(false);
    }
  };

  return {
    processing,
    error,
    // À appeler directement dans un onPress (exigence du navigateur sur le web)
    fromCamera: () => run(takePhoto),
    fromLibrary: () => run(pickPhotoFromLibrary),
  };
}

export type PhotoPickerController = ReturnType<typeof usePhotoPicker>;
