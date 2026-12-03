import { Link } from "react-router-dom";
import { useLanguage } from "../../useLanguage";

const footerCopy = {
  fr: {
    description: "Préparation familiale, lien avec les proches et entraide communautaire.",
    disclaimer: "AOKA complète les dispositifs officiels d’alerte et de secours ; elle ne les remplace pas.",
    about: "À propos",
    contact: "Contact",
    signIn: "Connexion",
    rights: "Prototype de démonstration · Red Shalk Inclusion 2026",
  },
  mg: {
    description: "Fiomanana ho an’ny ankohonana, fifandraisana amin’ny havana ary fifanampiana.",
    disclaimer: "Manampy ny rafitra ofisialy fampitandremana sy vonjy taitra i AOKA, fa tsy misolo azy.",
    about: "Mombamomba",
    contact: "Fifandraisana",
    signIn: "Hiditra",
    rights: "Santionany ho an’ny fampisehoana · Red Shalk Inclusion 2026",
  },
} as const;

export function Footer() {
  const { language } = useLanguage();
  const copy = footerCopy[language];

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr] lg:px-8">
        <div>
          <Link to="/" className="text-lg font-bold tracking-wide text-blue-950">
            AOKA
          </Link>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">{copy.description}</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-600 md:justify-end">
          <Link to="/a-propos" className="hover:text-blue-950">{copy.about}</Link>
          <Link to="/contact" className="hover:text-blue-950">{copy.contact}</Link>
          <Link to="/connexion" className="hover:text-blue-950">{copy.signIn}</Link>
        </div>
        <p className="border-t border-slate-100 pt-5 text-xs leading-5 text-slate-500 md:col-span-2">
          {copy.disclaimer}
        </p>
        <p className="text-xs text-slate-400 md:col-span-2">{copy.rights}</p>
      </div>
    </footer>
  );
}