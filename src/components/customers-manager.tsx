"use client";

import { FormEvent, useState } from "react";
import { Plus } from "lucide-react";

type Customer = {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  _count: { sales: number };
};

export function CustomersManager({ customers }: { customers: Customer[] }) {
  const [message, setMessage] = useState("");

  async function createCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Saving student...");
    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/customers", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email") || null,
        phone: form.get("phone") || null
      })
    });

    if (!response.ok) {
      setMessage("Student could not be saved.");
      return;
    }

    setMessage("Student saved.");
    event.currentTarget.reset();
    window.location.reload();
  }

  return (
    <section className="grid two-column">
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Students</div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Orders</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.name}</td>
                <td>{customer.email || "-"}</td>
                <td>{customer.phone || "-"}</td>
                <td>{customer._count.sales}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Add student</div>
        </div>
        <form className="form-grid" onSubmit={createCustomer}>
          <label className="full">
            Name
            <input name="name" required placeholder="Student name" />
          </label>
          <label className="full">
            Email
            <input name="email" type="email" placeholder="name@example.com" />
          </label>
          <label className="full">
            Phone
            <input name="phone" placeholder="+91 90000 00000" />
          </label>
          <button className="full" type="submit">
            <Plus size={17} />
            Save student
          </button>
          {message && <p className="full">{message}</p>}
        </form>
      </div>
    </section>
  );
}
