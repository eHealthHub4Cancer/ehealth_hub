import { useEffect, useRef, useState } from 'react';
import { getSabMembers } from './api';

const CACHE_KEY = 'sab_members_cache';
const REFRESH_INTERVAL = 60 * 1000;
const CACHE_EXPIRY = 3 * 60 * 60 * 1000;

function readCache() {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (cached && Array.isArray(cached.data) && Number.isFinite(cached.timestamp) &&
        Date.now() >= cached.timestamp && Date.now() - cached.timestamp <= CACHE_EXPIRY) return cached;
  } catch { /* Storage restrictions or invalid cache must not block the API. */ }
  return null;
}

export default function useSabMembers() {
  const [cached] = useState(readCache);
  const [members, setMembers] = useState(cached?.data || []);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const hasData = useRef(Boolean(cached));
  const lastRequest = useRef(cached?.timestamp ?? null);

  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    const refresh = async (force = false) => {
      if (pending || (!force && lastRequest.current !== null && Date.now() - lastRequest.current < REFRESH_INTERVAL)) return;
      pending = true;
      lastRequest.current = Date.now();
      if (!hasData.current) setLoading(true);
      setError(false);
      try {
        const data = await getSabMembers({ signal: controller.signal });
        if (controller.signal.aborted) return;
        if (!Array.isArray(data)) throw new Error('Invalid SAB response');
        hasData.current = true;
        setMembers(data);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data }));
        } catch { /* Keep fresh data usable even when browser storage is full. */ }
      } catch (failure) {
        if (!controller.signal.aborted && !hasData.current) {
          setError(/\b404\b/.test(failure.message) ? 'unavailable' : 'error');
        }
      } finally {
        pending = false;
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    refresh(retryCount > 0);
    window.addEventListener('focus', refreshWhenVisible);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    const timer = window.setInterval(refreshWhenVisible, REFRESH_INTERVAL);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshWhenVisible);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
      // StrictMode may restart this effect after aborting its initial request.
      if (pending) lastRequest.current = null;
    };
  }, [retryCount]);

  return { members, loading, error, retry: () => setRetryCount(value => value + 1) };
}
