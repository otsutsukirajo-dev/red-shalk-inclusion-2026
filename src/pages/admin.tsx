import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getAdminDamageReport,
  getAdminDamageReportPhoto,
  getAdminDamageReports,
  getAdminDamageSummary,
  updateAdminDamageReportStatus,
  type AdminDamageSummary,
  type DamageReport,
  type DamageStatus,
} from "../aokaApi";
import { getApiErrorMessage } from "../api";
import { Alert } from "../components/common/alert";
import { Button } from "../components/common/button";
import { Card } from "../components/common/card";
import { useLanguage } from "../useLanguage";

const statuses: DamageStatus[] = ["received", "in_verification", "treated"];
const categories = {
  housing: { fr: "Habitation", mg: "Trano" },
  road: { fr: "Route", mg: "Lalana" },
  school: { fr: "École", mg: "Sekoly" },
  infrastructure: { fr: "Infrastructure", mg: "Fotodrafitrasa" },
} as const;

function statusLabel(status: string, language: "fr" | "mg") {
  const labels = {
    received: { fr: "Reçu", mg: "Voaray" },
    in_verification: { fr: "En vérification", mg: "Eo am-panamarinana" },
    treated: { fr: "Traité", mg: "Voakarakara" },
  } as const;

  const label = Object.entries(labels).find(([key]) => key === status)?.[1];
  return label?.[language] ?? status;
}

function isDamageStatus(value: string): value is DamageStatus {
  return statuses.some((status) => status === value);
}

function AdminPageHeading({ title, description }: { title: string; description: string }) {
  return (
    <header className="mb-6">
      <p className="text-sm font-bold uppercase tracking-wider text-orange-600">Administration</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-950">{title}</h1>
      <p className="mt-2 text-slate-600">{description}</p>
    </header>
  );
}

export function AdminDashboardPage() {
  const { language } = useLanguage();
  const isFrench = language === "fr";
  const [summary, setSummary] = useState<AdminDamageSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getAdminDamageSummary()
      .then((data) => {
        if (active) {
          setSummary(data);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getApiErrorMessage(requestError, language));
        }
      });

    return () => {
      active = false;
    };
  }, [language]);

  const cards = summary
    ? [
        { label: isFrench ? "Tous les signalements" : "Tatitra rehetra", value: summary.total },
        { label: isFrench ? "Reçus" : "Voaray", value: summary.received },
        { label: isFrench ? "En vérification" : "Eo am-panamarinana", value: summary.in_verification },
        { label: isFrench ? "Traités" : "Voakarakara", value: summary.treated },
      ]
    : [];

  return (
    <div>
      <AdminPageHeading
        title={isFrench ? "Tableau de bord administrateur" : "Tabilao ankapoben’ny mpitantana"}
        description={isFrench ? "Suivi des signalements reçus par AOKA." : "Fanaraha-maso ny tatitra voarain’ny AOKA."}
      />
      {error && <Alert variant="error" className="mb-5">{error}</Alert>}
      {!summary && !error ? (
        <p role="status" className="py-8 text-sm text-slate-600">
          {isFrench ? "Chargement des indicateurs…" : "Ampidirina ny mari-pandrefesana…"}
        </p>
      ) : summary && (
        <>
          <section aria-label={isFrench ? "Indicateurs des signalements" : "Mari-pandrefesana ny tatitra"} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ label, value }) => (
              <Card key={label} className="p-5">
                <p className="text-sm text-slate-600">{label}</p>
                <p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
              </Card>
            ))}
          </section>
          <Button asChild className="mt-6">
            <Link to="/admin/signalements">
              {isFrench ? "Consulter les signalements" : "Jereo ny tatitra"}
            </Link>
          </Button>
        </>
      )}
    </div>
  );
}

