import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck, Sparkles, MapPin, MessageSquare, CheckCircle2,
  ArrowRight, Globe2, Plus, Quote, Mail,
} from "lucide-react";
import AgentCard from "./AgentCard";
import { getAgents } from "../services/agentService";
import { useToast } from "../context/ToastContext";

const steps = [
  {
    num: "01",
    title: "Search",
    body: "Find properties that match your needs.",
  },
  {
    num: "02",
    title: "Connect",
    body: "Contact owners and verified agents directly.",
  },
  {
    num: "03",
    title: "Find Your Place",
    body: "Schedule a viewing and take the next step toward your new home.",
  },
];

const reasons = [
  {
    icon: ShieldCheck,
    title: "Trusted",
    body: "Connect with verified property owners and agents.",
  },
  {
    icon: Sparkles,
    title: "Simple",
    body: "Search and filter properties without unnecessary complexity.",
  },
  {
    icon: MapPin,
    title: "Local",
    body: "Built specifically for the Zimbabwean property market.",
  },
  {
    icon: MessageSquare,
    title: "Connected",
    body: "Communicate directly with owners and agents.",
  },
];

const popularCities = [
  {
    city: "Harare",
    sampleCount: "2,000+ Properties",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=70",
  },
  {
    city: "Bulawayo",
    sampleCount: "500+ Properties",
    image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=70",
  },
  {
    city: "Mutare",
    sampleCount: "250+ Properties",
    image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=70",
  },
  {
    city: "Gweru",
    sampleCount: "180+ Properties",
    image: "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=800&q=70",
  },
];

const diasporaChecklist = [
  "Verified listings",
  "Agent communication",
  "Property photos",
  "Viewing requests",
  "Secure enquiries",
];

const sampleTestimonials = [
  {
    quote:
      "Finding a three-bedroom townhouse in Avondale was straightforward. We messaged the agent directly and booked a viewing for the next morning.",
    author: "Tatenda M.",
    role: "Tenant in Harare",
  },
  {
    quote:
      "I live in the UK and wanted to compare residential stands in Ruwa and Zimre Park. Having clear verification notes and direct WhatsApp contact saved me weeks.",
    author: "Chiedza K.",
    role: "Diaspora Buyer",
  },
  {
    quote:
      "Listing our family property took less than ten minutes, and all viewing requests came straight to our dashboard without spam.",
    author: "Farai N.",
    role: "Property Owner in Bulawayo",
  },
];

export function HowItWorks() {
  return (
    <section className="border-y border-line bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-wider text-gold">How It Works</p>
          <h2 className="mt-2 text-2xl font-extrabold text-brand sm:text-3xl">
            How Dzimba Connect works
          </h2>
          <p className="mt-2 text-muted">
            Go from searching suburbs to scheduling a viewing in three simple steps.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.num} className="rounded-2xl border border-line bg-cream p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-sm font-extrabold text-gold">
                {s.num}
              </span>
              <h3 className="mt-4 text-lg font-extrabold text-brand">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-extrabold uppercase tracking-wider text-gold">Built for Trust</p>
        <h2 className="mt-2 text-2xl font-extrabold text-brand sm:text-3xl">
          Why choose Dzimba Connect?
        </h2>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream">
              <Icon className="h-5 w-5 text-brand" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function PopularLocations() {
  return (
    <section className="border-y border-line bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-brand sm:text-3xl">Popular locations</h2>
            <p className="mt-1 text-muted">Explore homes and stands across Zimbabwe's major cities.</p>
          </div>
          <Link to="/properties" className="text-sm font-bold text-brand-light hover:underline">
            Explore all cities →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {popularCities.map((c) => (
            <Link
              key={c.city}
              to={`/properties?city=${encodeURIComponent(c.city)}`}
              className="group relative overflow-hidden rounded-2xl bg-brand shadow-card"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={c.image}
                  alt={c.city}
                  loading="lazy"
                  className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-brand/90 via-brand/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <h3 className="text-xl font-extrabold">{c.city}</h3>
                <p className="mt-0.5 text-sm font-semibold text-gold">{c.sampleCount}</p>
              </div>
            </Link>
          ))}
        </div>

        <p className="mt-4 text-xs text-muted">
          City property totals shown above are illustrative sample figures for demonstration.
        </p>
      </div>
    </section>
  );
}

export function FeaturedAgents() {
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    let active = true;
    getAgents()
      .then((data) => {
        if (active) setAgents(data.slice(0, 4));
      })
      .catch((err) => console.warn("Could not load featured agents:", err));
    return () => {
      active = false;
    };
  }, []);

  if (agents.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-brand sm:text-3xl">Featured agents</h2>
          <p className="mt-1 text-muted">Work with real-estate professionals across Zimbabwe.</p>
        </div>
        <Link to="/agents" className="text-sm font-bold text-brand-light hover:underline">
          View all agents →
        </Link>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {agents.map((a) => (
          <AgentCard key={a.id} agent={a} />
        ))}
      </div>
    </section>
  );
}

