"use client";

import { useEffect } from "react";
import { DashboardErrorState } from "@/components/dashboard";
import { reportClientError } from "@/lib/security";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Send route boundary errors to the browser console for diagnostics.
  useEffect(() => {
    reportClientError(error, "dashboard-route-error", error.digest);
  }, [error]);

  return (
    <DashboardErrorState
      message="We hit an unexpected issue while loading executive insights. Please try again."
      onRetry={reset}
    />
  );
}
