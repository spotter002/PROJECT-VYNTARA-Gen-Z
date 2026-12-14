import { prisma } from "@/lib/db";
import { QuoteBoard } from "@/components/admin/QuoteBoard";

export const dynamic = "force-dynamic";

export default async function AdminQuotesPage() {
  const quotes = await prisma.quoteRequest.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <header className="mb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-content-muted">Custom jobs</p>
        <h1 className="display mt-1 text-4xl sm:text-5xl">Quote kanban.</h1>
        <p className="mt-1 text-sm text-content-muted">
          Drag cards between stages. Open one to reply, add notes or jump to WhatsApp.
        </p>
      </header>
      <QuoteBoard
        initialQuotes={quotes.map((quote) => ({
          ...quote,
          createdAt: quote.createdAt.toISOString(),
          deadline: quote.deadline?.toISOString() ?? null,
        }))}
      />
    </div>
  );
}
