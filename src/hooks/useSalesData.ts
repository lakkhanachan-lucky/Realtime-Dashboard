'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchAndParseGviz } from '@/lib/gviz-parser';
import type { ParsedSheet } from '@/types/sales';

const POLL_INTERVAL_SECONDS = 30;

interface UseSalesDataReturn {
  data: ParsedSheet | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  countdown: number;
  lastUpdated: Date | null;
  refresh: () => void;
}

export function useSalesData(): UseSalesDataReturn {
  const [data, setData] = useState<ParsedSheet | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(POLL_INTERVAL_SECONDS);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Tracks the actual timestamp of the last fetch for drift-resistant countdown
  const lastFetchAt = useRef<number>(Date.now());

  const fetchData = useCallback(async (isBackground = false) => {
    if (isBackground) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const sheet = await fetchAndParseGviz();
      setData(sheet);
      setLastUpdated(new Date());
      lastFetchAt.current = Date.now();
      setCountdown(POLL_INTERVAL_SECONDS);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'เกิดข้อผิดพลาดในการดึงข้อมูล';
      setError(msg);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  // Polling — background refresh every 30 seconds
  useEffect(() => {
    const poll = setInterval(() => {
      fetchData(true);
    }, POLL_INTERVAL_SECONDS * 1000);
    return () => clearInterval(poll);
  }, [fetchData]);

  // Countdown ticker — drift-resistant: computes from actual last fetch time
  useEffect(() => {
    const tick = setInterval(() => {
      const elapsed = Math.floor((Date.now() - lastFetchAt.current) / 1000);
      setCountdown(Math.max(0, POLL_INTERVAL_SECONDS - elapsed));
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  return {
    data,
    isLoading: isLoading && data === null,
    isRefreshing,
    error,
    countdown,
    lastUpdated,
    refresh: () => fetchData(false),
  };
}
