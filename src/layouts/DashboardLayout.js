import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Heart, MessageSquare, CalendarDays, Building2, User, Settings, LogOut, ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const baseItems = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/saved", label: "Saved Properties", icon: Heart },
  { to: "/messages", label: "Messages", icon: MessageSquare },
  { to: "/dashboard/viewings", label: "Viewing Requests", icon: CalendarDays },
  { to: "/dashboard/listings", label: "My Listings", icon: Building2 },
  { to: "/dashboard/profile", label: "Profile", icon: User },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

function DashboardLayout() {
  const { signOut, isAdmin } = useAuth();
  const navigate = useNavigate();

  const items = isAdmin
    ? [...baseItems, { to: "/admin", label: "Admin", icon: ShieldCheck }]
    : baseItems;

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
      <nav aria-label="Dashboard" className="lg:sticky lg:top-24 lg:self-start">
        <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:rounded-2xl lg:border lg:border-line lg:bg-white lg:p-3 lg:shadow-card">
          {items.map(({ to, label, icon: Icon, end }) => (
            <li key={label} className="shrink-0">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    isActive ? "bg-brand text-white" : "bg-white text-muted hover:text-brand lg:bg-transparent"
                  }`
                }
              >
                <Icon className="h-4 w-4" /> {label}
              </NavLink>
            </li>
          ))}
          <li className="shrink-0 lg:mt-2 lg:border-t lg:border-line lg:pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2 whitespace-nowrap rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-muted transition hover:text-danger lg:bg-transparent"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </li>
        </ul>
      </nav>

      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
}

export default DashboardLayout;