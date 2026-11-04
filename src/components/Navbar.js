import { Link, NavLink, useNavigate } from "react-router-dom";
import { Home, Search, Heart, MessageSquare, User, Plus, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const desktopLinks = [
  { to: "/", label: "Home", end: true },
  { to: "/properties", label: "Properties" },
  { to: "/buy", label: "Buy" },
  { to: "/rent", label: "Rent" },
  { to: "/stands", label: "Stands" },
  { to: "/agents", label: "Agents" },
  { to: "/about", label: "About" },
];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand">
        <Home className="h-5 w-5 text-gold" />
      </span>
      <span className="text-lg font-extrabold tracking-tight text-brand">
        Dzimba <span className="text-brand-light">Connect</span>
      </span>
    </Link>
  );
}

function Navbar() {
  const { user, profile, loading, signOut } = useAuth();
  const navigate = useNavigate();

  const firstName = (profile?.full_name || user?.email || "").split(" ")[0];

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const mobileLinks = [
    { to: "/", label: "Home", icon: Home, end: true },
    { to: "/properties", label: "Search", icon: Search },
    { to: "/dashboard/saved", label: "Saved", icon: Heart },
    { to: "/messages", label: "Messages", icon: MessageSquare },
    { to: user ? "/dashboard" : "/login", label: "Profile", icon: User, end: true },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {desktopLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    isActive ? "bg-cream text-brand" : "text-muted hover:text-brand"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              to="/post-property"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2 text-sm font-bold text-brand transition hover:brightness-95"
            >
              <Plus className="h-4 w-4" /> Post Property
            </Link>

            {!loading &&
              (user ? (
                <>
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-brand hover:bg-cream"
                  >
                    <User className="h-4 w-4" /> {firstName}
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-semibold text-muted transition hover:text-brand"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-semibold text-brand hover:bg-cream">
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-light"
                  >
                    Create Account
                  </Link>
                </>
              ))}
          </div>

          <Link
            to="/post-property"
            className="inline-flex items-center gap-1 rounded-xl bg-gold px-3 py-2 text-sm font-bold text-brand lg:hidden"
          >
            <Plus className="h-4 w-4" /> Post
          </Link>
        </div>
      </header>

      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white lg:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {mobileLinks.map(({ to, label, icon: Icon, end }) => (
            <li key={label}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${
                    isActive ? "text-brand" : "text-muted"
                  }`
                }
              >
                <Icon className="h-5 w-5" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

export default Navbar;