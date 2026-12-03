import { Heart, ShieldCheck, UsersRound } from "lucide-react";
import { Card } from "../components/common/card";
import { useLanguage } from "../useLanguage";

const content = {
  fr: {
    title: "À propos d’AOKA",
    intro:
      "AOKA accompagne les familles avant et après un cyclone grâce à des outils simples de préparation, de contact et d’entraide.",
    cards: [
      ["Préparer", "Construire un plan familial adapté à ses besoins et à son lieu de rassemblement."],
      ["Garder le lien", "Permettre aux proches de partager une confirmation de sécurité."],
      ["S’entraider", "Faciliter le partage de signalements et leur suivi dans un prototype."],
    ],
    note:
      "AOKA est un prototype communautaire. Il complète les dispositifs officiels d’alerte et de secours et ne les remplace pas.",
  },
  mg: {
    title: "Mombamomba an’i AOKA",
    intro:
      "Manampy ny ankohonana hiomana alohan’ny rivodoza sy hifandray ary hifanampy aorian’izany i AOKA.",
    cards: [
      ["Miomana", "Manangana drafitra ho an’ny ankohonana mifanaraka amin’ny filany sy ny toerana hivoriana."],
      ["Mifandray", "Manamora ny fizarana fanamafisana fa milamina amin’ny havana."],
      ["Mifanampy", "Manamora ny fizarana tatitra sy ny fanaraha-maso azy ao anatin’ny santionany."],
    ],
    note:
      "Santionany ho an’ny fiarahamonina i AOKA. Manampy ny rafitra ofisialy fampitandremana sy vonjy taitra izy fa tsy misolo azy.",
  },
} as const;

const icons = [ShieldCheck, UsersRound, Heart];

export function About() {
  const { language } = useLanguage();
  const copy = content[language];

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-bold uppercase tracking-wider text-orange-600">AOKA</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{copy.title}</h1>
        <p className="mt-5 text-base leading-7 text-slate-600">{copy.intro}</p>
      </header>
      <section className="mt-10 grid gap-5 md:grid-cols-3">
        {copy.cards.map(([title, description], index) => {
          const Icon = icons[index];
          return (
            <Card key={title} className="p-6">
              <Icon className="mb-4 h-6 w-6 text-blue-900" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
            </Card>
          );
        })}
      </section>
      <p className="mx-auto mt-8 max-w-3xl rounded-xl border border-sky-100 bg-sky-50 p-4 text-sm leading-6 text-blue-950">
        {copy.note}
      </p>
    </div>
  );
}
