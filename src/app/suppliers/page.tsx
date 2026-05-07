import { SuppliersManager } from "@/components/suppliers-manager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function SuppliersPage() {
  const suppliers = await prisma.supplier.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" }
  });

  return (
    <>
      <header className="page-head">
        <div>
          <div className="eyebrow">Sellers</div>
          <h1>Student sellers</h1>
          <p>Manage seller contacts and connect them to campus marketplace listings.</p>
        </div>
      </header>
      <SuppliersManager suppliers={suppliers} />
    </>
  );
}
