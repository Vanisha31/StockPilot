"use client";

import { FormEvent, useState } from "react";
import { Plus } from "lucide-react";

type Supplier = {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  _count: { products: number };
};

export function SuppliersManager({ suppliers }: { suppliers: Supplier[] }) {
  const [message, setMessage] = useState("");

  async function createSupplier(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Saving seller...");
    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/suppliers", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email") || null,
        phone: form.get("phone") || null
      })
    });

    if (!response.ok) {
      setMessage("Seller could not be saved.");
      return;
    }

    setMessage("Seller saved.");
    event.currentTarget.reset();
    window.location.reload();
  }

  return (
    <section className="grid two-column">
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Sellers</div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Listings</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((supplier) => (
              <tr key={supplier.id}>
                <td>{supplier.name}</td>
                <td>{supplier.email || "-"}</td>
                <td>{supplier.phone || "-"}</td>
                <td>{supplier._count.products}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Add seller</div>
        </div>
        <form className="form-grid" onSubmit={createSupplier}>
          <label className="full">
            Name
            <input name="name" required placeholder="Seller name" />
          </label>
          <label className="full">
            Email
            <input name="email" type="email" placeholder="orders@example.com" />
          </label>
          <label className="full">
            Phone
            <input name="phone" placeholder="+91 90000 00000" />
          </label>
          <button className="full" type="submit">
            <Plus size={17} />
            Save seller
          </button>
          {message && <p className="full">{message}</p>}
        </form>
      </div>
    </section>
  );
}
