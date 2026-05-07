import { prisma } from "@/lib/prisma";
import { ProductsManager } from "@/components/products-manager";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [products, categories, suppliers] = await Promise.all([
    prisma.product.findMany({
      include: { category: true, supplier: true },
      orderBy: { updatedAt: "desc" }
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.supplier.findMany({ orderBy: { name: "asc" } })
  ]);

  return (
    <>
      <header className="page-head">
        <div>
          <div className="eyebrow">Marketplace</div>
          <h1>Browse campus deals</h1>
          <p>Find budget-friendly books, gadgets, notes, and essentials from nearby student sellers.</p>
        </div>
      </header>
      <ProductsManager
        products={products.map((product) => ({
          ...product,
          price: product.price.toString(),
          cost: product.cost.toString(),
          sellerRating: product.sellerRating.toString()
        }))}
        categories={categories}
        suppliers={suppliers}
      />
    </>
  );
}
