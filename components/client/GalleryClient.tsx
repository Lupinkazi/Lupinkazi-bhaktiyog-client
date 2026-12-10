"use client";

import { useState, useEffect } from "react";
import Gallery from "./Gallery";
import { useContentSync } from "@/lib/client/use-content-sync";

type GalleryEntry = Record<string, string>;

export default function GalleryClient({
  initialEntries,
}: {
  initialEntries: GalleryEntry[];
}) {
  const [entries, setEntries] = useState<GalleryEntry[]>(initialEntries);

  // Sync with server when initialEntries updates after router.refresh()
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntries(initialEntries);
  }, [initialEntries]);

  // Setup automatic content synchronization
  useContentSync({
    section: "gallery",
    pollingInterval: 45000, // 45 seconds
  });

  return <Gallery entries={entries} />;
}
