import axios from "axios";
import { useEffect, useState, type FormEvent } from "react";
import { Alert } from "../components/common/alert";
import { Button } from "../components/common/button";
import { Card } from "../components/common/card";
import { Input } from "../components/forms/input";
import { getFamilyProfile, saveFamilyProfile, type FamilyProfile } from "../aokaApi";
import { getApiErrorMessage } from "../api";
import { useLanguage } from "../useLanguage";

const emptyProfile: FamilyProfile = {
  family_name: "",
  member_count: 1,
  special_needs: null,
  gathering_place: null,
  trusted_contact_name: null,
  trusted_contact_phone: null,
  checklist: {},
};

const content = {
  fr: {
    title: "Mon profil familial",
    intro: "Enregistrez les informations utiles à votre plan de préparation.",
    familyName: "Nom du foyer",
    members: "Nombre de membres",
    needs: "Besoins particuliers à prendre en compte",
    gathering: "Lieu de rassemblement prévu",
    contactName: "Nom du contact de confiance",
    contactPhone: "Téléphone du contact de confiance",
    save: "Enregistrer le profil",
    saving: "Enregistrement…",
    loaded: "Profil familial enregistré.",
    newProfile: "Aucun profil n’est encore enregistré. Commencez par renseigner les informations du foyer.",
    notFound: "Aucun profil familial n’est encore enregistré.",
  },
  mg: {
    title: "Ny mombamomba ny ankohonako",
    intro: "Tehirizo ny vaovao ilaina amin’ny drafitra fiomanana.",
    familyName: "Anaran’ny ankohonana",
    members: "Isan’ny olona ao an-trano",
    needs: "Filàna manokana tokony horaisina",
    gathering: "Toerana hivoriana",
    contactName: "Anaran’ny olona atokisana",
    contactPhone: "Laharan-telefaonin’ny olona atokisana",
    save: "Tehirizo ny mombamomba",
    saving: "Tehirizina…",
    loaded: "Voatahiry ny mombamomba ny ankohonana.",
    newProfile: "Mbola tsy misy mombamomba voatahiry. Fenoy aloha ny mombamomba ny ankohonana.",
    notFound: "Mbola tsy misy mombamomba ny ankohonana voatahiry.",
  },
} as const;

export function FamilyProfilePage() {
  const { language } = useLanguage();
  const copy = content[language];
  const [profile, setProfile] = useState<FamilyProfile>(emptyProfile);
  const [hasProfile, setHasProfile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    getFamilyProfile()
      .then((savedProfile) => {
        if (active) {
          setProfile(savedProfile);
          setHasProfile(true);
        }
      })
      .catch((requestError: unknown) => {
        if (!active) {
          return;
        }

        if (axios.isAxiosError(requestError) && requestError.response?.status === 404) {
          setProfile(emptyProfile);
          setHasProfile(false);
          return;
        }

        setError(getApiErrorMessage(requestError, language));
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSaving(true);

    const formData = new FormData(event.currentTarget);
    const updatedProfile: FamilyProfile = {
      ...profile,
      family_name: String(formData.get("family_name") ?? "").trim(),
      member_count: Number(formData.get("member_count")),
      special_needs: String(formData.get("special_needs") ?? "").trim() || null,
      gathering_place: String(formData.get("gathering_place") ?? "").trim() || null,
      trusted_contact_name: String(formData.get("trusted_contact_name") ?? "").trim() || null,
      trusted_contact_phone: String(formData.get("trusted_contact_phone") ?? "").trim() || null,
    };

    try {
      const savedProfile = await saveFamilyProfile(updatedProfile);
      setProfile(savedProfile);
      setHasProfile(true);
      setSuccess(copy.loaded);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, language));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-7">
        <p className="text-sm font-bold uppercase tracking-wider text-orange-600">Miomana</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">{copy.title}</h1>
        <p className="mt-2 text-slate-600">{copy.intro}</p>
      </header>

      {isLoading ? (
        <p className="py-12 text-center text-sm text-slate-600" role="status">
          {language === "fr" ? "Chargement du profil…" : "Ampidirina ny mombamomba…"}
        </p>
      ) : (
        <Card className="p-6 sm:p-8">
          {!hasProfile && <Alert variant="info" className="mb-5">{copy.newProfile}</Alert>}
          {error && <Alert variant="error" className="mb-5">{error}</Alert>}
          {success && <Alert variant="success" className="mb-5">{success}</Alert>}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              name="family_name"
              label={copy.familyName}
              defaultValue={profile.family_name}
              maxLength={120}
              required
            />
            <Input
              name="member_count"
              label={copy.members}
              type="number"
              min={1}
              max={50}
              defaultValue={profile.member_count}
              required
            />
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-slate-700">{copy.needs}</span>
              <textarea
                name="special_needs"
                rows={3}
                maxLength={2000}
                defaultValue={profile.special_needs ?? ""}
                className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <Input
              name="gathering_place"
              label={copy.gathering}
              defaultValue={profile.gathering_place ?? ""}
              maxLength={255}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                name="trusted_contact_name"
                label={copy.contactName}
                defaultValue={profile.trusted_contact_name ?? ""}
                maxLength={120}
              />
              <Input
                name="trusted_contact_phone"
                label={copy.contactPhone}
                type="tel"
                autoComplete="tel"
                defaultValue={profile.trusted_contact_phone ?? ""}
                maxLength={30}
              />
            </div>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? copy.saving : copy.save}
            </Button>
          </form>
        </Card>
      )}
      {!isLoading && !error && !hasProfile && (
        <p className="mt-4 text-xs leading-5 text-slate-500">{copy.notFound}</p>
      )}
    </div>
  );
}
