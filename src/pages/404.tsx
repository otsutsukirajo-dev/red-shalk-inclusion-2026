import { Link } from "react-router-dom";
import { Button } from "../components/common/button";
import { useLanguage } from "../useLanguage";

export function Page404() {
  const { language } = useLanguage();
  const copy =
    language === "fr"
      ? { title: "Page introuvable", body: "Cette adresse ne correspond à aucune page AOKA.", action: "Retour à l’accueil" }
      : { title: "Tsy hita ny pejy", body: "Tsy misy pejy AOKA mifanaraka amin’ity adiresy ity.", action: "Hiverina any amin’ny fandraisana" };

  return (
    <section className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-6xl font-bold text-blue-950">404</p>
      <h1 className="mt-4 text-3xl font-bold text-slate-950">{copy.title}</h1>
      <p className="mt-3 text-slate-600">{copy.body}</p>
      <Link to="/" className="mt-7">
        <Button variant="outline">{copy.action}</Button>
      </Link>
    </section>
  );
}
