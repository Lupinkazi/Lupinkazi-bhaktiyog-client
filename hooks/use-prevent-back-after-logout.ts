"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Hook to prevent browser back navigation to protected pages after logout
 * Only works on client-side pages (not dashboard and login)
 */
export function usePreventBackAfterLogout() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Skip for dashboard and login pages
    if (pathname?.startsWith("/admin") || pathname?.startsWith("/login")) {
      return;
    }

    // Check if user is logged out (no session)
    const checkSession = async () => {
      try {
        const response = await fetch("/api/admin/session", {
          method: "GET",
          credentials: "include",
        });

        // If session is invalid/expired and we're on a protected page
        if (!response.ok) {
          // Replace current history state to prevent back navigation
          window.history.replaceState(null, "", pathname);
          
          // Add a popstate listener to prevent back navigation
          const preventBack = (e: PopStateEvent) => {
            window.history.pushState(null, "", pathname);
          };

          window.addEventListener("popstate", preventBack);

          // Cleanup
          return () => {
            window.removeEventListener("popstate", preventBack);
          };
        }
      } catch (error) {
        console.error("Session check failed:", error);
      }
    };

    checkSession();
  }, [pathname, router]);
}
