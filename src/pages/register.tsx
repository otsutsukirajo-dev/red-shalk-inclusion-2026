import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getApiErrorMessage } from "../api";
import { Alert } from "../components/common/alert";
import { Button } from "../components/common/button";
import { Card } from "../components/common/card";
import { Input } from "../components/forms/input";
import { useAuth } from "../useAuth";
import { useLanguage } from "../useLanguage";

const content = {
  fr: {
    title: "Créer un compte",
    intro: "Préparez un espace privé pour votre famille.",
    name: "Nom complet",
    email: "Adresse e-mail",
    password: "Mot de passe (8 caractères minimum)",
    confirm: "Confirmer le mot de passe",
    submit: "Créer mon compte",
    submitting: "Création du compte…",
    mismatch: "Les mots de passe ne correspondent pas.",
    shortPassword: "Le mot de passe doit contenir au moins 8 caractères.",
    login: "Déjà un compte ?",
    loginLink: "Se connecter",
  },
  mg: {
    title: "Hamorona kaonty",
    intro: "Manomàna sehatra manokana ho an’ny ankohonanao.",
    name: "Anarana feno",
    email: "Adiresy mailaka",
    password: "Teny miafina (litera 8 farafahakeliny)",
    confirm: "Hamafiso ny teny miafina",
    submit: "Hamorona kaonty",
    submitting: "Mamorona kaonty…",
    mismatch: "Tsy mitovy ny teny miafina.",
    shortPassword: "Tokony ahitana litera 8 farafahakeliny ny teny miafina.",
    login: "Efa manana kaonty?",
    loginLink: "Hiditra",
  },
} as const;

export function Register() {
  const { language } = useLanguage();
  const { register } = useAuth();
  const navigate = useNavigate();
  const copy = content[language];
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmation = String(formData.get("confirmation") ?? "");

    if (password.length < 8) {
      setError(copy.shortPassword);
      return;
    }

    if (password !== confirmation) {
      setError(copy.mismatch);
      return;
    }

    setIsSubmitting(true);

    try {
      await register({
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        password,
        password_confirmation: confirmation,
      });
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, language));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
      <header className="mb-7 text-center">
        <h1 className="text-3xl font-bold text-slate-950 sm:text-4xl">{copy.title}</h1>
        <p className="mt-3 text-slate-600">{copy.intro}</p>
      </header>
      <Card className="p-6 sm:p-8">
        {error && <Alert variant="error" className="mb-5">{error}</Alert>}
        <form className="space-y-5" onSubmit={handleSubmit}>
          <Input name="name" label={copy.name} autoComplete="name" required />
          <Input name="email" label={copy.email} type="email" autoComplete="email" required />
          <Input name="password" label={copy.password} type="password" autoComplete="new-password" minLength={8} required />
          <Input name="confirmation" label={copy.confirm} type="password" autoComplete="new-password" minLength={8} required />
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? copy.submitting : copy.submit}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">
          {copy.login}{" "}
          <Link to="/connexion" className="font-semibold text-blue-900 underline underline-offset-2">
            {copy.loginLink}
          </Link>
        </p>
      </Card>
    </div>
  );
}
