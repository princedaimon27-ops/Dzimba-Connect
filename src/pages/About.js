import { Link } from "react-router-dom";
import { BadgeCheck, Building2, Globe2, ShieldCheck, Users } from "lucide-react";

const highlights = [
  {
    icon: ShieldCheck,
    title: "Trust-first review",
    body: "Verified listings have been reviewed by the Dzimba Connect team or submitted with required verification information.",
  },
  {
    icon: Users,
    title: "Direct connections",
    body: "Home seekers, tenants and diaspora buyers connect directly with property owners, agents and developers.",
  },
  {
    icon: Globe2,
    title: "Built for Zimbabwe & diaspora",
    body: "Tailored to Zimbabwean cities, suburbs, stands, cottages and commercial spaces — accessible from anywhere.",
  },
  {
    icon: Building2,
    title: "Every property type",
    body: "From Borrowdale family homes and Avondale townhouses to residential stands in Ruwa and commercial offices.",
  },
];

function About() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl bg-brand px-6 py-12 text-white sm:px-10">
        <p className="text-xs font-extrabold uppercase tracking-wider text-gold">About Us</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Connecting People to Homes</h1>
        <p className="mt-4 max-w-2xl text-base text-white/85">
          Dzimba Connect is a Zimbabwean property marketplace designed to make finding, viewing and contacting
          property owners, real-estate agents and developers simple, trustworthy and convenient.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {highlights.map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream">
              <Icon className="h-5 w-5 text-brand" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-ink">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
          </div>
        ))}
      </div>

      <section className="mt-10 rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
        <div className="flex items-start gap-3">
          <BadgeCheck className="mt-0.5 h-6 w-6 shrink-0 text-success" />
          <div>
            <h2 className="text-xl font-extrabold text-brand">How verification works on Dzimba Connect</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              Verified listings and verified agents carry a verification badge after being reviewed by the Dzimba
              Connect team or submitted with required verification information. Platform verification represents our
              internal review process and does not replace independent legal due diligence or Deeds Office title
              searches before completing a property transaction.
            </p>
          </div>
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          to="/properties"
          className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-light"
        >
          Browse Properties
        </Link>
        <Link
          to="/post-property"
          className="rounded-xl bg-gold px-6 py-3 text-sm font-extrabold text-brand transition hover:brightness-95"
        >
          Post a Property
        </Link>
      </div>
    </div>
  );
}

export default About;
