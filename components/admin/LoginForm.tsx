"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { Loader2, Lock } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totp, setTotp] = useState("");
  const [showTotp, setShowTotp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await signIn("credentials", {
        email,
        password,
        totp: totp || undefined,
        redirect: false,
      });
      if (!result || result.error) {
        setError("Email or password is incorrect, or the account is locked.");
        return;
      }
      router.replace(params.get("from") || "/admin");
      router.refresh();
    } catch {
      setError("Could not sign in. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.form
      onSubmit={submit}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-sm rounded-chunk border-2 border-ink bg-lime p-6 text-ink shadow-hard sm:p-8"
    >
      <div className="flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-ink text-lime">
          <Lock className="h-4 w-4" />
        </span>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em]">Studio access</p>
      </div>
      <h1 className="mt-5 font-display text-3xl font-extrabold uppercase leading-none">
        Vyntara admin
      </h1>
      <p className="mt-2 text-xs text-ink/60">
        Staff only. Five failed attempts locks the account for 15 minutes.
      </p>

      <div className="mt-6 space-y-3">
        <div>
          <label htmlFor="admin-email" className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink/70">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-xl border-2 border-ink bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:ring-2 focus:ring-violet"
          />
        </div>
        <div>
          <label htmlFor="admin-password" className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink/70">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-xl border-2 border-ink bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:ring-2 focus:ring-violet"
          />
        </div>

        {showTotp ? (
          <div>
            <label htmlFor="admin-totp" className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink/70">
              2FA code
            </label>
            <input
              id="admin-totp"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={totp}
              onChange={(event) => setTotp(event.target.value)}
              className="w-full rounded-xl border-2 border-ink bg-paper px-3.5 py-2.5 text-sm tracking-[0.4em] text-ink outline-none focus:ring-2 focus:ring-violet"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowTotp(true)}
            className="font-mono text-[10px] uppercase tracking-wider text-ink/60 underline hover:text-ink"
          >
            Use a 2FA code
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-ink/30 bg-hotpink/30 p-2.5 text-xs">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-ink px-5 py-3 font-display text-xs font-bold uppercase tracking-wider text-paper transition hover:bg-violet disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </motion.form>
  );
}
