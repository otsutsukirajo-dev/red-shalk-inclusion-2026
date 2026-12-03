import { useState, type FormEvent } from "react";
import { Alert } from "../components/common/alert";
import { Button } from "../components/common/button";
import { Card } from "../components/common/card";
import { Input } from "../components/forms/input";
import { useLanguage } from "../useLanguage";

const content = {
  fr: {
    title: "Nous contacter",
    intro: "Une question ou une suggestion sur le prototype AOKA ? Écrivez-nous.",
    name: "Nom",
    email: "Adresse e-mail",
    message: "Message",
    send: "Envoyer",
    success: "Formulaire validé dans cette démo. Aucun message n’a été transmis.",
    demo: "Démonstration uniquement : ce formulaire n’envoie pas encore de données.",
  },
  mg: {
    title: "Hifandray aminay",
    intro: "Manana fanontaniana na soso-kevitra momba ny santionany AOKA ve ianao? Manorata aminay.",
    name: "Anarana",
    email: "Adiresy mailaka",
    message: "Hafatra",
    send: "Handefa",
    success: "Voamarina tao anatin’ity demo ity ny formulaire. Tsy nisy hafatra nalefa.",
    demo: "Fampisehoana ihany: tsy mbola mandefa angona ity formulaire ity.",
  },
} as const;

export function Contact() {
  const { language } = useLanguage();
  const copy = content[language];
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    event.currentTarget.reset();
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-950 sm:text-4xl">{copy.title}</h1>
        <p className="mt-3 text-slate-600">{copy.intro}</p>
      </header>
      <Card className="p-6 sm:p-8">
        {submitted && <Alert variant="success" className="mb-5">{copy.success}</Alert>}
        <form className="space-y-5" onSubmit={handleSubmit}>
          <Input name="name" label={copy.name} autoComplete="name" required />
          <Input name="email" label={copy.email} type="email" autoComplete="email" required />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">{copy.message}</span>
            <textarea
              name="message"
              rows={5}
              required
              className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <Button type="submit" className="w-full sm:w-auto">{copy.send}</Button>
        </form>
        <p className="mt-5 text-xs leading-5 text-slate-500">{copy.demo}</p>
      </Card>
    </div>
  );
}
