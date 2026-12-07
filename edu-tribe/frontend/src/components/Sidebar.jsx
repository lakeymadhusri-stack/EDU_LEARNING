
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  BrainCircuit,
  ClipboardCheck,
  GraduationCap,
  LogOut,
  Sparkles
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const links = [
  ["/", LayoutDashboard, "Overview"],
  ["/courses", BookOpen, "My Learning"],
  ["/library", BookOpen, "Study Materials"],
  ["/quizzes", ClipboardCheck, "Practice Tests"],
  ["/tutor", BrainCircuit, "AI Smart Tutor"],
  ["/exams", GraduationCap, "Exam Centre"]
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  return (
    <aside className="sidebar">

      <div className="brand">
        <div className="brand-mark">E</div>

        <div>
          <b>EDU TRIBE</b>
          <small>{t("SMART LEARNING")}</small>
        </div>
      </div>

      <div className="side-label">
        {t("LEARNING SPACE")}
      </div>

      <nav>
        {links.map(([to, Icon, label]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            <Icon size={18} />

            <span>{t(label)}</span>

            {label === "AI Smart Tutor" && (
              <span className="new-pill">AI</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">

        <div className="help-card">
          <Sparkles size={18} />
          <b>{t("Keep growing")}</b>

          <p>
            {t("Small steps every day lead to big achievements.")}
          </p>
        </div>

        <div className="profile">

          <div className="avatar">
            {user?.name?.[0]?.toUpperCase() || "S"}
          </div>

          <div className="profile-text">
            <b>{user?.name || "Learner"}</b>
            <small>
              {t(user?.role === "admin" ? "Admin" : user?.role || "Student")}
            </small>
          </div>

          <button
            className="icon-button"
            title={t("Log out")}
            onClick={logout}
          >
            <LogOut size={17} />
          </button>

        </div>
      </div>

    </aside>
  );
}
