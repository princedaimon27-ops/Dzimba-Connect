function PropertyCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      <div className="aspect-[4/3] bg-line" />
      <div className="space-y-3 p-4">
        <div className="h-6 w-1/3 rounded bg-line" />
        <div className="h-4 w-3/4 rounded bg-line" />
        <div className="h-4 w-1/2 rounded bg-line" />
        <div className="h-10 rounded-xl bg-line" />
      </div>
    </div>
  );
}

export default PropertyCardSkeleton;