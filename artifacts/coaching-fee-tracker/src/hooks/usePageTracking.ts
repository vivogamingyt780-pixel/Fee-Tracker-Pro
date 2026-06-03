import { useEffect } from "react";
import { useLocation } from "wouter";
import { trackPageView } from "@/lib/analytics";

/**
 * Tracks a GA4 page_view event on every wouter route change,
 * including the initial page load.
 *
 * Must be called inside a component that is a child of <WouterRouter>.
 */
export function usePageTracking() {
  const [location] = useLocation();
  useEffect(() => {
    trackPageView(location);
  }, [location]);
}
