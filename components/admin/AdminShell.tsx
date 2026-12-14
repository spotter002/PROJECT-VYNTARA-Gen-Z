"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { signOut } from "next-auth/react";
import {
  BarChart3,
  FolderKanban,
  Image as ImageIcon,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Package,
  Settings,
  ShoppingCart,
  Star,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminSession } from "@/lib/guards";

const NAV = [
  { href: "/admin", label: "Dashboard", Icon: BarChart3 },
  { href: "/admin/products", label: "Products", Icon: Package },
  { href: "/admin/orders", label: "Orders", Icon: ShoppingCart },
  { href: "/admin/quotes", label: "Quotes", Icon: MessageSquareQuote },
  { href: "/admin/portfolio", label: "Portfolio", Icon: ImageIcon },
  { href: "/admin/messages", label: "Messages", Icon: Mail },
  { href: "/admin/testimonials", label: "Testimonials", Icon: Star },
  { href: "/admin/categories", label: "Categories", Icon: LayoutGrid },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];

export function AdminShell({
  session,
  children,
}: {
  session: AdminSession;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const active = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <div className="min-h-screen bg-surface text-content">
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-60 flex-col border-r border-content/10 bg-surface-soft lg:flex">
        <Link href="/admin" className="flex items-center gap-2 px-5 py-5">
          <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-lime font-display text-sm font-black text-ink">
            V
          </span>
          <div>
            <p className="font-display text-sm font-extrabold uppercase leading-none">Vyntara</p>
            <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-content-muted">
              Studio admin
            </p>
          </div>
        </Link>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2" aria-label="Admin">
          {NAV.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition",
                active(href)
                  ? "bg-lime text-ink"
                  : "text-content-muted hover:bg-content/5 hover:text-content"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-content/10 p-3">
          <p className="truncate px-2 text-xs font-medium">{session.name || session.email}</p>
          <p className="px-2 font-mono text-[9px] uppercase tracking-wider text-content-muted">
            {session.role}
          </p>
          <div className="mt-2 flex gap-1">
            <Link href="/" className="flex-1 rounded-lg border border-content/15 px-2 py-2 text-center font-mono text-[9px] uppercase tracking-wider hover:border-lime hover:text-lime">
              View shop
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              className="grid place-items-center rounded-lg border border-content/15 px-2.5 hover:border-hotpink hover:text-hotpink"
              aria-label="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-content/10 bg-surface/90 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-lime font-display text-xs font-black text-ink">V</span>
          <span className="font-display text-sm font-extrabold uppercase">Admin</span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-wider text-content-muted">
            {session.role}
          </span>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="rounded-full border border-content/15 p-2"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {open && (
        <nav className="fixed inset-x-0 top-[57px] z-40 grid grid-cols-2 gap-1 border-b border-content/10 bg-surface p-3 shadow-xl lg:hidden" aria-label="Admin mobile">
          {NAV.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs",
                active(href) ? "bg-lime text-ink" : "bg-surface-soft text-content-muted"
              )}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            className="col-span-2 mt-1 flex items-center justify-center gap-2 rounded-lg border border-hotpink/40 px-3 py-2.5 text-xs text-hotpink"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </nav>
      )}

      <main className="px-4 pb-16 pt-5 sm:px-6 lg:ml-60 lg:px-8 lg:pt-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-content/10 bg-surface/95 py-2 backdrop-blur lg:hidden" aria-label="Admin quick nav">
        {[NAV[0], NAV[1], NAV[2], NAV[3]].map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-1 px-3 py-1 font-mono text-[8px] uppercase tracking-wider",
              active(href) ? "text-lime" : "text-content-muted"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
        <Link href="/admin/products/new" className="flex flex-col items-center gap-1 px-3 py-1 font-mono text-[8px] uppercase tracking-wider text-content-muted">
          <FolderKanban className="h-4 w-4" /> New
        </Link>
      </nav>
    </div>
  );
}
