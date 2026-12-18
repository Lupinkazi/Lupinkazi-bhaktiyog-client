"use client";

import Gallery from "./Gallery";

type GalleryEntry = Record<string, string>;

export default function GalleryClient({
  initialEntries, children,
}: {
  initialEntries: GalleryEntry[];
  children: React.ReactNode;
}) {
  const entries = initialEntries;
  return <Gallery entries={entries}>{children}</Gallery>;
}
