declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    dataLayer: unknown[];
  }
}

/**
 * Send a page_view event to Google Analytics 4.
 * Safe to call even before the gtag script has loaded — it silently
 * no-ops if window.gtag is not yet available.
 */
export function trackPageView(path: string) {
  if (typeof window.gtag !== "function") return;
  window.gtag("event", "page_view", {
    page_path: path,
    page_location: window.location.origin + path,
    page_title: document.title,
  });
}
