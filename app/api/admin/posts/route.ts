import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const postsDirectory = path.join(process.cwd(), "posts");

function checkAuth(request: NextRequest) {
  const session = request.cookies.get("admin_session")?.value;
  return session === process.env.ADMIN_SECRET;
}

export async function POST(request: NextRequest) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug, title, date, description, tags, content, thumbnail } = await request.json();

  if (!slug || !title || !content) {
    return NextResponse.json({ error: "slug, title, content는 필수입니다." }, { status: 400 });
  }

  const filePath = path.join(postsDirectory, `${slug}.mdx`);
  if (fs.existsSync(filePath)) {
    return NextResponse.json({ error: "이미 존재하는 슬러그입니다." }, { status: 409 });
  }

  const tagsArray = typeof tags === "string"
    ? tags.split(",").map((t: string) => t.trim()).filter(Boolean)
    : tags ?? [];

  const thumbnailLine = thumbnail ? `\nthumbnail: "${thumbnail}"` : "";

  const frontmatter = `---
title: "${title}"
date: "${date || new Date().toISOString().split("T")[0]}"
description: "${description || ""}"
tags: [${tagsArray.map((t: string) => `"${t}"`).join(", ")}]${thumbnailLine}
---

`;

  fs.writeFileSync(filePath, frontmatter + content, "utf8");

  return NextResponse.json({ ok: true, slug });
}
