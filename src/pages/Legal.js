function LegalDocument({ title, updated, sections }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-brand">{title}</h1>
      <p className="mt-2 text-xs text-muted">Last updated: {updated}</p>

      <div className="mt-8 space-y-6 rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="text-lg font-bold text-ink">{s.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

export function Terms() {
  return (
    <LegalDocument
      title="Terms of Use"
      updated="December 2026"
      sections={[
        {
          heading: "1. Platform Role",
          body: "Dzimba Connect provides an online marketplace connecting property seekers, tenants, buyers, property owners, agents and developers in Zimbabwe. We do not act as a conveyancer, estate agent or party to property transactions.",
        },
        {
          heading: "2. Listing Accuracy & Verification",
          body: "Property owners and agents are responsible for ensuring their listings, pricing and photos are accurate. Listings carrying a Verified badge have been reviewed by the Dzimba Connect team or submitted with required verification information, which does not constitute legal title verification.",
        },
        {
          heading: "3. Acceptable Use",
          body: "Users must not post misleading listings, impersonate agents, harvest contact details or send unsolicited spam through the messaging system. Accounts violating these terms may be suspended.",
        },
      ]}
    />
  );
}

export function Privacy() {
  return (
    <LegalDocument
      title="Privacy Policy"
      updated="December 2026"
      sections={[
        {
          heading: "1. Information We Collect",
          body: "When you create an account, post a property, send messages or request a viewing, we collect your name, email address, phone number, role and the listing or enquiry details you provide.",
        },
        {
          heading: "2. Address Privacy",
          body: "Exact street addresses submitted by owners are kept private and are not publicly displayed on listing pages. Only city, suburb and general area coordinates are shown.",
        },
        {
          heading: "3. Data Security & Control",
          body: "Account authentication and database access are protected with Supabase Row Level Security policies. You can update your profile details or remove your listings at any time from your dashboard.",
        },
      ]}
    />
  );
}
