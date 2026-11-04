import { useState } from "react";
import { ChevronLeft, ChevronRight, Home } from "lucide-react";

function PropertyGallery({ images, title }) {
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState({});

  const count = images.length;
  const go = (delta) => setActive((i) => (i + delta + count) % count);
  const markFailed = (i) => setFailed((f) => ({ ...f, [i]: true }));

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-brand-light">
        {count === 0 || failed[active] ? (
          <div className="flex h-full items-center justify-center">
            <Home className="h-16 w-16 text-white/50" />
          </div>
        ) : (
          <img
            src={images[active]}
            alt={`${title} (${active + 1} of ${count})`}
            onError={() => markFailed(active)}
            className="h-full w-full object-cover"
          />
        )}

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5 text-brand" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow hover:bg-white"
            >
              <ChevronRight className="h-5 w-5 text-brand" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
              {active + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === active}
              className={`aspect-[4/3] overflow-hidden rounded-xl border-2 bg-brand-light transition ${
                i === active ? "border-gold" : "border-transparent opacity-80 hover:opacity-100"
              }`}
            >
              {!failed[i] && (
                <img src={src} alt="" loading="lazy" onError={() => markFailed(i)} className="h-full w-full object-cover" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default PropertyGallery;