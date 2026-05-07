"use client";

import { FormEvent, useMemo, useState } from "react";
import { Plus, ShoppingCart } from "lucide-react";

type Customer = { id: string; name: string };
type Product = { id: string; name: string; price: string; stock: number };
type Sale = {
  id: string;
  invoiceNumber: string;
  status: "PAID" | "PARTIAL" | "UNPAID";
  total: string;
  paidAmount: string;
  customer: { name: string };
  items: { id: string; quantity: number; product: { name: string } }[];
};

type DraftItem = {
  productId: string;
  quantity: number;
};

export function SalesManager({
  sales,
  customers,
  products
}: {
  sales: Sale[];
  customers: Customer[];
  products: Product[];
}) {
  const [items, setItems] = useState<DraftItem[]>([{ productId: products[0]?.id || "", quantity: 1 }]);
  const [message, setMessage] = useState("");

  const productById = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);
  const total = items.reduce((sum, item) => {
    const product = productById.get(item.productId);
    return sum + Number(product?.price || 0) * item.quantity;
  }, 0);

  function updateItem(index: number, patch: Partial<DraftItem>) {
    setItems((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  }

  async function createSale(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Creating order...");
    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/sales", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        customerId: form.get("customerId"),
        taxRate: 0,
        paidAmount: form.get("paidAmount") || 0,
        paymentMethod: form.get("paymentMethod") || "Razorpay UPI",
        items: items.filter((item) => item.productId)
      })
    });

    if (!response.ok) {
      const error = await response.json();
      setMessage(error.error || "Order could not be created.");
      return;
    }

    setMessage("Order created.");
    window.location.reload();
  }

  return (
    <section className="grid two-column">
      <div className="panel">
        <div className="panel-head">
          <div>
            <div className="panel-title">Orders</div>
            <p>Track marketplace orders, quantities, and payment status.</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Buyer</th>
              <th>Items</th>
              <th>Status</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => (
              <tr key={sale.id}>
                <td>{sale.invoiceNumber}</td>
                <td>{sale.customer.name}</td>
                <td>{sale.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                <td>
                  <span className={`badge ${sale.status === "PAID" ? "good" : sale.status === "PARTIAL" ? "warn" : "danger"}`}>
                    {sale.status === "UNPAID" ? "PENDING" : sale.status}
                  </span>
                </td>
                <td>Rs. {Number(sale.total).toLocaleString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <div className="panel-title">Checkout cart</div>
            <p>Create an order and record Razorpay, UPI, card, or pickup payment.</p>
          </div>
        </div>
        <form className="form-grid" onSubmit={createSale}>
          <label className="full">
            Buyer
            <select name="customerId" required>
              {customers.map((customer) => (
                <option value={customer.id} key={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </label>

          {items.map((item, index) => (
            <div className="full form-grid nested-form-grid" key={index}>
              <label>
                Listing
                <select value={item.productId} onChange={(event) => updateItem(index, { productId: event.target.value })}>
                  {products.map((product) => (
                    <option value={product.id} key={product.id}>
                      {product.name} ({product.stock} left)
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Quantity
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(event) => updateItem(index, { quantity: Number(event.target.value) })}
                />
              </label>
            </div>
          ))}

          <button
            className="full secondary"
            type="button"
            onClick={() => setItems((current) => [...current, { productId: products[0]?.id || "", quantity: 1 }])}
          >
            <Plus size={17} />
            Add cart item
          </button>

          <label>
            Paid amount
            <input name="paidAmount" type="number" min="0" step="0.01" defaultValue={total} />
          </label>
          <label>
            Payment method
            <select name="paymentMethod">
              <option>Razorpay UPI</option>
              <option>Cash on pickup</option>
              <option>UPI</option>
              <option>Card</option>
              <option>Bank transfer</option>
            </select>
          </label>

          <div className="full card cart-total">
            <div className="stat-label">Cart total</div>
            <div className="stat-value">Rs. {total.toLocaleString("en-IN")}</div>
            <p>Student-to-student orders use zero platform tax in this demo.</p>
          </div>

          <button className="full" type="submit" disabled={!products.length || !customers.length}>
            <ShoppingCart size={17} />
            Place order
          </button>
          {message && <p className="full">{message}</p>}
        </form>
      </div>
    </section>
  );
}
