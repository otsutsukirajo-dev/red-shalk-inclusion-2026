import { api } from "./api";

export interface FamilyProfile {
  id?: number;
  family_name: string;
  member_count: number;
  special_needs: string | null;
  gathering_place: string | null;
  trusted_contact_name: string | null;
  trusted_contact_phone: string | null;
  checklist?: Record<string, boolean> | null;
}

export interface SafetyConfirmation {
  id: number;
  member_name: string;
  message: string | null;
  confirmed_at: string;
}

export interface SafetyLink {
  id: number;
  expires_at: string;
  confirmations: SafetyConfirmation[];
}

export interface CreatedSafetyLink {
  id: number;
  confirmation_token: string;
  expires_at: string;
}

export type DamageType = "housing" | "road" | "school" | "infrastructure";
export type DamageStatus = "received" | "in_verification" | "treated";

export interface DamageReport {
  id: number;
  type: DamageType;
  description: string;
  approximate_location: string;
  reported_at: string;
  status: DamageStatus;
  photo_attached: boolean;
}

export interface AdminDamageSummary {
  total: number;
  received: number;
  in_verification: number;
  treated: number;
}

interface ApiData<T> {
  data: T;
}

interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}

export async function getFamilyProfile() {
  const { data } = await api.get<ApiData<FamilyProfile>>("/family-profile");
  return data.data;
}

export async function saveFamilyProfile(profile: FamilyProfile) {
  const { data } = await api.put<ApiData<FamilyProfile>>("/family-profile", profile);
  return data.data;
}

export async function getSafetyLinks() {
  const { data } = await api.get<PaginatedResponse<SafetyLink>>("/safety-links");
  return data.data;
}

export async function createSafetyLink() {
  const { data } = await api.post<CreatedSafetyLink>("/safety-links");
  return data;
}

export async function confirmSafety(input: {
  token: string;
  member_name: string;
  message?: string;
}) {
  const { data } = await api.post<{ message: string; confirmed_at: string }>(
    "/safety-confirmations",
    input,
  );
  return data;
}

export async function createDamageReport(input: {
  type: DamageType;
  description: string;
  approximate_location: string;
  reported_at: string;
  photo: File | null;
}) {
  const formData = new FormData();
  formData.append("type", input.type);
  formData.append("description", input.description);
  formData.append("approximate_location", input.approximate_location);
  formData.append("reported_at", input.reported_at);

  if (input.photo) {
    formData.append("photo", input.photo);
  }

  const { data } = await api.post<ApiData<DamageReport>>("/damage-reports", formData);
  return data.data;
}

export async function getDamageReports() {
  const { data } = await api.get<PaginatedResponse<DamageReport>>("/damage-reports");
  return data.data;
}

export async function getAdminDamageSummary() {
  const { data } = await api.get<AdminDamageSummary>("/admin/dashboard");
  return data;
}

export async function getAdminDamageReports() {
  const { data } = await api.get<PaginatedResponse<DamageReport>>("/admin/damage-reports");
  return data.data;
}

export async function getAdminDamageReport(id: string) {
  const { data } = await api.get<ApiData<DamageReport>>(`/admin/damage-reports/${id}`);
  return data.data;
}

export async function getAdminDamageReportPhoto(id: string) {
  const { data } = await api.get<Blob>(`/admin/damage-reports/${id}/photo`, {
    responseType: "blob",
  });
  return data;
}

export async function updateAdminDamageReportStatus(id: string, status: DamageStatus) {
  const { data } = await api.patch<ApiData<DamageReport>>(
    `/admin/damage-reports/${id}/status`,
    { status },
  );
  return data.data;
}
