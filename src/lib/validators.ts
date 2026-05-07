import { z } from "zod";

export const productSchema = z.object({
  sku: z.string().min(2),
  name: z.string().min(2),
  description: z.string().optional(),
  condition: z.string().min(2).default("Good"),
  imageUrl: z.string().url().optional().nullable().or(z.literal("")),
  location: z.string().min(2).default("Campus"),
  sellerName: z.string().min(2).default("Student seller"),
  sellerRating: z.coerce.number().min(0).max(5).default(4.5),
  isVerified: z.coerce.boolean().default(true),
  isFlagged: z.coerce.boolean().default(false),
  views: z.coerce.number().int().nonnegative().default(0),
  price: z.coerce.number().positive(),
  cost: z.coerce.number().nonnegative(),
  stock: z.coerce.number().int().nonnegative(),
  reorderLevel: z.coerce.number().int().nonnegative(),
  categoryId: z.string().min(1),
  supplierId: z.string().optional().nullable()
});

export const partySchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable()
});

export const saleSchema = z.object({
  customerId: z.string().min(1),
  userId: z.string().optional().nullable(),
  taxRate: z.coerce.number().min(0).max(1).default(0.18),
  paidAmount: z.coerce.number().nonnegative().default(0),
  paymentMethod: z.string().optional().default("Cash"),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().positive()
      })
    )
    .min(1)
});

export const paymentSchema = z.object({
  saleId: z.string().min(1),
  amount: z.coerce.number().positive(),
  method: z.string().min(2),
  note: z.string().optional().nullable()
});
