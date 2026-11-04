function Placeholder({ title }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-brand">{title}</h1>
      <p className="mt-2 text-muted">This page is coming soon.</p>
    </section>
  );
}

export default Placeholder;