export function DiasporaSection() {
  return (
    <section className="bg-brand py-16 text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-gold">
            <Globe2 className="h-4 w-4" /> Diaspora Connect
          </span>
          <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
            Looking for property from abroad?
          </h2>
          <p className="mt-3 text-base text-white/80">
            Find properties in Zimbabwe from wherever you are. Whether you are investing from the UK,
            South Africa, the US or Australia, stay directly connected with verified agents and owners.
          </p>

          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {diasporaChecklist.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-gold" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/properties?verified=1"
              className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-extrabold text-brand transition hover:brightness-95"
            >
              Browse Verified Listings <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/agents"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Connect with Agents
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/15 bg-brand-light/40 p-3 shadow-xl">
          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=70"
            alt="Modern residential home in Zimbabwe"
            loading="lazy"
            className="aspect-[16/10] w-full rounded-xl object-cover"
          />
        </div>
      </div>
    </section>
  );
}

export function PostPropertyCTA() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-line bg-white p-8 shadow-card lg:flex-row lg:items-center lg:p-10">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-wider text-gold">For Owners, Agents & Developers</p>
          <h2 className="mt-2 text-2xl font-extrabold text-brand sm:text-3xl">
            Have a house, stand or rental to list?
          </h2>
          <p className="mt-2 text-muted">
            Publish your property on Dzimba Connect in minutes and receive enquiries and viewing requests directly.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/post-property"
            className="inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-3.5 text-sm font-extrabold text-brand transition hover:brightness-95"
          >
            <Plus className="h-4 w-4" /> Post Property
          </Link>
          <Link
            to="/register"
            className="rounded-xl border border-brand px-6 py-3.5 text-sm font-semibold text-brand transition hover:bg-brand hover:text-white"
          >
            Create Account
          </Link>
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  return (
    <section className="border-t border-line bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold text-brand sm:text-3xl">What people say</h2>
        <p className="mt-1 text-muted">
          Illustrative stories from home seekers, diaspora buyers and property owners.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {sampleTestimonials.map((t) => (
            <figure key={t.author} className="flex flex-col justify-between rounded-2xl border border-line bg-cream p-6">
              <div>
                <Quote className="h-6 w-6 text-gold" />
                <blockquote className="mt-3 text-sm leading-relaxed text-ink">
                  "{t.quote}"
                </blockquote>
              </div>
              <figcaption className="mt-5 border-t border-line pt-4">
                <p className="font-bold text-brand">{t.author}</p>
                <p className="text-xs text-muted">{t.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function NewsletterSection() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setSubscribed(true);
    setEmail("");
    toast.show("Subscribed to Dzimba Connect updates.");
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-2xl bg-brand-light px-6 py-10 text-white sm:px-10">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
            <Mail className="h-5 w-5 text-gold" />
          </span>
          <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">Stay updated on new listings</h2>
          <p className="mt-2 text-sm text-white/80">
            Get alerts when verified houses, stands and rentals are listed in your preferred Zimbabwean cities.
          </p>

          {subscribed ? (
            <p className="mt-6 rounded-xl bg-white/15 px-5 py-3 text-sm font-semibold text-gold">
              Thank you for subscribing! You'll receive property updates soon.
            </p>
          ) : (
            <form onSubmit={submit} noValidate className="mt-6 flex w-full max-w-md flex-col gap-2 sm:flex-row">
              <label className="flex-1">
                <span className="sr-only">Email address</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter your email address"
                  className="w-full rounded-xl border border-white/20 bg-white px-4 py-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </label>
              <button
                type="submit"
                className="rounded-xl bg-gold px-6 py-3 text-sm font-extrabold text-brand transition hover:brightness-95"
              >
                Subscribe
              </button>
            </form>
          )}
          {error && <p role="alert" className="mt-2 text-xs text-gold">{error}</p>}
        </div>
      </div>
    </section>
  );
}
