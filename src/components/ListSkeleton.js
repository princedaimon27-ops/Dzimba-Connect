function ListSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-4" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-2xl border border-line bg-white p-5">
          <div className="h-5 w-1/3 rounded bg-line" />
          <div className="mt-3 h-4 w-1/2 rounded bg-line" />
          <div className="mt-3 h-4 w-1/4 rounded bg-line" />
        </div>
      ))}
    </div>
  );
}

export default ListSkeleton;