import { TriangleAlert } from "lucide-react";

function ErrorState({ onRetry }) {
  return (
    <div className="rounded-2xl border border-line bg-white px-6 py-16 text-center">
      <TriangleAlert className="mx-auto h-10 w-10 text-danger" />
      <h3 className="mt-3 text-lg font-bold text-brand">Something went wrong. Please try again.</h3>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-light"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export default ErrorState;