import { contentPage } from "@/lib/server/content";
import { NextResponse } from "next/server";



export async function GET(request: Request) {
  try {
    const {rows: publications,next} = await contentPage("publications",new URL(request.url).searchParams.get("cursor") || undefined);
    
    // Return only public fields
    const publicData = publications.map((pub) => ({
      id: pub.id,
      title: pub.title, titleEn:pub.titleEn, categoryEn:pub.categoryEn, descriptionEn:pub.descriptionEn,
      category: pub.category,
      cover: pub.cover,
      description: pub.description || "",
    }));

    return NextResponse.json(publicData, {
      headers: {
        ...(next ? {"X-Next-Cursor":next} : {}),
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
