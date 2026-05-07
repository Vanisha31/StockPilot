import { NextResponse } from "next/server";
import { PaymentStatus, StockMovementType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { saleSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  const sales = await prisma.sale.findMany({
    include: {
      customer: true,
      user: { select: { id: true, name: true, email: true } },
      items: { include: { product: true } },
      payments: true
    },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json(sales);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = saleSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const sale = await prisma.$transaction(async (tx) => {
      const productIds = parsed.data.items.map((item) => item.productId);
      const products = await tx.product.findMany({
        where: { id: { in: productIds } }
      });

      const productById = new Map(products.map((product) => [product.id, product]));

      for (const item of parsed.data.items) {
        const product = productById.get(item.productId);

        if (!product) {
          throw new Error("Product not found");
        }

        if (product.stock < item.quantity) {
          throw new Error(`${product.name} has only ${product.stock} items in stock`);
        }
      }

      const saleItems = parsed.data.items.map((item) => {
        const product = productById.get(item.productId)!;
        const unitPrice = Number(product.price);
        const lineTotal = unitPrice * item.quantity;

        return {
          productId: item.productId,
          quantity: item.quantity,
          unitPrice,
          lineTotal
        };
      });

      const subtotal = saleItems.reduce((sum, item) => sum + item.lineTotal, 0);
      const tax = Math.round(subtotal * parsed.data.taxRate);
      const total = subtotal + tax;
      const paidAmount = Math.min(parsed.data.paidAmount, total);
      const status =
        paidAmount >= total ? PaymentStatus.PAID : paidAmount > 0 ? PaymentStatus.PARTIAL : PaymentStatus.UNPAID;

      const createdSale = await tx.sale.create({
        data: {
          invoiceNumber: `ORD-${Date.now()}`,
          customerId: parsed.data.customerId,
          userId: parsed.data.userId || undefined,
          subtotal,
          tax,
          total,
          paidAmount,
          status,
          items: { create: saleItems },
          payments:
            paidAmount > 0
              ? {
                  create: {
                    amount: paidAmount,
                    method: parsed.data.paymentMethod,
                    note: "Initial invoice payment"
                  }
                }
              : undefined
        },
        include: {
          customer: true,
          items: { include: { product: true } },
          payments: true
        }
      });

      for (const item of saleItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } }
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: StockMovementType.SALE,
            quantity: -item.quantity,
            note: `Order ${createdSale.invoiceNumber}`
          }
        });
      }

      return createdSale;
    });

    return NextResponse.json(sale, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create sale";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
