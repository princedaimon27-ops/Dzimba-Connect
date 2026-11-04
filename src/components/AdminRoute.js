import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminRoute({ children }) {
  const { user, loading, profileLoading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading || profileLoading) {
    return <div className="py-24 text-center text-muted">Loading...</div>;
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold text-brand">Admins only</h1>
        <p className="mt-2 text-muted">You don't have permission to view this page.</p>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-light">
          Back to home
        </Link>
      </div>
    );
  }
  return children;
}

export default AdminRoute;