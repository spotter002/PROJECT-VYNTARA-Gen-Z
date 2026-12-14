import { prisma } from "@/lib/db";
import { MessagesList } from "@/components/admin/MessagesList";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  const unread = messages.filter((message) => !message.isRead).length;
  return (
    <div>
      <header className="mb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-content-muted">Inbox</p>
        <h1 className="display mt-1 text-4xl sm:text-5xl">Messages.</h1>
        <p className="mt-1 text-sm text-content-muted">{unread} unread</p>
      </header>
      <MessagesList
        initial={messages.map((message) => ({
          ...message,
          createdAt: message.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
