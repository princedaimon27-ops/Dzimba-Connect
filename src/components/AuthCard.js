import { isSupabaseConfigured } from "../lib/supabase";

function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
        <h1 className="text-2xl font-extrabold text-brand">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}

        {!isSupabaseConfigured && (
          <p className="mt-4 rounded-xl bg-gold/15 p-3 text-sm text-ink">
            Accounts need Supabase. Add your keys to <code>.env.local</code> and restart the dev server.
          </p>
        )}

        <div className="mt-6">{children}</div>

        {footer && <p className="mt-6 text-center text-sm text-muted">{footer}</p>}
      </div>
    </div>
  );
}

export default AuthCard;