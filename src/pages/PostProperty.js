import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import PhotoUploader from "../components/PhotoUploader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { createListing } from "../services/listingService";
import { needsRooms } from "../lib/propertyTypes";
import { cities, harareSuburbs, propertyTypeGroups, amenityOptions } from "../data/properties";

const STEP_TITLES = [
  "What are you listing?",
  "Listing type",
  "Property information",
  "Location",
  "Features",
  "Upload photos",
  "Contact information",
  "Review your listing",
];

const LISTING_OPTIONS = [
  { value: "sale", label: "For Sale", hint: "Sell a property" },
  { value: "rent", label: "For Rent", hint: "Monthly rental" },
  { value: "shortstay", label: "Short Stay", hint: "Nightly or weekly stays" },
];

const listingLabel = Object.fromEntries(LISTING_OPTIONS.map((o) => [o.value, o.label]));

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const digits = (value) => value.replace(/\D/g, "");

function validate(step, form, photos) {
  const e = {};

  if (step === 0 && !form.propertyType) e.propertyType = "Please choose a property type.";
  if (step === 1 && !form.listingType) e.listingType = "Please choose a listing type.";

  if (step === 2) {
    if (form.title.trim().length < 5) e.title = "Please enter a title (at least 5 characters).";
    if (form.description.trim().length < 20) e.description = "Please describe the property (at least 20 characters).";
    if (!(Number(form.price) > 0)) e.price = "Please enter a price above 0.";
    if (needsRooms(form.propertyType)) {
      const beds = Number(form.bedrooms);
      const baths = Number(form.bathrooms);
      const garages = Number(form.garages || 0);
      if (!Number.isInteger(beds) || beds < 1) e.bedrooms = "Enter 1 or more.";
      if (!Number.isInteger(baths) || baths < 1) e.bathrooms = "Enter 1 or more.";
      if (!Number.isInteger(garages) || garages < 0) e.garages = "Enter 0 or more.";
    }
    if (form.sizeSqm && !(Number(form.sizeSqm) > 0)) e.sizeSqm = "Enter a valid size.";
  }

  if (step === 3) {
    if (!form.city) e.city = "Please choose a city.";
    if (form.city === "Harare" && !form.suburb) e.suburb = "Please choose a suburb.";
  }

  if (step === 5 && photos.length === 0) e.photos = "Please add at least one photo.";

  if (step === 6) {
    if (digits(form.phone).length < 9) e.phone = "Please enter a valid phone number.";
    if (form.whatsapp && digits(form.whatsapp).length < 9) e.whatsapp = "Please enter a valid WhatsApp number.";
    if (!emailPattern.test(form.email)) e.email = "Please enter a valid email address.";
  }

  return e;
}

const inputClass = (error) =>
  `w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 ${
    error ? "border-danger focus:ring-danger/20" : "border-line focus:border-brand-light focus:ring-brand-light/30"
  }`;

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ink">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}

function Tile({ selected, onClick, title, hint }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`rounded-xl border-2 px-4 py-3 text-left transition ${
        selected ? "border-brand bg-brand/5" : "border-line bg-white hover:border-brand-light"
      }`}
    >
      <span className="block font-bold text-ink">{title}</span>
      {hint && <span className="mt-0.5 block text-xs text-muted">{hint}</span>}
    </button>
  );
}

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line py-2 last:border-0">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold text-ink">{children}</dd>
    </div>
  );
}

