import { NextResponse } from "next/server";
import { PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { paymentSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = paymentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const payment = await prisma.$transaction(async (tx) => {
    const sale = await tx.sale.findUnique({
      where: { id: parsed.data.saleId },
      include: { payments: true }
    });

    if (!sale) {
      throw new Error("Sale not found");
    }

    const paidAmount = Number(sale.paidAmount) + parsed.data.amount;
    const total = Number(sale.total);
    const status =
      paidAmount >= total ? PaymentStatus.PAID : paidAmount > 0 ? PaymentStatus.PARTIAL : PaymentStatus.UNPAID;

    const createdPayment = await tx.payment.create({
      data: parsed.data
    });

    await tx.sale.update({
      where: { id: sale.id },
      data: {
        paidAmount: Math.min(paidAmount, total),
        status
      }
    });

    return createdPayment;
  });

  return NextResponse.json(payment, { status: 201 });
}
