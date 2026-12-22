import { useEffect, useMemo, useState } from "react";
import { readStorage, writeStorage } from "../utils/storage";

const KEY = "stylesphere-recently-viewed";
const LIMIT = 8;

// Tracks product IDs the shopper has opened (newest first).
// `ids` is what was stored BEFORE the current view, so it never lags behind.
export default function useRecentlyViewed(currentId) {
  const [clearedAt, setClearedAt] = useState(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ids = useMemo(() => {
    const saved = readStorage(KEY, []);
    return Array.isArray(saved) ? saved : [];
  }, [currentId, clearedAt]);

  useEffect(() => {
    if (currentId == null) return;
    const id = String(currentId);
    const saved = readStorage(KEY, []);
    const list = Array.isArray(saved) ? saved : [];
    writeStorage(KEY, [id, ...list.filter((item) => item !== id)].slice(0, LIMIT));
  }, [currentId]);

  const clear = () => {
    writeStorage(KEY, []);
    setClearedAt((n) => n + 1);
  };

  return { ids, clear };
}
