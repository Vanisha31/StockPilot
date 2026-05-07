import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const sales = await prisma.sale.findMany({
    include: { customer: true },
    orderBy: { createdAt: "desc" }
  });

  const rows = [
    ["Invoice", "Customer", "Status", "Subtotal", "Tax", "Total", "Paid", "Created At"],
    ...sales.map((sale) => [
      sale.invoiceNumber,
      sale.customer.name,
      sale.status,
      sale.subtotal.toString(),
      sale.tax.toString(),
      sale.total.toString(),
      sale.paidAmount.toString(),
      sale.createdAt.toISOString()
    ])
  ];

  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=sales-export.csv"
    }
  });
}
