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
  const [isPolling, setIsPolling] = useState(false);
  const pollingInterval = useRef<NodeJS.Timeout | null>(null);
  const lastFetchTime = useRef<number>(0);
  const isVisible = useRef<boolean>(true);

  // Fetch fresh publications data
  const fetchPublications = useCallback(async () => {
    // Prevent overlapping requests
    if (isPolling) return;

    // Throttle: prevent fetches within 10 seconds of last fetch
    const now = Date.now();
    if (now - lastFetchTime.current < 10000) return;

    try {
      setIsPolling(true);
      lastFetchTime.current = now;

      const response = await fetch("/api/publications", {
        method: "GET",
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          // Only update if data has actually changed
          setWorks((currentWorks) => {
            const hasChanged =
              data.length !== currentWorks.length ||
              data.some(
                (pub: Publication, idx: number) =>
                  !currentWorks[idx] ||
                  pub.id !== currentWorks[idx].id ||
                  pub.title !== currentWorks[idx].title ||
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
      setIsPolling(false);
    }
  }, [isPolling]);

  // Initialize lastFetchTime after mount
  useEffect(() => {
    lastFetchTime.current = Date.now();
  }, []);

  // Setup visibility change listener
  useEffect(() => {
    const handleVisibilityChange = () => {
      isVisible.current = !document.hidden;

      if (isVisible.current) {
        // Page became visible - refresh immediately if data is stale
        const timeSinceLastFetch = Date.now() - lastFetchTime.current;
        if (timeSinceLastFetch > 30000) {
          fetchPublications();
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchPublications]);

  // Setup polling when page is visible
  useEffect(() => {
    // Start polling after 30 seconds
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
      if (event.data?.type === "publications-updated") {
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
