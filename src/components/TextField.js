function TextField({ id, label, error, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 ${
          error
            ? "border-danger focus:ring-danger/20"
            : "border-line focus:border-brand-light focus:ring-brand-light/30"
        }`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default TextField;