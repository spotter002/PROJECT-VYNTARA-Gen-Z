"use client";

import { useState } from "react";
import { Mail, MailOpen } from "lucide-react";
import { toast } from "sonner";

type Message = {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export function MessagesList({ initial }: { initial: Message[] }) {
  const [messages, setMessages] = useState(initial);

  async function toggle(message: Message) {
    const next = !message.isRead;
    setMessages((current) =>
      current.map((row) => (row.id === message.id ? { ...row, isRead: next } : row))
    );
    const response = await fetch(`/api/admin/messages/${message.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: next }),
    });
    if (!response.ok) {
      setMessages(initial);
      toast.error("Could not update message");
    }
  }

  return (
    <ul className="space-y-2">
      {messages.map((message) => (
        <li
          key={message.id}
          className={`rounded-chunk border p-4 ${
            message.isRead ? "border-content/10 bg-surface-soft" : "border-lime/40 bg-lime/5"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-display text-sm font-bold">{message.name}</p>
              <a href={`mailto:${message.email}`} className="text-xs text-content-muted hover:text-lime">
                {message.email}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9px] uppercase tracking-wider text-content-muted">
                {new Date(message.createdAt).toLocaleDateString("en-KE", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
              <button
                type="button"
                onClick={() => toggle(message)}
                aria-label={message.isRead ? "Mark unread" : "Mark read"}
                className="rounded-full border border-content/15 p-1.5 hover:border-lime hover:text-lime"
              >
                {message.isRead ? <Mail className="h-3 w-3" /> : <MailOpen className="h-3 w-3" />}
              </button>
            </div>
          </div>
          <p className="mt-2 whitespace-pre-line text-sm text-content-muted">{message.message}</p>
        </li>
      ))}
      {messages.length === 0 && (
        <li className="rounded-chunk border border-dashed border-content/15 p-8 text-center text-sm text-content-muted">
          No messages yet.
        </li>
      )}
    </ul>
  );
}