function PostProperty() {
  const { user, profile } = useAuth();
  const toast = useToast();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    propertyType: "",
    listingType: "",
    title: "",
    description: "",
    price: "",
    bedrooms: "",
    bathrooms: "",
    garages: "",
    sizeSqm: "",
    city: "Harare",
    suburb: "",
    area: "",
    address: "",
    showMap: true,
    latitude: "",
    longitude: "",
    features: [],
    phone: "",
    whatsapp: "",
    email: "",
  });
  const [photos, setPhotos] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState(false);

  const headingRef = useRef(null);
  const photosRef = useRef(photos);
  photosRef.current = photos;

  // Free the photo previews when leaving the page.
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  // Pre-fill contact details from the profile.
  useEffect(() => {
    if (!profile) return;
    setForm((f) => ({
      ...f,
      phone: f.phone || profile.phone || "",
      email: f.email || profile.email || user.email || "",
    }));
  }, [profile, user.email]);

  // Move to the top of the form on every step change.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (headingRef.current) headingRef.current.focus();
  }, [step, done]);

  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(patch).forEach((key) => delete next[key]);
      return next;
    });
  };

  const changePhotos = (next) => {
    setPhotos(next);
    setErrors((prev) => ({ ...prev, photos: undefined }));
  };

  const toggleFeature = (feature) =>
    set({
      features: form.features.includes(feature)
        ? form.features.filter((f) => f !== feature)
        : [...form.features, feature],
    });

  const next = () => {
    const errs = validate(step, form, photos);
    setErrors(errs);
    if (Object.keys(errs).length === 0) setStep((s) => s + 1);
  };

  const back = () => {
    setErrors({});
    setSubmitError("");
    setStep((s) => s - 1);
  };

  const publish = async () => {
    // Check every step again before sending anything.
    for (let s = 0; s <= 6; s++) {
      const errs = validate(s, form, photos);
      if (Object.keys(errs).length) {
        setErrors(errs);
        setStep(s);
        return;
      }
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      await createListing({
        userId: user.id,
        form,
        photos,
        onProgress: (done, total) => setProgress(`Uploading photos ${done} of ${total}...`),
      });
      toast.show("Listing submitted for review.");
      setDone(true);
    } catch (err) {
      console.error("Publishing failed:", err);
      setSubmitError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
      setProgress("");
    }
  };

  const rooms = needsRooms(form.propertyType);
  const priceLabel =
    form.listingType === "rent"
      ? "Monthly rent (USD)"
      : form.listingType === "shortstay"
      ? "Price per night (USD)"
      : "Price (USD)";

  if (done) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-extrabold text-brand outline-none sm:text-3xl"
        >
          Listing submitted
        </h1>
        <CheckCircle2 className="mx-auto mt-4 h-14 w-14 text-success" />
        <p className="mt-4 text-muted">
          Your property is now <strong className="text-ink">pending review</strong>. It will appear on Dzimba Connect
          once it has been approved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/dashboard/listings" className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-light">
            View my listings
          </Link>
          <button
            type="button"
            onClick={() => window.location.assign("/post-property")}
            className="rounded-xl border border-brand px-6 py-3 text-sm font-semibold text-brand hover:bg-brand hover:text-white"
          >
            Post another property
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Post Property</h1>

      <div className="mt-4" role="progressbar" aria-valuemin={1} aria-valuemax={STEP_TITLES.length} aria-valuenow={step + 1}>
        <div className="h-2 overflow-hidden rounded-full bg-line">
          <div
            className="h-2 rounded-full bg-gold transition-all"
            style={{ width: `${((step + 1) / STEP_TITLES.length) * 100}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-muted">
          Step {step + 1} of {STEP_TITLES.length}
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
        <h2 ref={headingRef} tabIndex={-1} className="text-xl font-extrabold text-brand outline-none">
          {STEP_TITLES[step]}
        </h2>

        <div className="mt-6">
          {/* Step 1: property type */}
          {step === 0 && (
            <div className="space-y-6">
              {propertyTypeGroups.map((group) => (
                <div key={group.label}>
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">{group.label}</h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {group.types.map((type) => (
                      <Tile
                        key={type}
                        title={type}
                        selected={form.propertyType === type}
                        onClick={() => set({ propertyType: type })}
                      />
                    ))}
                  </div>
                </div>
              ))}
              {errors.propertyType && <p role="alert" className="text-sm text-danger">{errors.propertyType}</p>}
            </div>
          )}

          {/* Step 2: listing type */}
          {step === 1 && (
            <div>
              <div className="grid gap-3 sm:grid-cols-3">
                {LISTING_OPTIONS.map((o) => (
                  <Tile
                    key={o.value}
                    title={o.label}
                    hint={o.hint}
                    selected={form.listingType === o.value}
                    onClick={() => set({ listingType: o.value })}
                  />
                ))}
              </div>
              {errors.listingType && <p role="alert" className="mt-3 text-sm text-danger">{errors.listingType}</p>}
            </div>
          )}

          {/* Step 3: details */}
          {step === 2 && (
            <div className="space-y-4">
              <Field id="title" label="Title" error={errors.title}>
                <input
                  id="title"
                  maxLength={100}
                  placeholder="e.g. Modern 4 Bedroom Family Home"
                  className={inputClass(errors.title)}
                  value={form.title}
                  onChange={(e) => set({ title: e.target.value })}
                />
              </Field>

              <Field id="description" label="Description" error={errors.description}>
                <textarea
                  id="description"
                  rows={5}
                  maxLength={2000}
                  className={inputClass(errors.description)}
                  value={form.description}
                  onChange={(e) => set({ description: e.target.value })}
                />
              </Field>

              <Field id="price" label={priceLabel} error={errors.price}>
                <input
                  id="price"
                  type="number"
                  min="0"
                  inputMode="decimal"
                  className={inputClass(errors.price)}
                  value={form.price}
                  onChange={(e) => set({ price: e.target.value })}
                />
              </Field>

              {rooms && (
                <div className="grid grid-cols-3 gap-3">
                  <Field id="bedrooms" label="Bedrooms" error={errors.bedrooms}>
                    <input id="bedrooms" type="number" min="0" step="1" inputMode="numeric" className={inputClass(errors.bedrooms)} value={form.bedrooms} onChange={(e) => set({ bedrooms: e.target.value })} />
                  </Field>
                  <Field id="bathrooms" label="Bathrooms" error={errors.bathrooms}>
                    <input id="bathrooms" type="number" min="0" step="1" inputMode="numeric" className={inputClass(errors.bathrooms)} value={form.bathrooms} onChange={(e) => set({ bathrooms: e.target.value })} />
                  </Field>
                  <Field id="garages" label="Garages" error={errors.garages}>
                    <input id="garages" type="number" min="0" step="1" inputMode="numeric" className={inputClass(errors.garages)} value={form.garages} onChange={(e) => set({ garages: e.target.value })} />
                  </Field>
                </div>
              )}

              <Field id="size" label="Property size (m²), optional" error={errors.sizeSqm}>
                <input
                  id="size"
                  type="number"
                  min="0"
                  inputMode="decimal"
                  className={inputClass(errors.sizeSqm)}
                  value={form.sizeSqm}
                  onChange={(e) => set({ sizeSqm: e.target.value })}
                />
              </Field>
            </div>
          )}

          {/* Step 4: location */}
          {step === 3 && (
            <div className="space-y-4">
              <Field id="city" label="City" error={errors.city}>
                <select
                  id="city"
                  className={inputClass(errors.city)}
                  value={form.city}
                  onChange={(e) => set({ city: e.target.value, suburb: "" })}
                >
                  <option value="">Select city</option>
                  {cities.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>

              <Field id="suburb" label={form.city === "Harare" ? "Suburb" : "Suburb or area (optional)"} error={errors.suburb}>
                {form.city === "Harare" ? (
                  <select
                    id="suburb"
                    className={inputClass(errors.suburb)}
                    value={form.suburb}
                    onChange={(e) => set({ suburb: e.target.value })}
                  >
                    <option value="">Select suburb</option>
                    {harareSuburbs.map((s) => <option key={s}>{s}</option>)}
                  </select>
                ) : (
                  <input
                    id="suburb"
                    maxLength={60}
                    className={inputClass(errors.suburb)}
                    value={form.suburb}
                    onChange={(e) => set({ suburb: e.target.value })}
                  />
                )}
              </Field>

              <Field id="area" label="Area / phase (optional)" hint="e.g. Phase 2, Near Sam Levy's Village">
                <input
                  id="area"
                  maxLength={60}
                  className={inputClass()}
                  value={form.area}
                  onChange={(e) => set({ area: e.target.value })}
                />
              </Field>

              <Field
                id="address"
                label="Private street address (optional, never shown publicly)"
                hint="Stored privately and not exposed on the public property page."
              >
                <input
                  id="address"
                  maxLength={140}
                  className={inputClass()}
                  value={form.address}
                  onChange={(e) => set({ address: e.target.value })}
                />
              </Field>

              <div className="rounded-xl border border-line p-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={form.showMap}
                    onChange={(e) => set({ showMap: e.target.checked })}
                    className="h-4 w-4 rounded border-line accent-brand"
                  />
                  Show approximate area map on listing
                </label>
                {form.showMap && (
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <Field id="latitude" label="Latitude (optional)">
                      <input
                        id="latitude"
                        type="number"
                        step="any"
                        placeholder="Auto from city/suburb"
                        className={inputClass()}
                        value={form.latitude}
                        onChange={(e) => set({ latitude: e.target.value })}
                      />
                    </Field>
                    <Field id="longitude" label="Longitude (optional)">
                      <input
                        id="longitude"
                        type="number"
                        step="any"
                        placeholder="Auto from city/suburb"
                        className={inputClass()}
                        value={form.longitude}
                        onChange={(e) => set({ longitude: e.target.value })}
                      />
                    </Field>
                  </div>
                )}
              </div>

              <p className="rounded-xl bg-cream p-3 text-xs text-muted">
                Only the city, suburb and general area are shown on your listing. The exact street address stays
                private unless you choose to share it directly with enquirers.
              </p>
            </div>
          )}

          {/* Step 5: features */}
          {step === 4 && (
            <div>
              <p className="mb-3 text-sm text-muted">Select everything the property has. You can skip this step.</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {amenityOptions.map((a) => (
                  <label
                    key={a}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 px-3 py-3 text-sm font-semibold transition ${
                      form.features.includes(a) ? "border-brand bg-brand/5 text-brand" : "border-line text-ink hover:border-brand-light"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.features.includes(a)}
                      onChange={() => toggleFeature(a)}
                      className="h-4 w-4 accent-brand"
                    />
                    {a}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Step 6: photos */}
          {step === 5 && (
            <div>
              <PhotoUploader photos={photos} onChange={changePhotos} />
              {errors.photos && <p role="alert" className="mt-3 text-sm text-danger">{errors.photos}</p>}
            </div>
          )}

          {/* Step 7: contact */}
          {step === 6 && (
            <div className="space-y-4">
              <Field id="phone" label="Phone" error={errors.phone}>
                <input id="phone" type="tel" autoComplete="tel" className={inputClass(errors.phone)} value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
              </Field>
              <Field id="whatsapp" label="WhatsApp (optional)" error={errors.whatsapp}>
                <input id="whatsapp" type="tel" className={inputClass(errors.whatsapp)} value={form.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} />
              </Field>
              <Field id="email" label="Email" error={errors.email}>
                <input id="email" type="email" autoComplete="email" className={inputClass(errors.email)} value={form.email} onChange={(e) => set({ email: e.target.value })} />
              </Field>
              <p className="rounded-xl bg-cream p-3 text-xs text-muted">
                These details are saved with your listing. Interested people can also message you directly through
                Dzimba Connect.
              </p>
            </div>
          )}

          {/* Step 8: review */}
          {step === 7 && (
            <div>
              {photos[0] && (
                <img src={photos[0].preview} alt="Cover" className="mb-5 aspect-[16/9] w-full rounded-xl object-cover" />
              )}
              <dl className="text-sm">
                <Row label="Property type">{form.propertyType}</Row>
                <Row label="Listing type">{listingLabel[form.listingType]}</Row>
                <Row label="Title">{form.title}</Row>
                <Row label={priceLabel}>${Number(form.price).toLocaleString()}</Row>
                {rooms && (
                  <Row label="Rooms">
                    {form.bedrooms} bed · {form.bathrooms} bath · {form.garages || 0} garage
                  </Row>
                )}
                {form.sizeSqm && <Row label="Size">{Number(form.sizeSqm).toLocaleString()} m²</Row>}
                <Row label="Location">{form.suburb ? `${form.suburb}, ` : ""}{form.city}</Row>
                <Row label="Features">{form.features.length ? form.features.join(", ") : "None selected"}</Row>
                <Row label="Photos">{photos.length}</Row>
                <Row label="Phone">{form.phone}</Row>
                {form.whatsapp && <Row label="WhatsApp">{form.whatsapp}</Row>}
                <Row label="Email">{form.email}</Row>
              </dl>
              <p className="mt-4 text-sm text-muted">
                After you submit, your listing is reviewed before it goes live.
              </p>
              {submitError && (
                <p role="alert" className="mt-4 rounded-xl bg-danger/10 p-3 text-sm text-danger">{submitError}</p>
              )}
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={back}
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl border border-line px-5 py-3 text-sm font-semibold text-muted transition hover:text-brand disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <span />
          )}

          {step < STEP_TITLES.length - 1 ? (
            <button
              type="button"
              onClick={next}
              className="flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-light"
            >
              Next <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={publish}
              disabled={submitting}
              className="rounded-xl bg-gold px-6 py-3 text-sm font-extrabold text-brand transition hover:brightness-95 disabled:opacity-60"
            >
              {submitting ? progress || "Publishing..." : "Publish Property"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default PostProperty;