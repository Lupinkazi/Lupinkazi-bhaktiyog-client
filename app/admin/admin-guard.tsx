"use client";

import { useEffect } from "react";


/**
 * Client-side guard to prevent accessing admin pages via browser back button after logout
 */
export default function AdminGuard({ children }: { children: React.ReactNode }) {


  useEffect(() => {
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

    window.addEventListener("pageshow", checkSession);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pageshow", checkSession);
    };
  }, []);

  return <>{children}</>;
}
