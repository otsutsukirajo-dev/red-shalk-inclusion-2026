import axios from "axios";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { getFamilyProfile, saveFamilyProfile, type FamilyProfile } from "../aokaApi";
import { getApiErrorMessage } from "../api";
import { Alert } from "../components/common/alert";
import { Button } from "../components/common/button";
import { Card } from "../components/common/card";
import { useLanguage } from "../useLanguage";

const content = {
  fr: {
    title: "Mon plan de préparation",
    intro: "Une liste simple à adapter à la composition et aux besoins de votre foyer.",
    documents: "Documents importants",
    materials: "Matériel à préparer",
    save: "Enregistrer ma checklist",
    saving: "Enregistrement…",
    saved: "Checklist enregistrée dans votre profil familial.",
    missing: "Créez d’abord votre profil familial pour enregistrer le plan.",
    profile: "Compléter mon profil",
    offline: "La consultation hors connexion n’est pas activée pour le moment.",
    progress: "éléments cochés",
    items: [
      ["documents", "Rassembler les pièces et documents importants dans un contenant protégé."],
      ["contacts", "Noter les contacts utiles et le lieu de rassemblement choisi."],
      ["water-food", "Prévoir des réserves adaptées aux besoins du foyer."],
      ["first-aid", "Préparer une trousse de premiers soins et les traitements nécessaires."],
      ["light-radio", "Vérifier les moyens d’éclairage, les piles et les appareils de communication."],
      ["transport", "Prévoir comment rejoindre le lieu de rassemblement."],
      ["special-needs", "Prévoir les besoins particuliers renseignés dans le profil."],
    ],
  },
  mg: {
    title: "Ny drafitra fiomanako",
    intro: "Lisitra tsotra azo ampifanarahana amin’ny olona sy ny filàn’ny ankohonanao.",
    documents: "Taratasy sy antontan-taratasy ilaina",
    materials: "Fitaovana omanina",
    save: "Tehirizo ny lisitra",
    saving: "Tehirizina…",
    saved: "Voatahiry ao amin’ny mombamomba ny ankohonana ny lisitra.",
    missing: "Mamoròna aloha ny mombamomba ny ankohonana mba hitahirizana ny drafitra.",
    profile: "Fenoy ny mombamomba",
    offline: "Mbola tsy mandeha ny fijerena ity drafitra ity rehefa tsy misy internet.",
    progress: "zavatra voamarika",
    items: [
      ["documents", "Angony anaty fitoerana voaaro ny taratasy sy antontan-taratasy ilaina."],
      ["contacts", "Soraty ny olona hifandraisana sy ny toerana hivoriana."],
      ["water-food", "Manomàna tahiry mifanaraka amin’ny filàn’ny ankohonana."],
      ["first-aid", "Omano ny fitaovana vonjy taitra voalohany sy ny fanafody ilaina."],
      ["light-radio", "Hamarino ny fitaovana fanazavana, ny pila ary ny fitaovam-pifandraisana."],
      ["transport", "Eritrereto ny fomba hahatongavana any amin’ny toerana hivoriana."],
      ["special-needs", "Omano ny filàna manokana voasoratra ao amin’ny mombamomba."],
    ],
  },
} as const;

export function FamilyPlanPage() {
  const { language } = useLanguage();
  const copy = content[language];
  const [profile, setProfile] = useState<FamilyProfile | null>(null);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const items = useMemo(
    () => copy.items.filter(([key]) => key !== "special-needs" || Boolean(profile?.special_needs?.trim())),
    [copy.items, profile?.special_needs],
  );
  const documentItems = items.filter(([key]) => key === "documents" || key === "contacts");
  const materialItems = items.filter(([key]) => key !== "documents" && key !== "contacts");
  const completed = items.filter(([key]) => checklist[key]).length;
  const renderItems = (checklistItems: typeof items) => checklistItems.map(([key, label]) => (
    <label key={key} className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-slate-50">
      <input
        type="checkbox"
        checked={Boolean(checklist[key])}
        onChange={(event) => {
          setChecklist((current) => ({ ...current, [key]: event.target.checked }));
          setSuccess("");
        }}
        className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-900 focus:ring-blue-800"
      />
      <span className="text-sm leading-6 text-slate-700">{label}</span>
    </label>
  ));

  useEffect(() => {
    let active = true;

    getFamilyProfile()
      .then((savedProfile) => {
        if (active) {
          setProfile(savedProfile);
          setChecklist(savedProfile.checklist ?? {});
        }
      })
      .catch((requestError: unknown) => {
        if (!active) {
          return;
        }

        if (!(axios.isAxiosError(requestError) && requestError.response?.status === 404)) {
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

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) {
      return;
    }

    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const savedProfile = await saveFamilyProfile({ ...profile, checklist });
      setProfile(savedProfile);
      setChecklist(savedProfile.checklist ?? {});
      setSuccess(copy.saved);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, language));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-7">
        <p className="text-sm font-bold uppercase tracking-wider text-orange-600">Miomana</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">{copy.title}</h1>
        <p className="mt-2 text-slate-600">{copy.intro}</p>
      </header>

      {isLoading ? (
        <p className="py-12 text-center text-sm text-slate-600" role="status">
          {language === "fr" ? "Chargement du plan…" : "Ampidirina ny drafitra…"}
        </p>
      ) : !profile ? (
        <Card className="p-6">
          {error ? <Alert variant="error">{error}</Alert> : <p className="text-slate-700">{copy.missing}</p>}
          <Button asChild className="mt-5">
            <Link to="/profil-familial">{copy.profile}</Link>
          </Button>
        </Card>
      ) : (
        <form className="space-y-6" onSubmit={handleSave}>
          <p className="text-sm font-semibold text-blue-950">
            {completed}/{items.length} {copy.progress}
          </p>
          <Card className="p-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">{copy.documents}</h2>
            <div className="space-y-2">{renderItems(documentItems)}</div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">{copy.materials}</h2>
            <p className="mb-3 text-sm leading-6 text-slate-600">
              {language === "fr"
                ? "Adaptez cette liste à votre famille : eau et nourriture, soins et traitements nécessaires, éclairage, piles et moyens de communication."
                : "Ampifanaraho amin’ny ankohonanao ity lisitra ity: rano sy sakafo, fitaovana fitsaboana, fanazavana, pila ary fitaovam-pifandraisana."}
            </p>
            <div className="space-y-2">{renderItems(materialItems)}</div>
          </Card>

          {error && <Alert variant="error">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          <p className="text-xs leading-5 text-slate-500">{copy.offline}</p>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? copy.saving : copy.save}
          </Button>
        </form>
      )}
    </div>
  );
}
