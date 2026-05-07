import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const orderFile = path.join(process.cwd(), "data/post-order.json");

function checkAuth(request: NextRequest) {
  const session = request.cookies.get("admin_session")?.value;
  return session === process.env.ADMIN_SECRET;
}

export function readOrder(): string[] {
  if (!fs.existsSync(orderFile)) return [];
  try { return JSON.parse(fs.readFileSync(orderFile, "utf8")).order ?? []; }
  catch { return []; }
}

export async function GET() {
  return NextResponse.json({ order: readOrder() });
}

export async function PUT(request: NextRequest) {
  if (!checkAuth(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { order } = await request.json();
  if (!Array.isArray(order)) return NextResponse.json({ error: "Invalid" }, { status: 400 });
  fs.writeFileSync(orderFile, JSON.stringify({ order }, null, 2), "utf8");
  return NextResponse.json({ ok: true });
}
