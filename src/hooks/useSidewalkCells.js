import { startTransition, useEffect, useState } from "react";

import { fetchSidewalkCells } from "../api/client";

const DEFAULT_BBOX = "37.50,55.68,37.75,55.82";
const sidewalkCellsCache = new Map();

export function useSidewalkCells({ enabled, bbox, resolution = 9 }) {
  const [cells, setCells] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      setError("");
      setCells(null);
      return undefined;
    }

    const controller = new AbortController();
    const effectiveBbox = bbox || DEFAULT_BBOX;
    const cacheKey = `${resolution}:${effectiveBbox}`;
    const cachedCells = sidewalkCellsCache.get(cacheKey);
    if (cachedCells) {
      setCells(cachedCells);
      setLoading(false);
      setError("");
      return () => controller.abort();
    }

    async function load() {
      setLoading(true);
      setError("");
      try {
        const payload = await fetchSidewalkCells(effectiveBbox, resolution, { signal: controller.signal });
        sidewalkCellsCache.set(cacheKey, payload);
        startTransition(() => setCells(payload));
      } catch (nextError) {
        if (nextError.name !== "AbortError") {
          startTransition(() => {
            setCells(null);
            setError(nextError.message || "Не удалось загрузить H3-ячейки");
          });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    const timeoutId = window.setTimeout(load, 180);
    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [bbox, enabled, resolution]);

  return { cells, loading, error };
}
