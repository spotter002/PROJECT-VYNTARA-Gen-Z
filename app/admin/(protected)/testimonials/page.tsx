import { prisma } from "@/lib/db";
import { TestimonialsManager } from "@/components/admin/TestimonialsManager";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const items = await prisma.testimonial.findMany({ orderBy: { createdAt: "asc" } });
  return (
    <div>
      <header className="mb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-content-muted">Social proof</p>
        <h1 className="display mt-1 text-4xl sm:text-5xl">Testimonials.</h1>
      </header>
      <TestimonialsManager initial={items} />
    </div>
  );
}
