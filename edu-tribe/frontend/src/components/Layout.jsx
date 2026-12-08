import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import { Bell, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Layout() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { pathname } = useLocation();

  const pageLabels = {
    "/": "Dashboard",
    "/courses": "My Learning",
    "/library": "Study Materials",
    "/quizzes": "Practice Tests",
    "/tutor": "AI Smart Tutor",
    "/exams": "Exam Centre"
  };
  const currentPage = Object.entries(pageLabels).find(([path]) =>
    path === "/" ? pathname === "/" : pathname.startsWith(path)
  )?.[1] || "Dashboard";

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark">E</span> EDU TRIBE
          </div>
          <div className="crumb">
            {t("Learning space")} <span>/</span> <b>{t(currentPage)}</b>
          </div>
          <div className="top-actions">
            <div className="search-mini">
              <Search size={16} />
              <span>{t("Search anything...")}</span>
              <kbd>⌘ K</kbd>
            </div>
            <LanguageSwitcher />
            <button
              className="icon-button notification"
              aria-label={t("Notifications")}
            >
              <Bell size={18} />
              <i />
            </button>
            <div className="top-avatar">
              {user?.name?.[0]?.toUpperCase() || "S"}
            </div>
          </div>
        </header>
        <div className="page-wrap"><Outlet /></div>
        <footer>
          © 2026 EDU TRIBE <span>{t("One Platform. Unlimited Learning.")}</span>
        </footer>
      </main>
    </div>
  );
}
