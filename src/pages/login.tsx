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
    title: "Connexion",
    intro: "Connectez-vous à votre espace familial.",
    email: "Adresse e-mail",
    password: "Mot de passe",
    submit: "Se connecter",
    submitting: "Connexion…",
    noAccount: "Pas encore de compte ?",
    register: "Créer un compte",
  },
  mg: {
    title: "Hiditra",
    intro: "Midira ao amin’ny sehatry ny ankohonanao.",
    email: "Adiresy mailaka",
    password: "Teny miafina",
    submit: "Hiditra",
    submitting: "Miditra…",
    noAccount: "Tsy mbola manana kaonty?",
    register: "Hamorona kaonty",
  },
} as const;

export function Login() {
  const { language } = useLanguage();
  const { login } = useAuth();
  const navigate = useNavigate();
  const copy = content[language];
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    try {
      await login({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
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
          <Input name="email" label={copy.email} type="email" autoComplete="email" required />
          <Input name="password" label={copy.password} type="password" autoComplete="current-password" required />
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? copy.submitting : copy.submit}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">
          {copy.noAccount}{" "}
          <Link to="/inscription" className="font-semibold text-blue-900 underline underline-offset-2">
            {copy.register}
          </Link>
        </p>
      </Card>
    </div>
  );
}
