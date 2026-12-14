import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-ink px-6 text-paper">
      <div className="text-center">
        <p className="label-mono text-lime">Error 404</p>
        <h1 className="display glitch mx-auto mt-3 text-[clamp(2.6rem,11vw,7rem)]" data-text="OOPS, MISPRINT">
          OOPS, MISPRINT
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-sm text-paper/60">
          This page slid off the press. The good stuff is still where you left it.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">Back home</Link>
          <Link href="/shop" className="btn-outline border-paper/30 text-paper">Shop</Link>
        </div>
      </div>
    </main>
  );
}
