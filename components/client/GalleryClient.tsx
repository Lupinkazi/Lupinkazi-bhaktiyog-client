"use client";

import Gallery from "./Gallery";

type GalleryEntry = Record<string, string>;

export default function GalleryClient({
  initialEntries,
}: {
  initialEntries: GalleryEntry[];
}) {
  const entries = initialEntries;
  return <Gallery entries={entries} />;
}
