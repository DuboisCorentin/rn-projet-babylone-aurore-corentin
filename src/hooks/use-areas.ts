import { useEffect, useState } from "react";

import { fetchAreas } from "@/services/recipes-service";

// charge la liste des pays pour le filtre « Origine ».
export function useAreas(): string[] {
  const [areas, setAreas] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetchAreas()
      .then((list) => {
        if (!cancelled) setAreas(list);
      })
      .catch(() => {
        if (!cancelled) setAreas([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return areas;
}
