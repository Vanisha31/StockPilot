import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } }
  });

  return NextResponse.json(categories);
}

export async function POST(request: Request) {
  const body = (await request.json()) as { name?: string };

  if (!body.name || body.name.trim().length < 2) {
    return NextResponse.json({ error: "Category name is required" }, { status: 400 });
  }

  const category = await prisma.category.create({
    data: { name: body.name.trim() }
  });

  return NextResponse.json(category, { status: 201 });
}
