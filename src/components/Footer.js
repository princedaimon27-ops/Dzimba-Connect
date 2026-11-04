import { Link } from "react-router-dom";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Properties", to: "/properties" },
      { label: "Buy", to: "/buy" },
      { label: "Rent", to: "/rent" },
      { label: "Stands", to: "/stands" },
      { label: "Agents", to: "/agents" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", to: "/about" },
      { label: "Contact", to: "/contact" },
      { label: "FAQs", to: "/faqs" },
      { label: "Terms", to: "/terms" },
      { label: "Privacy", to: "/privacy" },
    ],
  },
  {
    title: "For Agents",
    links: [
      { label: "Become an Agent", to: "/register" },
      { label: "Post Property", to: "/post-property" },
      { label: "Agent Dashboard", to: "/dashboard" },
    ],
  },
];

const social = ["Facebook", "Instagram", "LinkedIn", "WhatsApp"];

function Footer() {
  return (
    <footer className="bg-brand text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <h3 className="text-xl font-extrabold">Dzimba Connect</h3>
            <p className="mt-2 max-w-xs text-sm text-white/70">
              Connecting People to Homes.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-bold uppercase tracking-wide text-gold">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="text-sm text-white/75 transition hover:text-white"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center">
          <p className="text-sm text-white/60">© 2026 Dzimba Connect</p>
          <ul className="flex flex-wrap gap-4">
            {social.map((s) => (
              <li key={s}>
                <a
                  href="#top"
                  className="text-sm text-white/75 transition hover:text-gold"
                >
                  {s}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

export default Footer;