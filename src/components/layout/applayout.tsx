import { Outlet } from "react-router-dom";
import { Footer } from "./footer";
import { Navbar } from "./navbar";
import { useLanguage } from "../../useLanguage";

export function AppLayout() {
  const { language } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-md bg-white px-4 py-2 text-blue-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {language === "fr" ? "Aller au contenu" : "Hankany amin’ny votoaty"}
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
