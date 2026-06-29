"use client";

import { useCallback, useEffect, useState } from "react";

import { getSafeErrorMessage, reportClientError } from "@/lib/security";
import { fetchDashboardApiData } from "@/services/dashboard.service";
import type { DashboardData } from "@/types/dashboard";

type UseDashboardDataResult = {
  data: DashboardData | null;
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
};

// Encapsulates dashboard data loading concerns for page-level components.
export function useDashboardData(): UseDashboardDataResult {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const payload = await fetchDashboardApiData();
      setData(payload);
    } catch (err) {
      reportClientError(err, "dashboard-load-manual-retry");
      setError(getSafeErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isSubscribed = true;

    // Initial route load is executed once and protected against unmount updates.
    fetchDashboardApiData()
      .then((payload) => {
        if (!isSubscribed) {
          return;
        }

        setData(payload);
        setError(null);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!isSubscribed) {
          return;
        }

        reportClientError(err, "dashboard-load-initial");
        setError(getSafeErrorMessage(err));
        setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, []);

  return {
    data,
    isLoading,
    error,
    reload: loadData,
  };
}
