import { ArrowRight, HeartHandshake, ShieldCheck, Waves } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../components/common/button";
import { Card } from "../components/common/card";
import { useLanguage } from "../useLanguage";

const translations = {
  fr: {
    eyebrow: "AOKA · RED SHALK INCLUSION 2026",
    title: "Mieux se préparer, ensemble.",
    intro:
      "Un espace simple pour préparer son foyer, garder le lien avec ses proches et partager des informations utiles après un cyclone.",
    action: "Créer mon espace",
    learn: "Découvrir AOKA",
    disclaimer:
      "AOKA complète les dispositifs officiels d’alerte et de secours. Elle ne les remplace pas.",
    about: "Une préparation adaptée à votre famille",
    modules: [
      {
        title: "Miomana",
        description: "Préparez un plan familial et gardez vos essentiels à portée de main.",
      },
      {
        title: "Mifandray",
        description: "Restez en contact et partagez une confirmation de sécurité.",
      },
      {
        title: "Mifanampy",
        description: "Partagez des signalements utiles à la communauté après un événement.",
      },
    ],
  },
  mg: {
    eyebrow: "AOKA · RED SHALK INCLUSION 2026",
    title: "Miomana miaraka.",
    intro:
      "Toerana tsotra hanomanana ny ankohonana, hifandraisana amin’ny havana ary hizarana vaovao ilaina aorian’ny rivodoza.",
    action: "Hamorona kaonty",
    learn: "Hahafantatra an’i AOKA",
    disclaimer:
      "Manampy ny rafitra ofisialy fampitandremana sy vonjy taitra i AOKA, fa tsy misolo azy.",
    about: "Fiomanana mifanaraka amin’ny ankohonanao",
    modules: [
      {
        title: "Miomana",
        description: "Manomàna drafitra ho an’ny ankohonana ary tehirizo akaiky ny zavatra ilaina.",
      },
      {
        title: "Mifandray",
        description: "Mifandraisa amin’ny havana ary zarao ny fanamafisana fa milamina.",
      },
      {
        title: "Mifanampy",
        description: "Mizarà tatitra ilaina amin’ny fiarahamonina aorian’ny loza.",
      },
    ],
  },
} as const;

const moduleIcons = [ShieldCheck, Waves, HeartHandshake];

export function HomePage() {
  const { language } = useLanguage();
  const copy = translations[language];

  return (
    <div className="overflow-hidden">
      <section className="relative isolate px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8">
        <div className="hero-glow absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto max-w-5xl text-center">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
            {copy.eyebrow}
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">
            {copy.title}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
            {copy.intro}
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link to="/inscription">
                {copy.action}
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <a href="#modules">
                {copy.learn}
              </a>
            </Button>
          </div>
          <p className="mx-auto mt-6 max-w-xl text-xs leading-5 text-slate-500">
            {copy.disclaimer}
          </p>
        </div>
      </section>

      <section id="modules" className="bg-white px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-7 text-center text-2xl font-bold text-slate-950">{copy.about}</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {copy.modules.map((module, index) => {
              const Icon = moduleIcons[index];

              return (
                <Card
                  key={module.title}
                  className="group p-6 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-blue-900">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{module.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{module.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
