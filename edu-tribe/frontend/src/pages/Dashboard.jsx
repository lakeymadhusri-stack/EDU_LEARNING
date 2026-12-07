
import {
  ArrowUpRight,
  BookOpen,
  Clock3,
  Flame,
  Target,
  Play,
  Sparkles,
  ChevronRight
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const subjects = [
  {
    icon: "∑",
    name: "Mathematics",
    detail: "12 lessons · Class 8",
    color: "mint",
    progress: 68
  },
  {
    icon: "⚛",
    name: "General Science",
    detail: "8 lessons · Class 8",
    color: "peach",
    progress: 42
  },
  {
    icon: "文",
    name: "English",
    detail: "15 lessons · Class 8",
    color: "lavender",
    progress: 84
  }
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const openCourses = () => {
    navigate("/courses");
  };

  const openTutor = () => {
    navigate("/tutor");
  };

  return (
    <div className="dashboard">

      <section className="welcome-row">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            {t("YOUR LEARNING JOURNEY")}
          </div>

          <h1>
            {t("Good to see you, {name}", {
              name: user?.name?.split(" ")[0] || t("Learner")
            })}
            <span className="wave"> ✦</span>
          </h1>

          <p>
            {t("Every lesson is a step towards the future you imagine.")}
          </p>
        </div>

        <div className="date-chip">
          ✧ &nbsp; {t("Keep your curiosity alive")}
        </div>
      </section>

      <section className="hero-card">
        <div className="hero-content">
          <span className="hero-kicker">
            <Sparkles size={14} />
            {t("YOUR POTENTIAL, UNLOCKED")}
          </span>

          <h2>
            {t("Learn without")}<br />
            {t("limits")}<span>.</span>
          </h2>

          <p>
            {t("Explore new ideas, build real skills, and make your dreams possible — one day at a time.")}
          </p>

          <Link to="/courses" className="hero-button">
            {t("Explore learning")} <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="hero-art">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />

          <div className="book-illustration">
            <BookOpen size={72} strokeWidth={1.2} />
            <span>✦</span>
          </div>

          <div className="float-note note-one">
            {t("తెలుగు + English")}
          </div>

          <div className="float-note note-two">
            ✦ {t("Keep learning")}
          </div>

          <div className="tiny-star star-one">✳</div>
          <div className="tiny-star star-two">✦</div>
        </div>
      </section>

      <section className="stat-grid">

        <div className="stat-card">
          <div className="stat-icon mint-icon">
            <BookOpen size={19} />
          </div>
          <span>{t("Courses enrolled")}</span>
          <strong>04</strong>
          <small>{t("Keep exploring")}</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon peach-icon">
            <Clock3 size={19} />
          </div>
          <span>{t("Learning time")}</span>
          <strong>12.5 <em>{t("hrs")}</em></strong>
          <small>{t("This month")}</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon lilac-icon">
            <Flame size={19} />
          </div>
          <span>{t("Day streak")}</span>
          <strong>07 <em>{t("days")}</em></strong>
          <small>{t("You're on a roll!")}</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon yellow-icon">
            <Target size={19} />
          </div>
          <span>{t("Learning goal")}</span>
          <strong>75<em>%</em></strong>
          <small>{t("Monthly progress")}</small>
        </div>

      </section>

      <div className="content-grid">

        <section className="panel subjects-panel">

          <div className="panel-heading">
            <div>
              <span className="eyebrow">
                {t("PICK UP WHERE YOU LEFT")}
              </span>
              <h3>{t("Your learning path")}</h3>
            </div>

            <Link to="/courses" className="text-link">
              {t("All courses")} <ChevronRight size={16} />
            </Link>
          </div>

          <div className="subject-list">

            {subjects.map((s) => (
              <div
                className="subject-row"
                key={s.name}
                onClick={openCourses}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openCourses();
                  }
                }}
                style={{ cursor: "pointer" }}
              >

                <div className={`subject-icon ${s.color}`}>
                  {s.icon}
                </div>

                <div className="subject-info">
                  <b>{t(s.name)}</b>
                  <small>{t(s.detail)}</small>

                  <div className="progress-track">
                    <i style={{ width: `${s.progress}%` }} />
                  </div>
                </div>

                <strong className="progress-value">
                  {s.progress}%
                </strong>

                <button
                  className="play-button"
                  type="button"
                  aria-label={t("Explore {subject}", { subject: t(s.name) })}
                  onClick={(e) => {
                    e.stopPropagation();
                    openCourses();
                  }}
                >
                  <Play size={15} fill="currentColor" />
                </button>

              </div>
            ))}

          </div>
        </section>

        <section className="panel goal-panel">

          <div className="panel-heading">
            <div>
              <span className="eyebrow">
                {t("YOUR CONSISTENCY")}
              </span>
              <h3>{t("Weekly goal")}</h3>
            </div>

            <span className="goal-badge">
              {t("THIS WEEK")}
            </span>
          </div>

          <div className="goal-number">
            4.5 <small>/ 7 hrs</small>
          </div>

          <p className="muted">
            {t("You're building a beautiful habit.")}
          </p>

          <div className="week-bars">
            {[
              ["M", 48],
              ["T", 76],
              ["W", 58],
              ["T", 92],
              ["F", 36],
              ["S", 0],
              ["S", 0]
            ].map(([d, v], i) => (
              <div className="day-bar" key={i}>
                <div className="bar-bg">
                  <i style={{ height: `${v}%` }} />
                </div>
                <small>{d}</small>
              </div>
            ))}
          </div>

          <div className="goal-foot">
            <span><i /> {t("4 days active")}</span>
            <b>{t("64% complete")}</b>
          </div>

        </section>
      </div>

      <section className="bottom-banner">

        <div className="banner-spark">✦</div>

        <div>
          <b>
            {t("A question is the beginning of discovery.")}
          </b>
          <p>
            {t("Meet your AI Smart Tutor and make your toughest topics feel simple.")}
          </p>
        </div>

        <Link to="/tutor">
          {t("Ask a question")} <ArrowUpRight size={16} />
        </Link>

      </section>

    </div>
  );
}
