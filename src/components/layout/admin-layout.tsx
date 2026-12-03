import { NavLink, Outlet } from "react-router-dom";
import { useLanguage } from "../../useLanguage";

export function AdminLayout() {
  const { language } = useLanguage();
  const links = language === "fr"
    ? [
        { to: "/admin", label: "Vue d’ensemble", end: true },
        { to: "/admin/signalements", label: "Signalements", end: false },
      ]
    : [
        { to: "/admin", label: "Topimaso", end: true },
        { to: "/admin/signalements", label: "Tatitra", end: false },
      ];

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-[210px_minmax(0,1fr)] lg:px-8">
      <aside aria-label={language === "fr" ? "Navigation administrateur" : "Fikarohana mpitantana"}>
        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {links.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `whitespace-nowrap rounded-lg px-4 py-3 text-sm font-semibold ${
                isActive
                  ? "bg-blue-950 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
