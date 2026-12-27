import { useEffect, useState } from "react";
import { parseDataset } from "./parse";
import type { Dataset, RawDataset } from "./types";

const cache = new Map<string, Dataset>();

export interface DatasetState {
  data: Dataset | null;
  loading: boolean;
  error: string | null;
}

/** Fetches (and caches) a Nextstrain dataset by id. */
export function useDataset(id: string): DatasetState {
  const [state, setState] = useState<DatasetState>(() => ({
    data: cache.get(id) ?? null,
    loading: !cache.has(id),
    error: null,
  }));

  useEffect(() => {
    const cached = cache.get(id);
    if (cached) {
      setState({ data: cached, loading: false, error: null });
      return;
    }

    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });

    fetch(`https://data.nextstrain.org/${id}.json`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json() as Promise<RawDataset>;
      })
      .then((raw) => {
        const parsed = parseDataset(raw);
        cache.set(id, parsed);
        setState({ data: parsed, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          data: null,
          loading: false,
          error: err instanceof Error ? err.message : "Failed to load dataset",
        });
      });

    return () => controller.abort();
  }, [id]);

  return state;
}

