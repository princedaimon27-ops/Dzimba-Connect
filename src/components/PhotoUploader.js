import { useState } from "react";
import { ImagePlus, Star, X } from "lucide-react";

export const MAX_PHOTOS = 15;
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

function PhotoUploader({ photos, onChange }) {
  const [message, setMessage] = useState("");

  const add = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = ""; // allows choosing the same file again

    const problems = [];
    const accepted = [];
    files.forEach((file) => {
      if (!ACCEPTED.includes(file.type)) {
        problems.push(`${file.name}: only JPG, PNG or WebP images are allowed.`);
      } else if (file.size > MAX_BYTES) {
        problems.push(`${file.name}: larger than 5 MB.`);
      } else {
        accepted.push(file);
      }
    });

    const room = Math.max(MAX_PHOTOS - photos.length, 0);
    if (accepted.length > room) problems.push(`You can upload up to ${MAX_PHOTOS} photos.`);

    const added = accepted.slice(0, room).map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
    }));

    setMessage(problems.join(" "));
    if (added.length) onChange([...photos, ...added]);
  };

  const remove = (photo) => {
    URL.revokeObjectURL(photo.preview);
    onChange(photos.filter((p) => p.id !== photo.id));
  };

  const makeCover = (photo) => {
    onChange([photo, ...photos.filter((p) => p.id !== photo.id)]);
  };

  const full = photos.length >= MAX_PHOTOS;

  return (
    <div>
      <input
        id="photo-input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={full}
        onChange={add}
        className="peer sr-only"
      />
      <label
        htmlFor="photo-input"
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-white px-6 py-10 text-center transition peer-focus-visible:ring-2 peer-focus-visible:ring-brand-light ${
          full ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:border-brand-light"
        }`}
      >
        <ImagePlus className="h-8 w-8 text-brand-light" />
        <span className="font-semibold text-brand">+ Upload Photos</span>
        <span className="text-xs text-muted">
          JPG, PNG or WebP, up to 5 MB each. Maximum {MAX_PHOTOS} photos ({photos.length}/{MAX_PHOTOS})
        </span>
      </label>

      {message && <p role="alert" className="mt-3 text-sm text-danger">{message}</p>}

      {photos.length > 0 && (
        <>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photos.map((photo, index) => (
              <li key={photo.id} className="relative overflow-hidden rounded-xl border border-line bg-white">
                <img src={photo.preview} alt={`Upload ${index + 1}`} className="aspect-[4/3] w-full object-cover" />

                {index === 0 && (
                  <span className="absolute left-2 top-2 rounded-md bg-gold px-2 py-0.5 text-[11px] font-extrabold text-brand">
                    Cover
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => remove(photo)}
                  aria-label={`Remove upload ${index + 1}`}
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 shadow hover:text-danger"
                >
                  <X className="h-4 w-4" />
                </button>

                {index > 0 && (
                  <button
                    type="button"
                    onClick={() => makeCover(photo)}
                    className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-[11px] font-bold text-brand shadow hover:bg-white"
                  >
                    <Star className="h-3 w-3" /> Make cover
                  </button>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">The cover photo is the first image people see.</p>
        </>
      )}
    </div>
  );
}

export default PhotoUploader;