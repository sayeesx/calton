"use client";

import { useState, useEffect, useCallback } from "react";
import { Send, Flag, RefreshCw, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

interface ConversationSummary {
  id: string;
  subject: string;
  contextType: string;
  buyerCompanyName: string;
  supplierCompanyName: string;
  lastMessagePreview: string;
  lastMessageAt: string;
}

interface ChatMessage {
  id: string;
  senderUserId: string;
  senderName: string;
  senderRole: string;
  body: string;
  isFlagged: boolean;
  createdAt: string;
}

export function MessagingPanel({ currentUserId }: { currentUserId: string }) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadConversations = useCallback(async () => {
    const res = await fetch("/api/conversations");
    if (res.ok) {
      const data = await res.json();
      setConversations(data.conversations || []);
      if (!selectedId && data.conversations?.length > 0) {
        setSelectedId(data.conversations[0].id);
      }
    }
  }, [selectedId]);

  const loadMessages = useCallback(async (convId: string) => {
    const res = await fetch(`/api/conversations/${convId}/messages`);
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages || []);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (!selectedId) return;
    loadMessages(selectedId);
    // Polling fallback (every 15s) to stay within free-tier constraints
    const timer = setInterval(() => loadMessages(selectedId), 15000);
    return () => clearInterval(timer);
  }, [selectedId, loadMessages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !draft.trim()) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/conversations/${selectedId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: draft }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Failed to send message");
        return;
      }
      setDraft("");
      await loadMessages(selectedId);
      await loadConversations();
    } finally {
      setSending(false);
    }
  }

  async function handleReport(messageId: string) {
    const reason = window.prompt("Reason for reporting this message (min 5 chars):");
    if (!reason || reason.trim().length < 5) return;
    await fetch(`/api/messages/${messageId}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    if (selectedId) await loadMessages(selectedId);
  }

  const filtered = conversations.filter(
    (c) =>
      c.subject.toLowerCase().includes(search.toLowerCase()) ||
      c.buyerCompanyName.toLowerCase().includes(search.toLowerCase()) ||
      c.supplierCompanyName.toLowerCase().includes(search.toLowerCase())
  );

  const activeConv = conversations.find((c) => c.id === selectedId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-[460px]">
      {/* Conversation List */}
      <div className="rounded-[6px] border border-white/[0.12] bg-[#1A162D] flex flex-col">
        <div className="p-3 border-b border-white/[0.1] flex items-center gap-2">
          <Input
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={loadConversations}
            title="Refresh inbox"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-white/[0.08]">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-neutral-500">
              <MessageSquare className="h-6 w-6 mx-auto text-neutral-600 mb-2" />
              No conversations yet.
            </div>
          ) : (
            filtered.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`w-full text-left p-3.5 transition-colors ${
                  selectedId === c.id
                    ? "bg-[#2B59C3]/18 border-l-2 border-[#2B59C3]"
                    : "hover:bg-white/[0.04]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-white truncate">{c.subject}</span>
                  <Badge variant="neutral" className="text-[10px]">
                    {c.contextType}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-neutral-400 truncate">
                  {c.buyerCompanyName} ↔ {c.supplierCompanyName}
                </p>
                {c.lastMessagePreview && (
                  <p className="mt-1 text-xs text-neutral-500 truncate">{c.lastMessagePreview}</p>
                )}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Active Thread */}
      <div className="lg:col-span-2 rounded-[6px] border border-white/[0.12] bg-[#1A162D] flex flex-col">
        {activeConv ? (
          <>
            <div className="p-4 border-b border-white/[0.1]">
              <h3 className="text-sm font-medium text-white">{activeConv.subject}</h3>
              <p className="text-xs text-neutral-400">
                {activeConv.buyerCompanyName} ↔ {activeConv.supplierCompanyName}
              </p>
            </div>

            <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[340px] bg-[#151129]">
              {messages.map((m) => {
                const isOwn = m.senderUserId === currentUserId;
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isOwn ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-[6px] px-3.5 py-2.5 text-sm ${
                        isOwn
                          ? "bg-[#2B59C3] text-white"
                          : "border border-white/[0.12] bg-[#1A162D] text-neutral-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 text-[11px] opacity-80 mb-1">
                        <span className="font-medium">{m.senderName}</span>
                        <span className="font-num">{formatDate(m.createdAt)}</span>
                      </div>
                      <p className="whitespace-pre-wrap leading-relaxed">{m.body}</p>
                    </div>
                    {!isOwn && (
                      <button
                        type="button"
                        onClick={() => handleReport(m.id)}
                        className="mt-1 inline-flex items-center gap-1 text-[11px] text-neutral-500 hover:text-red-400"
                      >
                        <Flag className="h-3 w-3" /> {m.isFlagged ? "Flagged" : "Report"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSend} className="p-3 border-t border-white/[0.08] flex gap-2">
              {error && <span className="text-xs text-red-400 self-center">{error}</span>}
              <Input
                placeholder="Write a secure trade message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={sending}
              />
              <Button type="submit" disabled={sending || !draft.trim()}>
                <Send className="h-3.5 w-3.5" />
                Send
              </Button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 text-sm text-neutral-500">
            Select a conversation to view trade messages.
          </div>
        )}
      </div>
    </div>
  );
}
