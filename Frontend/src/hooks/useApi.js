import { useCallback, useEffect, useState } from "react";
import { getJson } from "../api/tmdb";

export default function useApi(path) {
  const [result, setResult] = useState({ data: null, loading: Boolean(path), error: "", attempt: 0 });
  const retry = useCallback(() => setResult((current) => ({ ...current, loading: true, error: "", attempt: current.attempt + 1 })), []);

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    setResult((current) => ({ ...current, data: null, loading: true, error: "" }));
    getJson(path, controller.signal)
      .then((data) => setResult((current) => ({ ...current, data, loading: false, error: "" })))
      .catch((error) => {
        if (error.name !== "AbortError") setResult((current) => ({ ...current, loading: false, error: error.message }));
      });
    return () => controller.abort();
  }, [path, result.attempt]);

  return { ...result, retry };
}
