import { ArrowRight, Check, ClipboardCheck, HeartHandshake, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "../components/common/card";
import { useAuth } from "../useAuth";
import { useLanguage } from "../useLanguage";

const content = {
  fr: {
    title: "Tableau de bord",
    greeting: "Bonjour",
    demoUser: "Utilisateur",
    demo:
      "Les indicateurs ci-dessous sont entièrement fictifs pour la présentation. Ils ne décrivent pas votre famille.",
    family: "Membres du foyer",
    plan: "Plan de préparation",
    checklist: "Éléments préparés",
    next: "À faire ensuite",
    planTitle: "Mon plan familial",
    planText: "Complétez le lieu de rassemblement et les contacts de confiance.",
    safetyTitle: "Confirmation de sécurité",
    safetyText: "Créez un lien temporaire et consultez les réponses de vos proches.",
    reportTitle: "Signalements",
    reportText: "Envoyez un signalement et consultez son statut depuis votre compte.",
    profileTitle: "Profil familial",
    profileText: "Enregistrez les besoins, le lieu de rassemblement et le contact de confiance.",
    open: "Ouvrir",
    checklistCount: "3 sur 7",
  },
  mg: {
    title: "Tabilao ankapobeny",
    greeting: "Manao ahoana",
    demoUser: "Mpampiasa",
    demo:
      "Noforonina ho an’ny fampisehoana ireo mari-pandrefesana etsy ambany. Tsy mamaritra ny ankohonanao izy ireo.",
    family: "Mpikambana ao an-trano",
    plan: "Drafitra fiomanana",
    checklist: "Zavatra voaomana",
    next: "Manaraka",
    planTitle: "Drafitry ny ankohonako",
    planText: "Fenoy ny toerana hivoriana sy ny olona azo itokisana.",
    safetyTitle: "Fanamafisana fa milamina",
    safetyText: "Mamoròna rohy vonjimaika ary jereo ny valin’ny havanao.",
    reportTitle: "Tatitra",
    reportText: "Alefaso ny tatitra ary jereo ny sata ao amin’ny kaontinao.",
    profileTitle: "Mombamomba ny ankohonana",
    profileText: "Tehirizo ny filàna, ny toerana hivoriana ary ny olona atokisana.",
    open: "Sokafy",
    checklistCount: "3 amin’ny 7",
  },
} as const;

export function Dashboard() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const copy = content[language];

  const metrics = [
    { label: copy.family, value: "4", icon: HeartHandshake },
    { label: copy.plan, value: "43%", icon: ClipboardCheck },
    { label: copy.checklist, value: copy.checklistCount, icon: Check },
  ];

  const sections = [
    {
      title: copy.profileTitle,
      description: copy.profileText,
      path: "/profil-familial",
      icon: HeartHandshake,
    },
    {
      title: copy.planTitle,
      description: copy.planText,
      path: "/plan-preparation",
      icon: ClipboardCheck,
    },
    {
      title: copy.safetyTitle,
      description: copy.safetyText,
      path: "/securite",
      icon: ShieldCheck,
    },
    {
      title: copy.reportTitle,
      description: copy.reportText,
      path: "/signalement",
      icon: HeartHandshake,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-orange-600">AOKA</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">{copy.title}</h1>
          <p className="mt-2 text-slate-600">
            {copy.greeting}, {user?.name ?? copy.demoUser}
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          {language === "fr" ? "Données fictives" : "Angona noforonina"}
        </span>
      </header>

      <p className="mb-6 rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm leading-6 text-blue-950">
        {copy.demo}
      </p>

      <section aria-label={copy.title} className="grid gap-4 sm:grid-cols-3">
        {metrics.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-blue-900">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm text-slate-600">{label}</p>
              <p className="mt-0.5 text-2xl font-bold text-slate-950">{value}</p>
            </div>
          </Card>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-bold text-slate-950">{copy.next}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map(({ title, description, path, icon: Icon }) => (
            <Card key={title} className="flex flex-col p-5">
              <Icon className="mb-4 h-6 w-6 text-blue-900" aria-hidden="true" />
              <h3 className="font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{description}</p>
              <Link
                to={path}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-900 hover:text-orange-700"
              >
                {copy.open}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
