
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

import AdminStudyMaterials from "./AdminStudyMaterials";
import AdminSubjectsChapters from "./AdminSubjectsChapters";
import AdminExams from "./AdminExams";
import AdminWorkspace from "./AdminWorkspace";
import LanguageSwitcher from "../components/LanguageSwitcher";

import {
  LayoutDashboard,
  Users,
  BookOpen,
  FileText,
  Video,
  ClipboardList,
  BarChart3,
  Settings,
  LogOut,
  GraduationCap,
  ShieldCheck,
  Menu,
  X,
  Search,
  ChevronRight,
  ArrowUpRight,
  CircleHelp,
  Layers
} from "lucide-react";

// SIDEBAR MENU
const menuItems = [
  { id: "dashboard", title: "Dashboard", icon: LayoutDashboard },
  { id: "students", title: "Student Management", icon: Users },
  { id: "courses", title: "Course Management", icon: BookOpen },
  { id: "subjects", title: "Subjects & Chapters", icon: Layers },
  { id: "materials", title: "Study Materials", icon: FileText },
  { id: "videos", title: "Video Classes", icon: Video },
  { id: "quizzes", title: "Quiz Management", icon: ClipboardList },
  { id: "reports", title: "Student Reports", icon: BarChart3 },
  { id: "settings", title: "Platform Settings", icon: Settings }
];

// DASHBOARD STATISTICS
const statistics = [
  { title: "Total Students", key: "students", icon: Users },
  { title: "Total Courses", key: "courses", icon: BookOpen },
  { title: "Total Quizzes", key: "quizzes", icon: ClipboardList },
  { title: "Study Materials", key: "studyMaterials", icon: FileText }
];

// DASHBOARD MANAGEMENT CARDS
const managementItems = [
  {
    id: "students",
    title: "Student Management",
    description: "View and manage registered students.",
    icon: Users
  },
  {
    id: "courses",
    title: "Course Management",
    description: "Create, update and publish courses.",
    icon: BookOpen
  },
  {
    id: "subjects",
    title: "Subjects & Chapters",
    description: "Create subjects, chapters and syllabus topics.",
    icon: Layers
  },
  {
    id: "materials",
    title: "Study Materials",
    description: "Manage notes, textbooks and PDFs.",
    icon: FileText
  },
  {
    id: "videos",
    title: "Video Classes",
    description: "Manage chapter-wise video lessons.",
    icon: Video
  },
  {
    id: "quizzes",
    title: "Quiz Management",
    description: "Create subject exams and review student marks.",
    icon: ClipboardList
  },
  {
    id: "reports",
    title: "Student Reports",
    description: "Review student results and progress.",
    icon: BarChart3
  },
  {
    id: "settings",
    title: "Platform Settings",
    description: "Manage platform configuration.",
    icon: Settings
  }
];

