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
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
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
