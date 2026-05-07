import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { partySchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  const suppliers = await prisma.supplier.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" }
  });

  return NextResponse.json(suppliers);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = partySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const supplier = await prisma.supplier.create({ data: parsed.data });

  return NextResponse.json(supplier, { status: 201 });
}
