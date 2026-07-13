"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { PageShell, PrimaryButton } from "@/components/ui";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        setError("Wrong password. Try again.");
        return;
      }

      router.push("/secret-admin/dashboard");
    } catch {
      setError("Login failed. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell title="Admin Login" subtitle="Secret page for checking everyone's quiz history">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-md space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur"
      >
        <label htmlFor="password" className="block text-sm font-semibold text-slate-300">
          Admin password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none ring-amber-400 focus:ring-2"
          placeholder="Enter admin password"
        />
        {error && <p className="text-sm text-red-300">{error}</p>}
        <PrimaryButton type="submit" disabled={loading || !password.trim()}>
          {loading ? "Checking..." : "Enter dashboard"}
        </PrimaryButton>
      </form>
    </PageShell>
  );
}
