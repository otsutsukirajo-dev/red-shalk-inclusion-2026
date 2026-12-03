import { Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { getApiErrorMessage } from "../../api";
import { useAuth } from "../../useAuth";
import { useLanguage } from "../../useLanguage";

const navigation = {
  fr: {
    links: [
      { to: "/", label: "Accueil" },
      { to: "/#modules", label: "Nos modules" },
      { to: "/a-propos", label: "À propos" },
      { to: "/contact", label: "Contact" },
    ],
    signIn: "Connexion",
    signUp: "Créer un compte",
    dashboard: "Tableau de bord",
    admin: "Administration",
    signOut: "Déconnexion",
    menuOpen: "Ouvrir le menu",
    menuClose: "Fermer le menu",
    mobileNav: "Navigation mobile",
    language: "Changer la langue",
  },
  mg: {
    links: [
      { to: "/", label: "Fandraisana" },
      { to: "/#modules", label: "Ireo fizarana" },
      { to: "/a-propos", label: "Mombamomba" },
      { to: "/contact", label: "Fifandraisana" },
    ],
    signIn: "Hiditra",
    signUp: "Hisoratra anarana",
    dashboard: "Tabilao ankapobeny",
    admin: "Fitantanana",
    signOut: "Hivoaka",
    menuOpen: "Hanokatra ny menio",
    menuClose: "Hanidy ny menio",
    mobileNav: "Fikarohana finday",
    language: "Hanova fiteny",
  },
} as const;

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const { language, setLanguage } = useLanguage();
  const { user, logout } = useAuth();
  const copy = navigation[language];

  const closeMenu = () => setMobileMenuOpen(false);
  const handleLogout = async () => {
    setLogoutError("");

    try {
      await logout();
    } catch (error) {
      setLogoutError(getApiErrorMessage(error, language));
    } finally {
      closeMenu();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <nav
        aria-label={language === "fr" ? "Navigation principale" : "Fikarohana lehibe"}
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <Link to="/" onClick={closeMenu} className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-950 text-white">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-bold tracking-wide text-blue-950">AOKA</span>
            <span className="hidden text-[10px] text-slate-500 sm:block">Miomana · Mifandray · Mifanampy</span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 lg:flex">
          {copy.links.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-blue-950"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => setLanguage(language === "fr" ? "mg" : "fr")}
            className="rounded-lg px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
            aria-label={copy.language}
          >
            {language === "fr" ? "FR · MG" : "MG · FR"}
          </button>
          {user ? (
            <>
              <Link to="/dashboard" className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-950 hover:bg-sky-50">
                {copy.dashboard}
              </Link>
              {user.is_admin && (
                <Link to="/admin" className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-950 hover:bg-sky-50">
                  {copy.admin}
                </Link>
              )}
              <button type="button" onClick={handleLogout} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
                {copy.signOut}
              </button>
            </>
          ) : (
            <>
              <Link to="/connexion" className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-950 hover:bg-sky-50">
                {copy.signIn}
              </Link>
              <Link
                to="/inscription"
                className="rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
              >
                {copy.signUp}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
          aria-label={mobileMenuOpen ? copy.menuClose : copy.menuOpen}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {mobileMenuOpen && (
        <div id="mobile-navigation" className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col" aria-label={copy.mobileNav}>
            {copy.links.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={closeMenu}
                    className="rounded-lg border border-slate-300 px-3 py-2.5 text-center text-sm font-semibold text-blue-950"
                  >
                    {copy.dashboard}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-lg bg-slate-100 px-3 py-2.5 text-center text-sm font-semibold text-slate-800"
                  >
                    {copy.signOut}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/connexion"
                    onClick={closeMenu}
                    className="rounded-lg border border-slate-300 px-3 py-2.5 text-center text-sm font-semibold text-blue-950"
                  >
                    {copy.signIn}
                  </Link>
                  <Link
                    to="/inscription"
                    onClick={closeMenu}
                    className="rounded-lg bg-orange-500 px-3 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    {copy.signUp}
                  </Link>
                </>
              )}
            </div>
            {user?.is_admin && (
              <Link
                to="/admin"
                onClick={closeMenu}
                className="mt-2 rounded-lg px-3 py-3 text-sm font-semibold text-blue-950 hover:bg-sky-50"
              >
                {copy.admin}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setLanguage(language === "fr" ? "mg" : "fr")}
              className="mt-3 self-start rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              aria-label={copy.language}
            >
              {language === "fr" ? "Français · Malagasy" : "Malagasy · Français"}
            </button>
          </nav>
        </div>
      )}
      {logoutError && (
        <p role="alert" className="bg-red-50 px-4 py-2 text-center text-xs text-red-800">
          {logoutError}
        </p>
      )}
    </header>
  );
}