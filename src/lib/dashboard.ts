import { PaymentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function getDashboardData() {
  const [listings, buyers, ordersCount, orders, monthlyOrders, nearbyDeals, recentOrders, bestDeals, catalog] =
    await Promise.all([
      prisma.product.count({ where: { isFlagged: false } }),
      prisma.customer.count(),
      prisma.sale.count(),
      prisma.sale.aggregate({ _sum: { total: true, paidAmount: true } }),
      prisma.sale.aggregate({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        },
        _sum: { total: true }
      }),
      prisma.product.findMany({
        where: { stock: { gt: 0 }, isFlagged: false, price: { lte: 700 } },
        include: { category: true, supplier: true },
        orderBy: [{ price: "asc" }, { views: "desc" }],
        take: 6
      }),
      prisma.sale.findMany({
        include: { customer: true, items: { include: { product: true } } },
        orderBy: { createdAt: "desc" },
        take: 6
      }),
      prisma.product.findMany({
        where: { stock: { gt: 0 }, isFlagged: false },
        include: { category: true },
        orderBy: [{ views: "desc" }, { price: "asc" }],
        take: 5
      }),
      prisma.product.findMany({
        select: { stock: true, price: true, cost: true, isFlagged: true }
      })
    ]);

  const totalRevenue = Number(orders._sum.total || 0);
  const paidRevenue = Number(orders._sum.paidAmount || 0);
  const inventoryValue = catalog.reduce((sum, product) => sum + product.stock * Number(product.cost), 0);
  const projectedStockRevenue = catalog.reduce((sum, product) => sum + product.stock * Number(product.price), 0);
  const flaggedListings = catalog.filter((product) => product.isFlagged).length;

  return {
    stats: {
      products: listings,
      customers: buyers,
      salesCount: ordersCount,
      totalRevenue,
      paidRevenue,
      pendingRevenue: totalRevenue - paidRevenue,
      monthlyRevenue: Number(monthlyOrders._sum.total || 0),
      inventoryValue,
      projectedStockRevenue,
      grossPotential: projectedStockRevenue - inventoryValue,
      flaggedListings
    },
    lowStockProducts: nearbyDeals,
    recentSales: recentOrders,
    bestSellers: bestDeals.map((item) => ({
      productId: item.id,
      name: item.name,
      quantity: item.views,
      revenue: Number(item.price || new Prisma.Decimal(0)),
      location: item.location,
      category: item.category.name
    }))
  };
}

export function getPaymentBadge(status: PaymentStatus) {
  const labels = {
    PAID: "Paid",
    PARTIAL: "Partial",
    UNPAID: "Payment pending"
  };

  return labels[status];
}
