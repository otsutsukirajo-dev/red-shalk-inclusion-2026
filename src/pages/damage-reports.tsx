import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  createDamageReport,
  getDamageReports,
  type DamageReport,
  type DamageType,
} from "../aokaApi";
import { getApiErrorMessage } from "../api";
import { Alert } from "../components/common/alert";
import { Button } from "../components/common/button";
import { Card } from "../components/common/card";
import { Input } from "../components/forms/input";
import { useLanguage } from "../useLanguage";

const typeLabels = {
  fr: {
    housing: "Habitation",
    road: "Route",
    school: "École",
    infrastructure: "Infrastructure",
  },
  mg: {
    housing: "Trano",
    road: "Lalana",
    school: "Sekoly",
    infrastructure: "Fotodrafitrasa",
  },
} as const;

const damageTypes: DamageType[] = ["housing", "road", "school", "infrastructure"];

function isDamageType(value: FormDataEntryValue | null): value is DamageType {
  return typeof value === "string" && damageTypes.some((type) => type === value);
}

function localDateTimeValue() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function getStatusLabel(status: string, isFrench: boolean) {
  switch (status) {
    case "received":
      return isFrench ? "Reçu" : "Voaray";
    case "in_review":
    case "in_verification":
    case "under_verification":
      return isFrench ? "En vérification" : "Eo am-panamarinana";
    case "treated":
      return isFrench ? "Traité" : "Voakarakara";
    default:
      return status;
  }
}

