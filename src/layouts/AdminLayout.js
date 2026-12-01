import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard, Building2, ClipboardCheck, Users, UserCheck,
  UserCog, Briefcase, Flag, MessageSquare, CalendarDays, BarChart3, Settings, ArrowLeft,
} from "lucide-react";

const items = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/properties", label: "Properties", icon: Building2 },
  { to: "/admin/listings", label: "Pending Listings", icon: ClipboardCheck },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/agents", label: "Agents", icon: UserCheck },
  { to: "/admin/owners", label: "Owners", icon: UserCog },
  { to: "/admin/developers", label: "Developers", icon: Briefcase },
  { to: "/admin/reports", label: "Reported Listings", icon: Flag },
  { to: "/admin/messages", label: "Messages", icon: MessageSquare },
  { to: "/admin/viewings", label: "Viewing Requests", icon: CalendarDays },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

function AdminLayout() {
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
      <nav aria-label="Admin" className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted">Dzimba Connect Admin</p>
        <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:rounded-2xl lg:border lg:border-line lg:bg-white lg:p-3 lg:shadow-card">
          {items.map(({ to, label, icon: Icon, end }) => (
            <li key={to} className="shrink-0">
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
            <NavLink
              to="/dashboard"
              className="flex items-center gap-2 whitespace-nowrap rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-muted transition hover:text-brand lg:bg-transparent"
            >
              <ArrowLeft className="h-4 w-4" /> My account
            </NavLink>
          </li>
        </ul>
      </nav>

      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
}

export default AdminLayout;
