"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, User } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const inputClass =
  "w-full rounded-xl border border-black/10 bg-black/[0.02] py-2.5 pr-3 pl-9 text-sm text-black transition-shadow placeholder:text-black/35 focus:border-green-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-600/15";

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedInUser = await login(username, password);
      router.replace(loggedInUser.role === "admin" ? "/" : "/kartu");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Gagal login. Coba lagi.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
      <div>
        <label htmlFor="username" className="mb-1.5 block text-xs font-semibold text-black/60">
          Username
        </label>
        <div className="relative">
          <User size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-black/35" />
          <input
            id="username"
            type="text"
            required
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-black/60">
          Password
        </label>
        <div className="relative">
          <Lock size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-black/35" />
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className={inputClass}
          />
        </div>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-green-700 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-green-800 disabled:opacity-60"
      >
        {submitting && <Loader2 size={16} className="animate-spin" />}
        {submitting ? "Masuk..." : "Masuk"}
      </button>
    </form>
  );
}
