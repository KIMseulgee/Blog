import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

const postsDirectory = path.join(process.cwd(), "posts");

function checkAuth(request: NextRequest) {
  const session = request.cookies.get("admin_session")?.value;
  return session === process.env.ADMIN_SECRET;
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const filePath = path.join(postsDirectory, `${slug}.mdx`);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "포스트를 찾을 수 없습니다." }, { status: 404 });
  }

  const { tags } = await request.json();
  const tagsArray: string[] = Array.isArray(tags)
    ? tags.map((t: string) => t.trim()).filter(Boolean)
    : [];

  const fileContents = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(fileContents);

  data.tags = tagsArray;

  const newFrontmatter = Object.entries(data)
    .map(([key, value]) => {
      if (Array.isArray(value)) return `${key}: [${value.map((v) => `"${v}"`).join(", ")}]`;
      return `${key}: "${value}"`;
    })
    .join("\n");

  fs.writeFileSync(filePath, `---\n${newFrontmatter}\n---\n${content}`, "utf8");

  return NextResponse.json({ ok: true, tags: tagsArray });
}
