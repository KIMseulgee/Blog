import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const postsDirectory = path.join(process.cwd(), "posts");

function checkAuth(request: NextRequest) {
  const session = request.cookies.get("admin_session")?.value;
  return session === process.env.ADMIN_SECRET;
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const { title, date, description, tags, content, thumbnail, newSlug } = await request.json();

  const oldFilePath = path.join(postsDirectory, `${slug}.mdx`);
  if (!fs.existsSync(oldFilePath)) {
    return NextResponse.json({ error: "포스트를 찾을 수 없습니다." }, { status: 404 });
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

  const targetSlug = newSlug || slug;
  const newFilePath = path.join(postsDirectory, `${targetSlug}.mdx`);

  fs.writeFileSync(newFilePath, frontmatter + content, "utf8");

  if (newSlug && newSlug !== slug) {
    fs.unlinkSync(oldFilePath);
  }

  return NextResponse.json({ ok: true, slug: targetSlug });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const filePath = path.join(postsDirectory, `${slug}.mdx`);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "포스트를 찾을 수 없습니다." }, { status: 404 });
  }

  fs.unlinkSync(filePath);
  return NextResponse.json({ ok: true });
}
