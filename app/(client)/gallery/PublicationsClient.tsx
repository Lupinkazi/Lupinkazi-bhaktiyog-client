"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import { isAdminUploadedImage } from "@/lib/client/image-utils";
import styles from "./gallery.module.css";

type Publication = {
  id: string;
  title: string;
  category: string;
  cover: string;
  description?: string;
};

export default function PublicationsClient({
  initialWorks,
}: {
  initialWorks: Publication[];
}) {
  const [works, setWorks] = useState<Publication[]>(initialWorks);
  const isRefreshing = useRef<boolean>(false);
  const queuedRefresh = useRef<boolean>(false);
  const pollingInterval = useRef<NodeJS.Timeout | null>(null);
  const lastFetchTime = useRef<number>(0);
  const isVisible = useRef<boolean>(true);

  // Fetch fresh publications data - stable callback using refs
  const fetchPublications = useCallback(async () => {
    // Prevent overlapping requests - queue one follow-up if already refreshing
    if (isRefreshing.current) {
      queuedRefresh.current = true;
      return;
    }

    // Throttle: prevent fetches within 5 seconds of last fetch
    const now = Date.now();
    if (now - lastFetchTime.current < 5000) return;

    try {
      isRefreshing.current = true;
      lastFetchTime.current = now;

      const response = await fetch("/api/publications", {
        cache: "no-store",
      });

      if (response.ok) {
        const data = await response.json();
        // Accept valid empty arrays and non-empty arrays
        if (Array.isArray(data)) {
          // Only update if data has actually changed - compare all public fields including category
          setWorks((currentWorks) => {
            if (data.length !== currentWorks.length) {
              return data;
            }
            
            const hasChanged = data.some(
              (pub: Publication, idx: number) =>
                !currentWorks[idx] ||
                pub.id !== currentWorks[idx].id ||
                pub.title !== currentWorks[idx].title ||
                pub.category !== currentWorks[idx].category ||
                pub.cover !== currentWorks[idx].cover ||
                pub.description !== currentWorks[idx].description
            );

            return hasChanged ? data : currentWorks;
          });
        }
      }
    } catch (error) {
      console.error("Failed to fetch publications:", error);
      // Keep existing data on error
    } finally {
      isRefreshing.current = false;
      
      // Process queued refresh if one was requested during this refresh
      if (queuedRefresh.current) {
        queuedRefresh.current = false;
        setTimeout(() => fetchPublications(), 100);
      }
    }
  }, []); // Stable - no dependencies, uses only refs

  // Sync initialWorks when server provides updated data
  useEffect(() => {
    setWorks(initialWorks);
  }, [initialWorks]);

  // Initialize lastFetchTime after mount
  useEffect(() => {
    lastFetchTime.current = Date.now();
  }, []);

  // Setup visibility change listener
  useEffect(() => {
    const handleVisibilityChange = () => {
      const wasHidden = !isVisible.current;
      isVisible.current = !document.hidden;

      if (wasHidden && isVisible.current) {
        // Page became visible - refresh if data is stale
        const timeSinceLastFetch = Date.now() - lastFetchTime.current;
        if (timeSinceLastFetch > 30000) {
          fetchPublications();
        }
      }
    };

    const handleFocus = () => {
      if (isVisible.current) {
        const timeSinceLastFetch = Date.now() - lastFetchTime.current;
        if (timeSinceLastFetch > 30000) {
          fetchPublications();
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchPublications]);

  // Setup polling when page is visible
  useEffect(() => {
    pollingInterval.current = setInterval(() => {
      if (isVisible.current && !document.hidden) {
        fetchPublications();
      }
    }, 45000); // Poll every 45 seconds when visible

    return () => {
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current);
      }
    };
  }, [fetchPublications]);

  // Listen for cross-tab updates from admin dashboard
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;

    const channel = new BroadcastChannel("bhaktiyog-admin-updates");

    channel.onmessage = (event) => {
      // Handle both legacy and new notification formats
      if (
        event.data?.type === "publications-updated" ||
        (event.data?.type === "content-updated" && event.data?.section === "publications")
      ) {
        // Admin dashboard performed a mutation - refresh immediately
        fetchPublications();
      }
    };

    return () => {
      channel.close();
    };
  }, [fetchPublications]);

  return (
    <ul className={styles.publications} aria-label="हाम्रा प्रकाशित कृतिहरू">
      {works.map((work) => (
        <li key={work.id}>
          <article className={styles.publication}>
            <Image
              src={work.cover}
              alt={`${work.title} को आवरण`}
              width={2752}
              height={1536}
              sizes="(max-width: 640px) 90vw, (max-width: 1440px) 45vw, 648px"
              unoptimized={isAdminUploadedImage(work.cover)}
            />
            <header>
              <h3>{work.title}</h3>
              <small>{work.category}</small>
            </header>
            {work.description && <p>{work.description}</p>}
          </article>
        </li>
      ))}
    </ul>
  );
}
