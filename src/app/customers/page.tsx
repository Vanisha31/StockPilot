import { CustomersManager } from "@/components/customers-manager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const customers = await prisma.customer.findMany({
    include: { _count: { select: { sales: true } } },
    orderBy: { updatedAt: "desc" }
  });

  return (
    <>
      <header className="page-head">
        <div>
          <div className="eyebrow">Students</div>
          <h1>Buyer accounts</h1>
          <p>Store student contact details and connect buyers to marketplace orders.</p>
        </div>
      </header>
      <CustomersManager customers={customers} />
    </>
  );
}
