import { SalesManager } from "@/components/sales-manager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function SalesPage() {
  const [sales, customers, products] = await Promise.all([
    prisma.sale.findMany({
      include: {
        customer: true,
        items: { include: { product: true } }
      },
      orderBy: { createdAt: "desc" }
    }),
    prisma.customer.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({ where: { stock: { gt: 0 } }, orderBy: { name: "asc" } })
  ]);

  return (
    <>
      <header className="page-head">
        <div>
          <div className="eyebrow">Orders</div>
          <h1>Cart and order tracking</h1>
          <p>Create student marketplace orders, record payments, and automatically reduce listing quantity.</p>
        </div>
      </header>
      <SalesManager
        sales={sales.map((sale) => ({
          ...sale,
          total: sale.total.toString(),
          paidAmount: sale.paidAmount.toString(),
          subtotal: sale.subtotal.toString(),
          tax: sale.tax.toString(),
          items: sale.items.map((item) => ({
            ...item,
            unitPrice: item.unitPrice.toString(),
            lineTotal: item.lineTotal.toString(),
            product: {
              ...item.product,
              price: item.product.price.toString(),
              cost: item.product.cost.toString(),
              sellerRating: item.product.sellerRating.toString()
            }
          }))
        }))}
        customers={customers}
        products={products.map((product) => ({
          id: product.id,
          name: product.name,
          stock: product.stock,
          price: product.price.toString()
        }))}
      />
    </>
  );
}
