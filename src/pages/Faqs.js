import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";

const faqs = [
  {
    q: "How do I schedule a property viewing?",
    a: "Open any property listing and select Schedule Viewing. Pick your preferred date and time slot, add an optional note and submit your request. The owner or agent will confirm your viewing.",
  },
  {
    q: "What does the Verified badge mean?",
    a: "Verified listings and Verified Agents have been reviewed by the Dzimba Connect team or submitted with required verification information. It reflects our platform review and is not a substitute for independent legal or Deeds Office verification.",
  },
  {
    q: "Why isn't the exact street address shown publicly?",
    a: "To protect the privacy and security of property owners and occupants, Dzimba Connect displays the city, suburb and general area map only. The exact address is shared directly by the owner or agent when arranging a viewing.",
  },
  {
    q: "Can diaspora Zimbabweans use Dzimba Connect from abroad?",
    a: "Yes. You can browse verified properties, save favourites, message agents directly on the platform, contact them via WhatsApp and request viewings for yourself or a trusted family representative.",
  },
  {
    q: "How do I post a property?",
    a: "Create a free account (as a Property Owner, Agent or Developer), click Post Property in the navigation bar and complete the 8-step listing form with up to 15 photos. New listings are reviewed by our admin team before going live.",
  },
];

function Faqs() {
  const [open, setOpen] = useState(0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-brand">Frequently Asked Questions</h1>
      <p className="mt-2 text-muted">Answers to common questions about buying, renting and listing on Dzimba Connect.</p>

      <div className="mt-8 space-y-3">
        {faqs.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-bold text-ink hover:bg-cream/60"
              >
                <span>{item.q}</span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-brand transition ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && (
                <div className="border-t border-line px-5 py-4 text-sm leading-relaxed text-muted">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-8 text-sm text-muted">
        Still have questions?{" "}
        <Link to="/contact" className="font-semibold text-brand-light hover:underline">
          Contact our team →
        </Link>
      </p>
    </div>
  );
}

export default Faqs;
