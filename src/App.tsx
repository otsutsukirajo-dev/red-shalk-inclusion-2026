import { BrowserRouter, Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
import "./App.css";
import { Alert } from "./components/common/alert";
import { AppLayout } from "./components/layout/applayout";
import { AuthProvider } from "./AuthProvider";
import { LanguageProvider } from "./LanguageProvider";
import { useAuth } from "./useAuth";
import { About } from "./pages/about";
import { Contact } from "./pages/contact";
import { Dashboard } from "./pages/dashboard";
import { Page404 } from "./pages/404";
import { HomePage } from "./pages/home";
import { Login } from "./pages/login";
import { Register } from "./pages/register";
import { FamilyPlanPage } from "./pages/family-plan";
import { FamilyProfilePage } from "./pages/family-profile";
import { DamageReportHistoryPage, DamageReportPage } from "./pages/damage-reports";
import { SafetyConfirmationPage, SafetyPage } from "./pages/safety";
import { useLanguage } from "./useLanguage";
import { AdminLayout } from "./components/layout/admin-layout";
import {
  AdminDashboardPage,
  AdminDamageReportDetailPage,
  AdminDamageReportsPage,
} from "./pages/admin";

function RequireAuth() {
  const { user, isLoading, authError } = useAuth();
  const { language } = useLanguage();

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status">
        <span className="text-sm text-slate-600">
          {language === "fr" ? "Chargement de votre session…" : "Ampidirina ny kaontinao…"}
        </span>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <Alert variant="error">{authError}</Alert>
        <Link to="/connexion" className="mt-4 inline-block text-sm font-semibold text-blue-900 underline">
          {language === "fr" ? "Revenir à la connexion" : "Hiverina hiditra"}
        </Link>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/connexion" replace />;
  }

  return <Outlet />;
}

function RequireAdmin() {
  const { user } = useAuth();

  if (!user?.is_admin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<HomePage />} />
              <Route path="a-propos" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="connexion" element={<Login />} />
              <Route path="inscription" element={<Register />} />
              <Route path="confirmation-securite" element={<SafetyConfirmationPage />} />
              <Route element={<RequireAuth />}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="profil-familial" element={<FamilyProfilePage />} />
                <Route path="plan-preparation" element={<FamilyPlanPage />} />
                <Route path="securite" element={<SafetyPage />} />
                <Route path="signalement" element={<DamageReportPage />} />
                <Route path="signalements" element={<DamageReportHistoryPage />} />
                <Route element={<RequireAdmin />}>
                  <Route path="admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="signalements" element={<AdminDamageReportsPage />} />
                    <Route path="signalements/:reportId" element={<AdminDamageReportDetailPage />} />
                  </Route>
                </Route>
              </Route>
              <Route path="*" element={<Page404 />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
