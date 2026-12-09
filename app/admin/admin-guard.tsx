"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Client-side guard to prevent accessing admin pages via browser back button after logout
 */
export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    // Prevent browser caching of admin pages
    window.history.replaceState(null, "", window.location.pathname);

    // Check session on mount and when page becomes visible
    const checkSession = async () => {
      try {
        const response = await fetch("/api/admin/session", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          // Session is invalid, redirect to login
          window.location.replace("/login");
        }
      } catch (error) {
        console.error("Session check failed:", error);
        window.location.replace("/login");
      }
    };

    // Check session immediately
    checkSession();

    // Check session when page becomes visible (e.g., after back navigation)
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkSession();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Prevent back navigation to cached page
    const preventBack = () => {
      window.history.pushState(null, "", window.location.pathname);
    };

    window.addEventListener("popstate", preventBack);

    // Initial push to prevent immediate back
    window.history.pushState(null, "", window.location.pathname);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("popstate", preventBack);
    };
  }, [router]);

  return <>{children}</>;
}
