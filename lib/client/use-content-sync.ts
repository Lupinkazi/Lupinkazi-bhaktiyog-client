/**
 * Content synchronization hook for automatic frontend updates
 * 
 * Coordinates multiple refresh mechanisms:
 * - Cross-tab admin update notifications via BroadcastChannel
 * - Periodic polling when page is visible
 * - Refresh on visibility/focus changes
 * 
 * Features:
 * - Request deduplication and overlap prevention
 * - Automatic cleanup on unmount
 * - Preservation of last successful content on errors
 * 
 * @react-compiler-skip This hook manages refs intentionally for performance
 */

import { useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { startTransition } from "react";

export type ContentSection = "publications" | "gallery" | "programs" | "jyotish-consultation";

interface ContentSyncOptions {
  section: ContentSection;
  /**
   * Polling interval in milliseconds when page is visible
   * @default 45000 (45 seconds)
   */
  pollingInterval?: number;
  /**
   * Minimum time between refresh requests in milliseconds
   * @default 5000 (5 seconds)
   */
  throttleMs?: number;
  /**
   * Custom refresh function. If not provided, uses router.refresh()
   */
  onRefresh?: () => void | Promise<void>;
}

export function useContentSync({
  section,
  pollingInterval = 45000,
  throttleMs = 5000,
  onRefresh,
}: ContentSyncOptions) {
  const router = useRouter();
  const lastRefreshTime = useRef<number>(0);
  const isRefreshing = useRef<boolean>(false);
  const queuedRefresh = useRef<boolean>(false);
  const pollingTimerId = useRef<NodeJS.Timeout | null>(null);
  const isPageVisible = useRef<boolean>(true);

  // Store dependencies in refs to avoid stale closures
  const sectionRef = useRef(section);
  const throttleMsRef = useRef(throttleMs);
  const onRefreshRef = useRef(onRefresh);
  const routerRef = useRef(router);

  // Update refs when dependencies change
  useEffect(() => {
    sectionRef.current = section;
    throttleMsRef.current = throttleMs;
    onRefreshRef.current = onRefresh;
    routerRef.current = router;
  }, [section, throttleMs, onRefresh, router]);

  // Create stable refresh callback
  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const refresh = useCallback(async () => {
    // If already refreshing, queue one follow-up
    if (isRefreshing.current) {
      queuedRefresh.current = true;
      return;
    }

    // Throttle: prevent requests within throttleMs of last refresh
    const now = Date.now();
    const timeSinceLastRefresh = now - lastRefreshTime.current;
    if (timeSinceLastRefresh < throttleMsRef.current) {
      return;
    }

    isRefreshing.current = true;
    lastRefreshTime.current = now;

    try {
      const refreshFn = onRefreshRef.current;
      const r = routerRef.current;
      
      if (refreshFn) {
        await refreshFn();
      } else {
        // Use router.refresh in a transition to avoid blocking UI
        startTransition(() => {
          r.refresh();
        });
      }
    } catch (error) {
      console.error(`Content sync refresh failed for ${sectionRef.current}:`, error);
      // Keep existing content on error - don't update state
    } finally {
      isRefreshing.current = false;
      
      // Process queued refresh if one was requested during this refresh
      if (queuedRefresh.current) {
        queuedRefresh.current = false;
        // Schedule the queued refresh for next tick
        setTimeout(() => refresh(), 100);
      }
    }
  }, []); // Empty deps - all values accessed via refs

  // Initialize last refresh time on mount
  useEffect(() => {
    lastRefreshTime.current = Date.now();
  }, []);

  // Setup cross-tab admin update notifications
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;

    const channel = new BroadcastChannel("bhaktiyog-admin-updates");

    channel.onmessage = (event) => {
      // Handle both legacy format and new format
      if (event.data?.type === "publications-updated" && section === "publications") {
        refresh();
      } else if (
        event.data?.type === "content-updated" &&
        event.data?.section === section
      ) {
        refresh();
      }
    };

    return () => {
      channel.close();
    };
  }, [section, refresh]);

  // Setup visibility change listener
  useEffect(() => {
    const handleVisibilityChange = () => {
      const wasHidden = !isPageVisible.current;
      isPageVisible.current = !document.hidden;

      // Page became visible - refresh if data might be stale
      if (wasHidden && isPageVisible.current) {
        const timeSinceLastRefresh = Date.now() - lastRefreshTime.current;
        // Refresh if more than 30 seconds since last refresh
        if (timeSinceLastRefresh > 30000) {
          refresh();
        }
      }
    };

    const handleFocus = () => {
      // Window regained focus - refresh if stale
      if (isPageVisible.current) {
        const timeSinceLastRefresh = Date.now() - lastRefreshTime.current;
        if (timeSinceLastRefresh > 30000) {
          refresh();
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, [refresh]);

  // Setup periodic polling when page is visible
  useEffect(() => {
    pollingTimerId.current = setInterval(() => {
      // Only poll if page is visible and not hidden
      if (isPageVisible.current && !document.hidden) {
        refresh();
      }
    }, pollingInterval);

    return () => {
      if (pollingTimerId.current) {
        clearInterval(pollingTimerId.current);
        pollingTimerId.current = null;
      }
    };
  }, [pollingInterval, refresh]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (pollingTimerId.current) {
        clearInterval(pollingTimerId.current);
      }
      isRefreshing.current = false;
      queuedRefresh.current = false;
    };
  }, []);
}
