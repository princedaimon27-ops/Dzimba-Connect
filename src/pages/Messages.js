import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, MessageSquare, Send } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { supabase } from "../lib/supabase";
import ListSkeleton from "../components/ListSkeleton";
import ErrorState from "../components/ErrorState";
import {
  getMyMessages,
  sendMessage,
  markConversationRead,
  conversationKey,
} from "../services/messageService";
import { formatMessageTime } from "../lib/format";

function Messages() {
  const { user } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const compose = location.state?.compose || null;
  const userId = user.id;

  const [messages, setMessages] = useState([]);
  const [partners, setPartners] = useState(
    compose ? { [compose.recipientId]: compose.name } : {}
  );
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [activeKey, setActiveKey] = useState(
    compose ? conversationKey(compose.recipientId, compose.propertyId) : null
  );
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await getMyMessages(userId);
      setMessages(data.messages);
      setPartners((p) => ({ ...p, ...data.partners }));
      setStatus("success");
    } catch (err) {
      console.error("Could not load messages:", err);
      setStatus((s) => (s === "success" ? s : "error"));
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  // Live updates: reload when a new message arrives for this user.
  useEffect(() => {
    const channel = supabase
      .channel(`messages:${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `recipient_id=eq.${userId}` },
        () => load()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, load]);

  const conversations = useMemo(() => {
    const map = new Map();

    messages.forEach((m) => {
      const partnerId = m.sender_id === userId ? m.recipient_id : m.sender_id;
      const key = conversationKey(partnerId, m.property_id);
      if (!map.has(key)) {
        map.set(key, {
          key,
          partnerId,
          propertyId: m.property_id,
          propertyTitle: null,
          messages: [],
          unread: 0,
        });
      }
      const c = map.get(key);
      c.messages.push(m);
      if (m.properties?.title) c.propertyTitle = m.properties.title;
      if (m.recipient_id === userId && !m.read_at) c.unread += 1;
    });

    // A conversation started from a property page, before any message is sent.
    if (compose) {
      const key = conversationKey(compose.recipientId, compose.propertyId);
      if (!map.has(key)) {
        map.set(key, {
          key,
          partnerId: compose.recipientId,
          propertyId: compose.propertyId,
          propertyTitle: compose.propertyTitle,
          messages: [],
          unread: 0,
        });
      }
    }

    const lastTime = (c) =>
      c.messages.length
        ? new Date(c.messages[c.messages.length - 1].created_at).getTime()
        : Number.MAX_SAFE_INTEGER;

    return [...map.values()].sort((a, b) => lastTime(b) - lastTime(a));
  }, [messages, userId, compose]);

  const active = conversations.find((c) => c.key === activeKey) || null;
  const nameOf = (c) => partners[c.partnerId] || "Dzimba Connect user";

  // Mark the open conversation as read.
  useEffect(() => {
    if (!active || active.unread === 0) return;
    const now = new Date().toISOString();
    setMessages((ms) =>
      ms.map((m) =>
        m.recipient_id === userId &&
        m.sender_id === active.partnerId &&
        (m.property_id ?? null) === (active.propertyId ?? null) &&
        !m.read_at
          ? { ...m, read_at: now }
          : m
      )
    );
    markConversationRead({ userId, partnerId: active.partnerId, propertyId: active.propertyId }).catch(
      (err) => console.error("Could not mark as read:", err)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.key, active?.unread]);

  // Keep the newest message in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [active?.key, active?.messages.length]);

  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || !active || sending) return;

    setSending(true);
    try {
      const row = await sendMessage({
        senderId: userId,
        recipientId: active.partnerId,
        propertyId: active.propertyId,
        body,
      });
      setMessages((m) => [
        ...m,
        {
          ...row,
          properties: active.propertyId ? { id: active.propertyId, title: active.propertyTitle } : null,
        },
      ]);
      setText("");
    } catch (err) {
      console.error("Could not send message:", err);
      toast.show("Message not sent. Please try again.", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Messages</h1>

      <div className="mt-6">
        {status === "loading" && <ListSkeleton />}
        {status === "error" && <ErrorState onRetry={() => { setStatus("loading"); load(); }} />}

        {status === "success" && conversations.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <MessageSquare className="mx-auto h-10 w-10 text-muted" />
            <h3 className="mt-3 text-lg font-bold text-brand">No messages yet.</h3>
            <p className="mt-1 text-muted">Contact an agent or owner from any property page to start a conversation.</p>
            <Link to="/properties" className="mt-5 inline-block rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-light">
              Browse properties
            </Link>
          </div>
        )}

        {status === "success" && conversations.length > 0 && (
          <div className="grid h-[70vh] min-h-[460px] overflow-hidden rounded-2xl border border-line bg-white shadow-card lg:grid-cols-[320px_1fr]">
            {/* Conversation list */}
            <ul className={`${activeKey ? "hidden lg:block" : "block"} overflow-y-auto border-line lg:border-r`}>
              {conversations.map((c) => {
                const last = c.messages[c.messages.length - 1];
                return (
                  <li key={c.key}>
                    <button
                      type="button"
                      onClick={() => setActiveKey(c.key)}
                      className={`w-full border-b border-line px-4 py-3 text-left transition hover:bg-cream ${
                        c.key === activeKey ? "bg-cream" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-bold text-ink">{nameOf(c)}</span>
                        {last && <span className="shrink-0 text-xs text-muted">{formatMessageTime(last.created_at)}</span>}
                      </div>
                      {c.propertyTitle && <p className="truncate text-xs font-semibold text-brand-light">{c.propertyTitle}</p>}
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="truncate text-sm text-muted">{last ? last.body : "New conversation"}</p>
                        {c.unread > 0 && (
                          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold px-1.5 text-xs font-extrabold text-brand">
                            {c.unread}
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Active conversation */}
            <div className={`${activeKey ? "flex" : "hidden lg:flex"} min-h-0 flex-col`}>
              {!active ? (
                <div className="flex flex-1 flex-col items-center justify-center text-center text-muted">
                  <MessageSquare className="h-10 w-10" />
                  <p className="mt-2 text-sm">Select a conversation to read it.</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setActiveKey(null)}
                      aria-label="Back to conversations"
                      className="rounded-lg p-1 text-muted hover:bg-cream lg:hidden"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-ink">{nameOf(active)}</p>
                      {active.propertyId && (
                        <Link to={`/properties/${active.propertyId}`} className="truncate text-xs font-semibold text-brand-light hover:underline">
                          {active.propertyTitle || "View property"}
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto bg-cream px-4 py-4">
                    {active.messages.length === 0 && (
                      <p className="py-8 text-center text-sm text-muted">
                        Start the conversation{active.propertyTitle ? ` about ${active.propertyTitle}` : ""}.
                      </p>
                    )}
                    {active.messages.map((m) => {
                      const mine = m.sender_id === userId;
                      return (
                        <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                          <div
                            className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                              mine ? "rounded-br-md bg-brand text-white" : "rounded-bl-md border border-line bg-white text-ink"
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">{m.body}</p>
                            <p className={`mt-1 text-right text-[11px] ${mine ? "text-white/70" : "text-muted"}`}>
                              {formatMessageTime(m.created_at)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={endRef} />
                  </div>

                  <form onSubmit={send} className="flex items-end gap-2 border-t border-line p-3">
                    <label className="flex-1">
                      <span className="sr-only">Type your message</span>
                      <textarea
                        rows={1}
                        maxLength={2000}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) send(e);
                        }}
                        placeholder="Type your message..."
                        className="max-h-32 w-full resize-none rounded-xl border border-line px-3 py-2.5 text-sm focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/30"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={sending || !text.trim()}
                      aria-label="Send message"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white transition hover:bg-brand-light disabled:opacity-50"
                    >
                      <Send className="h-5 w-5" />
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Messages;