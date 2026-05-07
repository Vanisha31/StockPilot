"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Signing in...");
    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password")
      })
    });

    if (!response.ok) {
      setMessage("Invalid email or password.");
      return;
    }

    const data = await response.json();
    localStorage.setItem("campuscart-token", data.token);
    setMessage(`Signed in as ${data.user.name} (${data.user.role}).`);
    router.push("/");
  }

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <div className="panel-title">Secure admin login</div>
          <p>Seeded admin account is ready for your demo.</p>
        </div>
      </div>
      <form className="form-grid" onSubmit={login}>
        <label className="full">
          Email
          <input name="email" type="email" required defaultValue="admin@studentmart.test" />
        </label>
        <label className="full">
          Password
          <input name="password" type="password" required defaultValue="admin123" />
        </label>
        <button className="full" type="submit">
          Sign in
        </button>
        {message && <p className="full">{message}</p>}
      </form>
    </div>
  );
}