// MODULE DESCRIPTIONS
export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    let active = true;

    api.get("/admin/stats")
      .then(({ data }) => {
        if (active) setStats(data);
      })
      .catch(() => {
        if (active) setStatsError("Unable to load platform statistics.");
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const activeItem = menuItems.find(
    (item) => item.id === activeMenu
  );

  // LOGOUT
  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  // SIDEBAR NAVIGATION
  const selectMenu = (id) => {
    setActiveMenu(id);
    setSidebarOpen(false);
  };

  return (
    <div className="admin-shell">

      {/* SIDEBAR */}
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>

        <div className="admin-brand">

          <div className="admin-brand-logo">
            <GraduationCap size={27} />
          </div>

          <div>
            <h2>EDU TRIBE</h2>
            <span>{t("SMART LEARNING")}</span>
          </div>

          <button
            className="admin-close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label={t("Close menu")}
          >
            <X size={20} />
          </button>

        </div>

        <div className="admin-sidebar-label">
          {t("MAIN MENU")}
        </div>

        <nav className="admin-navigation">

          {menuItems.map((item) => {
            const Icon = item.icon;
            const selected = activeMenu === item.id;

            return (
              <button
                key={item.id}
                className={`admin-nav-link ${selected ? "active" : ""}`}
                onClick={() => selectMenu(item.id)}
              >
                <Icon size={19} strokeWidth={2} />

                <span>{t(item.title)}</span>

                {selected && <ChevronRight size={16} />}
              </button>
            );
          })}

        </nav>

        {/* SIDEBAR BOTTOM */}
        <div className="admin-sidebar-bottom">

          <div className="admin-help-card">
            <CircleHelp size={21} />
            <strong>{t("Need assistance?")}</strong>
            <p>
              {t("Manage your learning platform from one place.")}
            </p>
          </div>

          <div className="admin-sidebar-profile">

            <div className="admin-avatar">
              {(user?.name || "A").charAt(0).toUpperCase()}
            </div>

            <div className="admin-profile-details">
              <strong>{user?.name || "Administrator"}</strong>
              <span>{t("Administrator")}</span>
            </div>

            <button
              className="admin-logout-icon"
              onClick={handleLogout}
              title={t("Log out")}
              aria-label={t("Log out")}
            >
              <LogOut size={18} />
            </button>

          </div>

        </div>

      </aside>

      {/* MOBILE SIDEBAR OVERLAY */}
      {sidebarOpen && (
        <button
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label={t("Close menu")}
        />
      )}

      {/* MAIN CONTENT */}
      <main className="admin-main">

        {/* TOPBAR */}
        <header className="admin-topbar">

          <div className="admin-topbar-left">

            <button
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label={t("Open menu")}
            >
              <Menu size={22} />
            </button>

            <div className="admin-breadcrumb">
              {t("Administration")}
              <ChevronRight size={15} />
              <strong>
                {t(activeItem?.title || "Dashboard")}
              </strong>
            </div>

          </div>

          <div className="admin-topbar-right">

            <LanguageSwitcher />

            <div className="admin-search">
              <Search size={17} />
              <span>{t("Admin workspace")}</span>
            </div>

            <div className="admin-top-profile">

              <div className="admin-top-avatar">
                {(user?.name || "A").charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{user?.name || "Admin"}</strong>
                <span>{t("Administrator")}</span>
              </div>

            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}
        <div className="admin-content">

          {/* SUBJECTS & CHAPTERS */}
          {activeMenu === "subjects" ? (

            <AdminSubjectsChapters />

          ) : (

            /* STUDY MATERIALS */
            activeMenu === "materials" ? (

              <AdminStudyMaterials />

            ) : (

              activeMenu === "quizzes" ? (

                <AdminExams />

              ) : (

              /* DASHBOARD */
              activeMenu === "dashboard" ? (

                <>

                  {/* WELCOME SECTION */}
                  <section className="admin-welcome">

                    <div>

                      <div className="admin-eyebrow">
                        <ShieldCheck size={15} />
                        {t("ADMINISTRATION")}
                      </div>

                      <h1>
                        {t("Welcome back, {name}!", {
                          name: user?.name || t("Admin")
                        })}
                      </h1>

                      <p>
                        {t("Manage students, courses and learning activities from your administration workspace.")}
                      </p>

                      <span className="admin-welcome-tag">
                        {t("One Platform. Unlimited Learning.")}
                      </span>

                    </div>

                    <div className="admin-welcome-illustration">
                      <GraduationCap
                        size={76}
                        strokeWidth={1.4}
                      />
                    </div>

                  </section>

                  {/* STATISTICS */}
                  <section className="admin-section">

                    <div className="admin-section-heading">

                      <div>
                        <span className="admin-section-kicker">
                          {t("PERFORMANCE")}
                        </span>

                        <h2>{t("Platform Overview")}</h2>

                        <p>
                          {statsLoading
                            ? t("Loading platform statistics...")
                            : statsError
                              ? t(statsError)
                              : t("Live counts from platform data.")}
                        </p>
                      </div>

                    </div>

                    <div className="admin-stats-grid">

                      {statistics.map((item) => {
                        const Icon = item.icon;

                        return (
                          <article
                            className="admin-stat-card"
                            key={item.title}
                          >

                            <div className="admin-stat-top">

                              <div className="admin-stat-icon">
                                <Icon size={23} />
                              </div>

                              <ArrowUpRight size={18} />

                            </div>

                            <h3>
                              {statsLoading ? "…" : stats?.[item.key] ?? "—"}
                            </h3>
                            <strong>{t(item.title)}</strong>

                            <p>{t("Live total")}</p>

                          </article>
                        );
                      })}

                    </div>

                  </section>

                  {/* MANAGEMENT MODULES */}
                  <section className="admin-section">

                    <div className="admin-section-heading">

                      <div>
                        <span className="admin-section-kicker">
                          {t("WORKSPACE")}
                        </span>

                        <h2>{t("Platform Management")}</h2>

                        <p>
                          {t("Select a module to open its management workspace.")}
                        </p>
                      </div>

                    </div>

                    <div className="admin-management-grid">

                      {managementItems.map((item) => {
                        const Icon = item.icon;

                        return (
                          <button
                            key={item.id}
                            className="admin-management-card"
                            onClick={() => selectMenu(item.id)}
                          >

                            <div className="admin-management-icon">
                              <Icon size={24} />
                            </div>

                            <div className="admin-management-text">
                              <h3>{t(item.title)}</h3>
                              <p>{t(item.description)}</p>
                            </div>

                            <ArrowUpRight
                              size={19}
                              className="admin-management-arrow"
                            />

                          </button>
                        );
                      })}

                    </div>

                  </section>

                </>

              ) : (

                <AdminWorkspace moduleId={activeMenu} />

              )

              )

            )

          )}

        </div>

        {/* FOOTER */}
        <footer className="admin-footer">

          <GraduationCap size={18} />

          <span>
            EDU TRIBE — {t("One Platform. Unlimited Learning.")}
          </span>

          <span>{t("Admin Workspace")}</span>

        </footer>

      </main>

    </div>
  );
}
