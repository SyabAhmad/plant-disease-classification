import { useState, useEffect, useCallback } from "react";

export const useHistory = (params?: { q?: string; crop?: string }) => {
  const [predictions, setPredictions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  const loadHistory = useCallback(async (overwrite = false) => {
    if (!hasMore && !overwrite) return;
    setIsLoading(true);
    try {
      const url = new URL(`/api/history`, window.location.origin);
      if (params?.q) url.searchParams.set("q", params.q);
      if (params?.crop) url.searchParams.set("crop", params.crop);
      url.searchParams.set("page", page.toString());
      
      const res = await fetch(url.toString());
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load history");
      
      if (overwrite) {
        setPredictions(data.predictions || data);
      } else {
        setPredictions(prev => [...prev, ...(data.predictions || [])]);
      }
      setHasMore(data.hasMore ?? data.predictions?.length > 0);
      setPage(prev => prev + 1);
    } catch (err: any) {
      console.error("Load history error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [params, page]);

  const loadMore = useCallback(() => {
    setPage(prev => prev + 1);
    loadHistory(false);
  }, [loadHistory]);

  const search = useCallback((q: string) => {
    setPage(1);
    setPredictions([]);
    loadHistory(true);
  }, [loadHistory]);

  const filterByCrop = useCallback((crop: string) => {
    setPage(1);
    setPredictions([]);
    loadHistory(true);
  }, [loadHistory]);

  useEffect(() => {
    loadHistory();
  }, []);

  return {
    predictions,
    isLoading,
    hasMore,
    search,
    filterByCrop,
    loadMore,
  };
};