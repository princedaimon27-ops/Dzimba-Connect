import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, MessageSquare, ShieldCheck } from "lucide-react";
import ListSkeleton from "../../components/ListSkeleton";
import ErrorState from "../../components/ErrorState";
import StatusBadge from "../../components/StatusBadge";
import { getAdminViewings, getAdminMessages } from "../../services/adminService";
import { formatDate, formatMessageTime } from "../../lib/format";

const tone = { pending: "warn", confirmed: "success", cancelled: "danger" };

export function AdminViewings() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getAdminViewings()
      .then((data) => {
        if (!active) return;
        setItems(data);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Could not load viewing requests:", err);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Viewing Requests</h1>
      <p className="mt-1 text-muted">All scheduled viewing requests across the platform.</p>

      <div className="mt-6">
        {status === "loading" && <ListSkeleton />}
        {status === "error" && <ErrorState onRetry={() => { setStatus("loading"); setAttempt((a) => a + 1); }} />}
        {status === "success" && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center text-muted">
            No viewing requests yet.
          </div>
        )}
        {status === "success" && items.length > 0 && (
          <ul className="space-y-3">
            {items.map((v) => (
              <li key={v.id} className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    {v.properties ? (
                      <Link to={`/properties/${v.properties.id}`} className="font-bold text-brand hover:underline">
                        {v.properties.title}
                      </Link>
                    ) : (
                      <span className="font-bold text-muted">Deleted listing</span>
                    )}
                    <p className="mt-1 flex items-center gap-2 text-sm text-ink">
                      <CalendarDays className="h-4 w-4 text-brand-light" />
                      {formatDate(v.requested_date)} at {v.requested_time}
                    </p>
                  </div>
                  <StatusBadge tone={tone[v.status]}>{v.status}</StatusBadge>
                </div>
                {v.message && <p className="mt-2 text-sm text-muted">"{v.message}"</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function AdminMessages() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getAdminMessages()
      .then((data) => {
        if (!active) return;
        setItems(data);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Could not load messages:", err);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Messages</h1>
      <p className="mt-1 text-muted">Recent enquiries sent between property seekers and agents or owners.</p>

      <div className="mt-6">
        {status === "loading" && <ListSkeleton />}
        {status === "error" && <ErrorState onRetry={() => { setStatus("loading"); setAttempt((a) => a + 1); }} />}
        {status === "success" && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <MessageSquare className="mx-auto h-10 w-10 text-muted" />
            <p className="mt-2 text-muted">No messages yet.</p>
          </div>
        )}
        {status === "success" && items.length > 0 && (
          <ul className="space-y-3">
            {items.map((m) => (
              <li key={m.id} className="rounded-2xl border border-line bg-white p-4 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span>
                    {m.properties ? (
                      <Link to={`/properties/${m.properties.id}`} className="font-semibold text-brand-light hover:underline">
                        {m.properties.title}
                      </Link>
                    ) : (
                      "Direct message"
                    )}
                  </span>
                  <span>{formatMessageTime(m.created_at)}</span>
                </div>
                <p className="mt-2 text-sm text-ink">{m.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function AdminSettings() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Admin Settings</h1>
      <p className="mt-1 text-muted">Moderation guidelines and verification standards for Dzimba Connect.</p>

      <div className="mt-6 space-y-4">
        <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-success" />
            <div>
              <h2 className="font-bold text-ink">Verification policy</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Only mark a listing or agent as verified after reviewing ownership, agent credentials or required
                supporting details. Verified badges communicate platform review and never claim legal title certification.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
          <h2 className="font-bold text-ink">Address privacy rule</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Public listing queries deliberately omit street addresses (`address` column) and render only general
            city/suburb area maps.
          </p>
        </div>
      </div>
    </div>
  );
}