export function DamageReportPage() {
  const { language } = useLanguage();
  const isFrench = language === "fr";
  const [photo, setPhoto] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<DamageReport | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess(null);

    if (photo && photo.size > 5 * 1024 * 1024) {
      setError(
        isFrench
          ? "La photo ne doit pas dépasser 5 Mo."
          : "Tsy tokony hihoatra ny 5 Mo ny sary.",
      );
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const reportedAt = String(formData.get("reported_at") ?? "");
    const damageType = formData.get("type");
    const reportDate = new Date(reportedAt);
    if (!isDamageType(damageType)) {
      setError(isFrench ? "Choisissez un type de dégâts valide." : "Misafidiana karazana fahasimbana mety.");
      return;
    }
    if (!reportedAt || Number.isNaN(reportDate.getTime())) {
      setError(isFrench ? "Indiquez une date valide." : "Ampidiro ny daty marina.");
      return;
    }
    setIsSubmitting(true);

    try {
      const report = await createDamageReport({
        type: damageType,
        description: String(formData.get("description") ?? "").trim(),
        approximate_location: String(formData.get("approximate_location") ?? "").trim(),
        reported_at: reportDate.toISOString(),
        photo,
      });
      setSuccess(report);
      setPhoto(null);
      form.reset();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, language));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-7">
        <p className="text-sm font-bold uppercase tracking-wider text-orange-600">Mifanampy</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">
          {isFrench ? "Signaler des dégâts" : "Mitatitra fahasimbana"}
        </h1>
        <p className="mt-2 text-slate-600">
          {isFrench
            ? "Décrivez les dégâts observés et leur emplacement approximatif. Ne partagez pas d’informations personnelles inutiles."
            : "Farito ny fahasimbana hitanao sy ny toerana manodidina azy. Aza mizara vaovao manokana tsy ilaina."}
        </p>
      </header>

      <Card className="p-6 sm:p-8">
        {error && <Alert variant="error" className="mb-5">{error}</Alert>}
        {success && (
          <Alert variant="success" className="mb-5">
            {isFrench ? "Signalement envoyé. Numéro : " : "Nalefa ny tatitra. Laharana: "}
            {success.id} — {getStatusLabel(success.status, isFrench)}
          </Alert>
        )}

        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">
              {isFrench ? "Type de dégâts" : "Karazana fahasimbana"}
            </span>
            <select
              name="type"
              required
              defaultValue=""
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="" disabled>{isFrench ? "Choisir une catégorie" : "Misafidiana sokajy"}</option>
              {damageTypes.map((type) => (
                <option key={type} value={type}>{typeLabels[language][type]}</option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">
              {isFrench ? "Description" : "Mombamomba"}
            </span>
            <textarea
              name="description"
              rows={4}
              maxLength={2000}
              required
              className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <Input
            name="approximate_location"
            label={isFrench ? "Localisation approximative" : "Toerana manodidina"}
            placeholder={isFrench ? "Ex. quartier ou commune" : "Ohatra: fokontany na kaominina"}
            maxLength={255}
            required
          />
          <Input
            name="reported_at"
            label={isFrench ? "Date et heure observées" : "Daty sy ora nahitana"}
            type="datetime-local"
            max={localDateTimeValue()}
            defaultValue={localDateTimeValue()}
            required
          />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">
              {isFrench ? "Photo (facultative, 5 Mo maximum)" : "Sary (tsy voatery, 5 Mo farany ambony)"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
              className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-sky-50 file:px-3 file:py-2 file:font-semibold file:text-blue-900 hover:file:bg-sky-100"
            />
            <span className="block text-xs leading-5 text-slate-500">
              {isFrench
                ? "Évitez les photos montrant des visages ou des informations privées."
                : "Aza mampiditra sary ahitana tarehy na vaovao manokana."}
            </span>
          </label>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? isFrench ? "Envoi…" : "Alefa…"
              : isFrench ? "Envoyer le signalement" : "Alefaso ny tatitra"}
          </Button>
        </form>

        <p className="mt-6 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
          {isFrench
            ? "Ce signalement ne constitue pas une demande de secours et ne remplace pas les canaux officiels."
            : "Tsy fangatahana vonjy ity tatitra ity ary tsy misolo ny laharana ofisialy."}
        </p>
      </Card>
      <Link to="/signalements" className="mt-5 inline-block text-sm font-semibold text-blue-900 underline">
        {isFrench ? "Consulter l’historique de mes signalements" : "Jereo ny tantaran’ny tatitra"}
      </Link>
    </div>
  );
}

export function DamageReportHistoryPage() {
  const { language } = useLanguage();
  const isFrench = language === "fr";
  const [reports, setReports] = useState<DamageReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getDamageReports()
      .then((savedReports) => {
        if (active) {
          setReports(savedReports);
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

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-orange-600">Mifanampy</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">
            {isFrench ? "Historique des signalements" : "Tantaran’ny tatitra"}
          </h1>
          <p className="mt-2 text-slate-600">
            {isFrench ? "Consultez les signalements envoyés depuis votre compte." : "Jereo ny tatitra nalefa avy amin’ny kaontinao."}
          </p>
        </div>
        <Button asChild>
          <Link to="/signalement">{isFrench ? "Nouveau signalement" : "Tatitra vaovao"}</Link>
        </Button>
      </header>

      {error && <Alert variant="error" className="mb-5">{error}</Alert>}
      {isLoading ? (
        <p className="py-12 text-center text-sm text-slate-600" role="status">
          {isFrench ? "Chargement des signalements…" : "Ampidirina ny tatitra…"}
        </p>
      ) : reports.length === 0 && !error ? (
        <Card className="p-6 text-sm text-slate-600">
          {isFrench ? "Aucun signalement enregistré pour le moment." : "Tsy mbola misy tatitra voatahiry."}
        </Card>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <Card key={report.id} className="p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <p className="font-semibold text-slate-900">
                    {typeLabels[language][report.type] ?? report.type} · #{report.id}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(report.reported_at).toLocaleString(isFrench ? "fr-FR" : "mg-MG")}
                  </p>
                </div>
                <span className="w-fit rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-blue-900">
                  {getStatusLabel(report.status, isFrench)}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-700">{report.description}</p>
              <p className="mt-2 text-sm text-slate-600">
                {isFrench ? "Lieu approximatif : " : "Toerana manodidina: "}
                {report.approximate_location}
              </p>
              {report.photo_attached && (
                <p className="mt-2 text-xs text-slate-500">
                  {isFrench ? "Une photo est jointe au signalement." : "Misy sary miaraka amin’ny tatitra."}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