export function AdminDamageReportsPage() {
  const { language } = useLanguage();
  const isFrench = language === "fr";
  const [reports, setReports] = useState<DamageReport[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getAdminDamageReports()
      .then((data) => {
        if (active) {
          setReports(data);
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
    <div>
      <AdminPageHeading
        title={isFrench ? "Tous les signalements" : "Ny tatitra rehetra"}
        description={isFrench ? "Consultez et ouvrez un signalement pour mettre à jour son statut." : "Jereo ary sokafy ny tatitra hanovana ny sata."}
      />
      {error && <Alert variant="error" className="mb-5">{error}</Alert>}
      {isLoading ? (
        <p role="status" className="py-8 text-sm text-slate-600">
          {isFrench ? "Chargement des signalements…" : "Ampidirina ny tatitra…"}
        </p>
      ) : reports.length === 0 ? (
        <Card className="p-5 text-sm text-slate-600">
          {isFrench ? "Aucun signalement n’a été reçu." : "Tsy mbola nisy tatitra voaray."}
        </Card>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <Card key={report.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-semibold text-slate-900">
                  {categories[report.type][language]} · #{report.id}
                </p>
                <p className="mt-1 truncate text-sm text-slate-600">{report.description}</p>
                <p className="mt-1 text-xs text-slate-500">{report.approximate_location}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-blue-900">
                  {statusLabel(report.status, language)}
                </span>
                <Button asChild variant="outline" size="sm">
                  <Link to={`/admin/signalements/${report.id}`}>
                    {isFrench ? "Détails" : "Antsipiriany"}
                  </Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminDamageReportDetailPage() {
  const { reportId } = useParams();
  const { language } = useLanguage();
  const isFrench = language === "fr";
  const [report, setReport] = useState<DamageReport | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<DamageStatus>("received");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    if (!reportId) {
      return () => {
        active = false;
      };
    }

    getAdminDamageReport(reportId)
      .then((data) => {
        if (active) {
          setReport(data);
          setStatus(data.status);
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
  }, [reportId, language]);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    if (!report?.photo_attached || !reportId) {
      return () => {
        active = false;
      };
    }

    getAdminDamageReportPhoto(reportId)
      .then((photo) => {
        objectUrl = URL.createObjectURL(photo);
        if (active) {
          setPhotoUrl(objectUrl);
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getApiErrorMessage(requestError, language));
        }
      });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [report?.photo_attached, reportId, language]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reportId) {
      return;
    }
    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const updatedReport = await updateAdminDamageReportStatus(reportId, status);
      setReport(updatedReport);
      setSuccess(isFrench ? "Statut mis à jour." : "Nohavaozina ny sata.");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, language));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <AdminPageHeading
        title={isFrench ? `Signalement #${reportId ?? ""}` : `Tatitra #${reportId ?? ""}`}
        description={isFrench ? "Détails et suivi du statut." : "Antsipiriany sy fanovana sata."}
      />
      {isLoading ? (
        <p role="status" className="py-8 text-sm text-slate-600">
          {isFrench ? "Chargement du signalement…" : "Ampidirina ny tatitra…"}
        </p>
      ) : error && !report ? (
        <Alert variant="error">{error}</Alert>
      ) : report && (
        <div className="space-y-5">
          {error && <Alert variant="error">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          <Card className="space-y-3 p-5">
            <p><span className="font-semibold">{isFrench ? "Catégorie : " : "Sokajy: "}</span>{categories[report.type][language]}</p>
            <p><span className="font-semibold">{isFrench ? "Lieu approximatif : " : "Toerana manodidina: "}</span>{report.approximate_location}</p>
            <p><span className="font-semibold">{isFrench ? "Date : " : "Daty: "}</span>{new Date(report.reported_at).toLocaleString(isFrench ? "fr-FR" : "mg-MG")}</p>
            <p className="whitespace-pre-wrap"><span className="font-semibold">{isFrench ? "Description : " : "Mombamomba: "}</span>{report.description}</p>
            <p><span className="font-semibold">{isFrench ? "Photo jointe : " : "Misy sary: "}</span>{report.photo_attached ? (isFrench ? "Oui" : "Eny") : (isFrench ? "Non" : "Tsia")}</p>
            {photoUrl && (
              <img
                src={photoUrl}
                alt={isFrench ? "Photo jointe au signalement" : "Sary miaraka amin’ny tatitra"}
                className="max-h-96 rounded-lg border border-slate-200 object-contain"
              />
            )}
          </Card>
          <Card className="p-5">
            <form className="flex flex-col gap-4 sm:flex-row sm:items-end" onSubmit={handleSubmit}>
              <label className="block flex-1 space-y-1.5">
                <span className="text-sm font-medium text-slate-700">{isFrench ? "Statut" : "Sata"}</span>
                <select
                  value={status}
                  onChange={(event) => {
                    if (isDamageStatus(event.target.value)) {
                      setStatus(event.target.value);
                    }
                  }}
                  className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {statuses.map((value) => (
                    <option key={value} value={value}>{statusLabel(value, language)}</option>
                  ))}
                </select>
              </label>
              <Button type="submit" disabled={isSaving}>
                {isSaving
                  ? isFrench ? "Enregistrement…" : "Tehirizina…"
                  : isFrench ? "Mettre à jour" : "Havaozy"}
              </Button>
            </form>
          </Card>
          <Button asChild variant="outline">
            <Link to="/admin/signalements">{isFrench ? "Retour à la liste" : "Hiverina amin’ny lisitra"}</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
