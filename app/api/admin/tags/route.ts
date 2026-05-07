import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const tagsFile = path.join(process.cwd(), "data/tags.json");

function checkAuth(request: NextRequest) {
  const session = request.cookies.get("admin_session")?.value;
  return session === process.env.ADMIN_SECRET;
}

function readTags(): string[] {
  if (!fs.existsSync(tagsFile)) return [];
  return JSON.parse(fs.readFileSync(tagsFile, "utf8")).tags ?? [];
}

function writeTags(tags: string[]) {
  fs.writeFileSync(tagsFile, JSON.stringify({ tags }, null, 2), "utf8");
}

export async function GET() {
  return NextResponse.json({ tags: readTags() });
}

export async function POST(request: NextRequest) {
  if (!checkAuth(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { tag } = await request.json();
  const trimmed = tag?.trim();
  if (!trimmed) return NextResponse.json({ error: "태그 이름이 필요합니다." }, { status: 400 });

  const tags = readTags();
  if (tags.includes(trimmed)) return NextResponse.json({ error: "이미 존재하는 태그입니다." }, { status: 409 });

  tags.push(trimmed);
  writeTags(tags);
  return NextResponse.json({ tags });
}

export async function DELETE(request: NextRequest) {
  if (!checkAuth(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { tag } = await request.json();
  const tags = readTags().filter((t) => t !== tag);
  writeTags(tags);
  return NextResponse.json({ tags });
}

export async function PUT(request: NextRequest) {
  if (!checkAuth(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { from, to } = await request.json();
  const trimmedTo = to?.trim();
  if (!trimmedTo) return NextResponse.json({ error: "태그 이름이 필요합니다." }, { status: 400 });

  const tags = readTags().map((t) => (t === from ? trimmedTo : t));
  writeTags(tags);
  return NextResponse.json({ tags });
}
