import { PrismaClient, Role, StockMovementType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@studentmart.test" },
    update: {},
    create: {
      name: "Marketplace Admin",
      email: "admin@studentmart.test",
      passwordHash,
      role: Role.ADMIN
    }
  });

  const [books, gadgets, notes, room] = await Promise.all(
    ["Books", "Gadgets", "Notes", "Room essentials"].map((name) =>
      prisma.category.upsert({
        where: { name },
        update: {},
        create: { name }
      })
    )
  );

  const sellers = await Promise.all([
    prisma.supplier.upsert({
      where: { id: "seller-riya" },
      update: {},
      create: { id: "seller-riya", name: "Riya Sharma", email: "riya@campus.test", phone: "+91 98765 10001" }
    }),
    prisma.supplier.upsert({
      where: { id: "seller-aman" },
      update: {},
      create: { id: "seller-aman", name: "Aman Verma", email: "aman@campus.test", phone: "+91 98765 10002" }
    }),
    prisma.supplier.upsert({
      where: { id: "seller-neha" },
      update: {},
      create: { id: "seller-neha", name: "Neha Iyer", email: "neha@campus.test", phone: "+91 98765 10003" }
    })
  ]);

  const buyers = await Promise.all([
    prisma.customer.upsert({
      where: { id: "buyer-hostel-a" },
      update: {},
      create: { id: "buyer-hostel-a", name: "Hostel A Student", email: "hostela@campus.test", phone: "+91 90000 11111" }
    }),
    prisma.customer.upsert({
      where: { id: "buyer-library" },
      update: {},
      create: { id: "buyer-library", name: "Library Block Buyer", email: "library@campus.test", phone: "+91 90000 22222" }
    })
  ]);

  const listings = await Promise.all([
    prisma.product.upsert({
      where: { sku: "BOOK-DSA-01" },
      update: {},
      create: {
        sku: "BOOK-DSA-01",
        name: "Data Structures textbook",
        description: "Clean copy with highlighted interview notes inside.",
        condition: "Very good",
        imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80",
        location: "Library block",
        sellerName: "Riya Sharma",
        sellerRating: 4.8,
        isVerified: true,
        views: 146,
        price: 650,
        cost: 480,
        stock: 1,
        reorderLevel: 0,
        categoryId: books.id,
        supplierId: sellers[0].id
      }
    }),
    prisma.product.upsert({
      where: { sku: "GAD-CALC-82" },
      update: {},
      create: {
        sku: "GAD-CALC-82",
        name: "Scientific calculator",
        description: "Allowed in semester exams, battery recently changed.",
        condition: "Good",
        imageUrl: "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=900&q=80",
        location: "Engineering block",
        sellerName: "Aman Verma",
        sellerRating: 4.6,
        isVerified: true,
        views: 98,
        price: 520,
        cost: 360,
        stock: 1,
        reorderLevel: 0,
        categoryId: gadgets.id,
        supplierId: sellers[1].id
      }
    }),
    prisma.product.upsert({
      where: { sku: "NOTE-OS-SEM4" },
      update: {},
      create: {
        sku: "NOTE-OS-SEM4",
        name: "Operating Systems notes",
        description: "Chapter summaries, solved numericals, and previous year questions.",
        condition: "Digital + print",
        imageUrl: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=80",
        location: "Hostel C",
        sellerName: "Neha Iyer",
        sellerRating: 4.9,
        isVerified: true,
        views: 211,
        price: 180,
        cost: 60,
        stock: 6,
        reorderLevel: 1,
        categoryId: notes.id,
        supplierId: sellers[2].id
      }
    }),
    prisma.product.upsert({
      where: { sku: "ROOM-LAMP-07" },
      update: {},
      create: {
        sku: "ROOM-LAMP-07",
        name: "Study desk lamp",
        description: "Three brightness levels, compact for hostel desks.",
        condition: "Like new",
        imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
        location: "Hostel A",
        sellerName: "Riya Sharma",
        sellerRating: 4.8,
        isVerified: true,
        views: 72,
        price: 399,
        cost: 250,
        stock: 1,
        reorderLevel: 0,
        categoryId: room.id,
        supplierId: sellers[0].id
      }
    }),
    prisma.product.upsert({
      where: { sku: "GAD-HEADSET-15" },
      update: {},
      create: {
        sku: "GAD-HEADSET-15",
        name: "Noise-cancelling headset",
        description: "Great for online classes and coding sprints.",
        condition: "Good",
        imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
        location: "Cafeteria",
        sellerName: "Aman Verma",
        sellerRating: 4.6,
        isVerified: false,
        isFlagged: true,
        views: 43,
        price: 1450,
        cost: 950,
        stock: 1,
        reorderLevel: 0,
        categoryId: gadgets.id,
        supplierId: sellers[1].id
      }
    })
  ]);

  await prisma.stockMovement.createMany({
    data: listings.map((listing) => ({
      productId: listing.id,
      type: StockMovementType.PURCHASE,
      quantity: listing.stock,
      note: "Marketplace seed listing"
    })),
    skipDuplicates: true
  });

  const subtotal = 650 + 180;
  const total = subtotal;

  await prisma.sale.upsert({
    where: { invoiceNumber: "ORD-CAMPUS-1001" },
    update: {},
    create: {
      invoiceNumber: "ORD-CAMPUS-1001",
      customerId: buyers[0].id,
      userId: admin.id,
      subtotal,
      tax: 0,
      total,
      paidAmount: total,
      status: "PAID",
      items: {
        create: [
          { productId: listings[0].id, quantity: 1, unitPrice: 650, lineTotal: 650 },
          { productId: listings[2].id, quantity: 1, unitPrice: 180, lineTotal: 180 }
        ]
      },
      payments: {
        create: {
          amount: total,
          method: "Razorpay UPI",
          note: "Seed marketplace order"
        }
      }
    }
  });

  await prisma.sale.upsert({
    where: { invoiceNumber: "ORD-CAMPUS-1002" },
    update: {},
    create: {
      invoiceNumber: "ORD-CAMPUS-1002",
      customerId: buyers[1].id,
      userId: admin.id,
      subtotal: 520,
      tax: 0,
      total: 520,
      paidAmount: 0,
      status: "UNPAID",
      items: {
        create: [{ productId: listings[1].id, quantity: 1, unitPrice: 520, lineTotal: 520 }]
      }
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
