import { NextResponse } from "next/server";
import { getAllPosts, getAllTags } from "@/lib/posts";

export async function GET() {
  const posts = getAllPosts();
  const tags = getAllTags().map((t) => t.tag);

  return NextResponse.json(
    { posts, tags },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    }
  );
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
