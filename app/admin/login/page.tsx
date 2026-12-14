import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminSession } from "@/lib/guards";

export const metadata: Metadata = {
  title: "Admin login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  return (
    <main className="grid min-h-screen place-items-center bg-ink px-5 py-10">
      <div className="w-full max-w-sm">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-chunk bg-paper/10" />}>
          <LoginForm />
        </Suspense>
        <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-wider text-paper/40">
          Vyntara · Nairobi
        </p>
      </div>
    </main>
  );
}
