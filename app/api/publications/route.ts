import { listContent } from "@/lib/server/content";
import { NextResponse } from "next/server";

export const runtime = "edge";

export async function GET() {
  try {
    const publications = await listContent("publications");
    
    // Return only public fields
    const publicData = publications.map((pub) => ({
      id: pub.id,
      title: pub.title,
      category: pub.category,
      cover: pub.cover,
      description: pub.description || "",
    }));

    return NextResponse.json(publicData, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("Failed to fetch publications:", error);
    return NextResponse.json(
      { error: "Failed to fetch publications" },
      { status: 500 }
    );
  }
}
