import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  confirmSafety,
  createSafetyLink,
  getSafetyLinks,
  type SafetyLink,
} from "../aokaApi";
import { getApiErrorMessage } from "../api";
import { Alert } from "../components/common/alert";
import { Button } from "../components/common/button";
import { Card } from "../components/common/card";
import { Input } from "../components/forms/input";
import { useLanguage } from "../useLanguage";

export function SafetyPage() {
  const { language } = useLanguage();
  const isFrench = language === "fr";
  const [links, setLinks] = useState<SafetyLink[]>([]);
  const [shareUrl, setShareUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    getSafetyLinks()
      .then((savedLinks) => {
        if (active) {
          setLinks(savedLinks);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getApiErrorMessage(requestError, language));
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [language]);

  const handleCreateLink = async () => {
    setError("");
    setSuccess("");
    setIsCreating(true);

    try {
      const created = await createSafetyLink();
      const newShareUrl = new URL("/confirmation-securite", window.location.origin);
      newShareUrl.searchParams.set("token", created.confirmation_token);
      setShareUrl(newShareUrl.toString());
      setSuccess(
        isFrench
          ? "Lien créé. Il expire dans 24 heures ; partagez-le uniquement avec vos proches."
          : "Voaforona ny rohy. Tapitra ao anatin’ny 24 ora izy io; zarao amin’ny havanao ihany.",
      );

      try {
        setLinks(await getSafetyLinks());
      } catch (requestError) {
        setError(getApiErrorMessage(requestError, language));
      }
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, language));
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setSuccess(isFrench ? "Lien copié." : "Voadika ny rohy.");
    } catch {
      setSuccess("");
      setError(
        isFrench
          ? "Copie automatique indisponible. Sélectionnez et copiez le lien affiché."
          : "Tsy afaka mandika ho azy. Safidio ary adikao ilay rohy hita.",
      );
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-7">
        <p className="text-sm font-bold uppercase tracking-wider text-orange-600">Mifandray</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">
          {isFrench ? "Confirmation de sécurité" : "Fanamafisana fa milamina"}
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          {isFrench
            ? "Créez un lien temporaire à partager avec vos proches. Ils pourront indiquer qu’ils sont en sécurité ; leurs réponses restent visibles dans votre espace privé."
            : "Mamoròna rohy vonjimaika hozaraina amin’ny havanao. Afaka manamarina izy ireo fa milamina, ary ianao irery no mahita ny valiny ao amin’ny kaontinao."}
        </p>
      </header>

      <Card className="mb-6 p-6">
        <p className="mb-5 text-sm leading-6 text-slate-600">
          {isFrench
            ? "Le lien expire automatiquement après 24 heures. Toute personne qui le possède peut répondre en indiquant son nom."
            : "Tapitra ho azy ny rohy rehefa afaka 24 ora. Afaka mamaly amin’ny anarany izay manana ilay rohy."}
        </p>
        <Button type="button" onClick={handleCreateLink} disabled={isCreating}>
          {isCreating
            ? isFrench ? "Création…" : "Eo amamoronana…"
            : isFrench ? "Créer un lien de confirmation" : "Mamoròna rohy fanamafisana"}
        </Button>

        {shareUrl && (
          <div className="mt-5 space-y-3">
            <Input
              label={isFrench ? "Lien privé à partager" : "Rohy manokana hozaraina"}
              readOnly
              value={shareUrl}
              onFocus={(event) => event.currentTarget.select()}
            />
            <Button type="button" variant="outline" onClick={handleCopyLink}>
              {isFrench ? "Copier le lien" : "Adikao ny rohy"}
            </Button>
          </div>
        )}
      </Card>

      {error && <Alert variant="error" className="mb-4">{error}</Alert>}
      {success && <Alert variant="success" className="mb-4">{success}</Alert>}

      <section>
        <h2 className="mb-4 text-xl font-bold text-slate-950">
          {isFrench ? "Liens et confirmations" : "Rohy sy fanamafisana"}
        </h2>
        {isLoading ? (
          <p className="py-8 text-center text-sm text-slate-600" role="status">
            {isFrench ? "Chargement…" : "Ampidirina…"}
          </p>
        ) : links.length === 0 ? (
          <Card className="p-6 text-sm text-slate-600">
            {isFrench ? "Vous n’avez pas encore créé de lien." : "Mbola tsy namorona rohy ianao."}
          </Card>
        ) : (
          <div className="space-y-4">
            {links.map((link) => {
              return (
                <Card key={link.id} className="p-5">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {isFrench ? "Lien de confirmation" : "Rohy fanamafisana"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {isFrench ? "Expire le " : "Tapitra amin’ny "}
                        {new Date(link.expires_at).toLocaleString(isFrench ? "fr-FR" : "mg-MG")}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm font-medium text-slate-700">
                    {link.confirmations.length} {isFrench ? "confirmation(s)" : "fanamafisana"}
                  </p>
                  {link.confirmations.length > 0 && (
                    <ul className="mt-2 space-y-2 border-t border-slate-100 pt-3">
                      {link.confirmations.map((confirmation) => (
                        <li key={confirmation.id} className="text-sm text-slate-700">
                          <span className="font-semibold">{confirmation.member_name}</span>
                          {confirmation.message && <span>: {confirmation.message}</span>}
                          <span className="mt-1 block text-xs text-slate-500">
                            {new Date(confirmation.confirmed_at).toLocaleString(isFrench ? "fr-FR" : "mg-MG")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <p className="mt-6 text-xs leading-5 text-slate-500">
        {isFrench
          ? "AOKA complète les dispositifs officiels d’alerte et de secours ; elle ne les remplace pas."
          : "Manampy ny rafitra ofisialy fampitandremana sy vonjy taitra ny AOKA, fa tsy misolo azy."}
      </p>
    </div>
  );
}

export function SafetyConfirmationPage() {
  const { language } = useLanguage();
  const isFrench = language === "fr";
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);

    try {
      await confirmSafety({
        token,
        member_name: String(formData.get("member_name") ?? "").trim(),
        message: String(formData.get("message") ?? "").trim(),
      });
      setSuccess(true);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, language));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <Card className="p-6 sm:p-8">
        <p className="text-sm font-bold uppercase tracking-wider text-orange-600">Mifandray</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-950">
          {isFrench ? "Je suis en sécurité" : "Milamina aho"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {isFrench
            ? "Indiquez votre nom pour envoyer une confirmation à la personne qui vous a partagé ce lien."
            : "Soraty ny anaranao handefasana fanamafisana amin’ilay olona nizara ity rohy ity taminao."}
        </p>

        {success ? (
          <Alert variant="success" className="mt-6">
            {isFrench ? "Votre confirmation a été envoyée." : "Voaray ny fanamafisanao."}
          </Alert>
        ) : !token ? (
          <Alert variant="error" className="mt-6">
            {isFrench ? "Ce lien de confirmation est incomplet." : "Tsy feno ity rohy fanamafisana ity."}
          </Alert>
        ) : (
          <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
            {error && <Alert variant="error">{error}</Alert>}
            <Input
              name="member_name"
              label={isFrench ? "Votre nom" : "Ny anaranao"}
              maxLength={120}
              autoComplete="name"
              required
            />
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-slate-700">
                {isFrench ? "Message (facultatif)" : "Hafatra (tsy voatery)"}
              </span>
              <textarea
                name="message"
                rows={3}
                maxLength={500}
                className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? isFrench ? "Envoi…" : "Alefa…"
                : isFrench ? "Confirmer ma sécurité" : "Hamafiso fa milamina aho"}
            </Button>
          </form>
        )}

        <Link to="/" className="mt-6 inline-block text-sm font-semibold text-blue-900 underline">
          {isFrench ? "Retour à l’accueil" : "Hiverina any amin’ny fandraisana"}
        </Link>
      </Card>
    </div>
  );
}
