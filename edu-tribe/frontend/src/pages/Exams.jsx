import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle,
  ClipboardCheck,
  GraduationCap
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const pathways = [
  {
    name: "APPSC & TSPSC",
    desc: "State public service examinations",
    tag: "State services",
    color: "peach",
    path: "/exams/appsc-tspsc"
  },
  {
    name: "UPSC",
    desc: "Civil services preparation",
    tag: "National level",
    color: "mint",
    path: "/exams/upsc"
  },
  {
    name: "SSC & Railways",
    desc: "Staff selection and RRB exams",
    tag: "Central recruitment",
    color: "lavender",
    path: "/exams/ssc-railways"
  },
  {
    name: "Police Constable & SI",
    desc: "Uniformed services preparation",
    tag: "State recruitment",
    color: "yellow",
    path: "/exams/police"
  },
  {
    name: "NEET & JEE",
    desc: "Medical and engineering entrance",
    tag: "Entrance exams",
    color: "peach",
    path: "/exams/neet-jee"
  },
  {
    name: "TET & DSC",
    desc: "Teacher eligibility and recruitment",
    tag: "Teaching careers",
    color: "mint",
    path: "/exams/tet-dsc"
  }
];

const formatDate = (date, language) => new Date(date).toLocaleDateString(
  language === "te" ? "te-IN" : "en-US",
  {
  year: "numeric",
  month: "short",
  day: "numeric"
  }
);

export default function Exams() {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const [exams, setExams] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [subjectFilter, setSubjectFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [examError, setExamError] = useState("");
  const [attemptError, setAttemptError] = useState("");

  useEffect(() => {
    let active = true;

    const loadExams = async () => {
      const [examResult, attemptResult] = await Promise.allSettled([
        api.get("/quizzes/exams"),
        api.get("/quizzes/my-attempts")
      ]);

      if (!active) return;

      if (examResult.status === "fulfilled") {
        setExams(examResult.value.data);
      } else {
        setExamError(
          examResult.reason.response?.data?.message ||
          "Could not load available exams."
        );
      }

      if (attemptResult.status === "fulfilled") {
        setAttempts(attemptResult.value.data);
      } else {
        setAttemptError(
          attemptResult.reason.response?.data?.message ||
          "Could not load your previous exam results."
        );
      }

      setLoading(false);
    };

    loadExams();

    return () => {
      active = false;
    };
  }, [t]);

  const subjects = useMemo(
    () => [...new Set(exams.map((exam) => exam.subject).filter(Boolean))].sort(),
    [exams]
  );

  const filteredExams = useMemo(
    () => exams.filter((exam) => !subjectFilter || exam.subject === subjectFilter),
    [exams, subjectFilter]
  );

  const bestAttempts = useMemo(() => {
    const best = new Map();
    attempts.forEach((attempt) => {
      const previous = best.get(attempt.quizId);
      if (!previous || attempt.percentage > previous.percentage) {
        best.set(attempt.quizId, attempt);
      }
    });
    return best;
  }, [attempts]);

  return (
    <div className="exam-centre-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">{t("PREPARE WITH PURPOSE")}</span>
          <h1>{t("Exam centre")}</h1>
          <p>{t("Take subject-based exams, submit your answers, and review your marks and feedback.")}</p>
        </div>
      </div>

      <section className="exam-centre-section">
        <div className="exam-centre-heading">
          <div>
            <span className="eyebrow">{t("SUBJECT PRACTICE")}</span>
            <h2>{t("Available exams")}</h2>
            <p>{t("Each exam is linked to a course or subject.")}</p>
          </div>
          {subjects.length > 0 && (
            <label className="exam-subject-filter">
              <span>{t("Filter by subject")}</span>
              <select
                value={subjectFilter}
                onChange={(event) => setSubjectFilter(event.target.value)}
              >
                <option value="">{t("All subjects")}</option>
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </label>
          )}
        </div>

        {examError && <p className="notice" role="alert">{t(examError)}</p>}
        {loading ? (
          <div className="empty-state">{t("Loading available exams...")}</div>
        ) : filteredExams.length === 0 ? (
          <div className="empty-state">
            {t("No published subject exams yet. Your teacher or administrator can add exams from Quiz Management.")}
          </div>
        ) : (
          <div className="exam-grid">
            {filteredExams.map((exam) => {
              const best = bestAttempts.get(exam._id);
              return (
                <article className="exam-card subject-exam-card" key={exam._id}>
                  <div className="resource-icon lavender">
                    <ClipboardCheck size={23} />
                  </div>
                  <small>{t(exam.examName || exam.classLevel || "Subject exam")}</small>
                  <h3>{exam.title}</h3>
                  <p className="subject-exam-subject">
                    <strong>{t(exam.subject)}</strong>
                    {exam.classLevel && ` · ${t(exam.classLevel)}`}
                  </p>
                  <p className="subject-exam-meta">
                    {exam.questionCount} {t("questions")} · {exam.durationMinutes} {t("minutes")}
                  </p>
                  {best && (
                    <p className="subject-exam-best">
                      {t("Best mark: {score}/{total} ({percentage}%)", {
                        score: best.score,
                        total: best.total,
                        percentage: best.percentage
                      })}
                    </p>
                  )}
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => navigate(`/quizzes/${exam._id}?source=exam`)}
                  >
                    {t(best ? "Retake exam" : "Start exam")}
                    <ArrowUpRight size={16} />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="exam-centre-section">
        <div className="exam-centre-heading">
          <div>
            <span className="eyebrow">{t("YOUR PERFORMANCE")}</span>
            <h2>{t("Your exam results")}</h2>
            <p>{t("Submitted marks and feedback for your previous attempts.")}</p>
          </div>
        </div>
        {attemptError && <p className="notice" role="alert">{t(attemptError)}</p>}
        {attempts.length === 0 ? (
          <div className="empty-state">{t("Your submitted exam marks will appear here.")}</div>
        ) : (
          <div className="exam-results-list">
            {attempts.map((attempt) => (
              <article className="exam-result-row" key={attempt.attemptId}>
                <CheckCircle size={21} />
                <div className="exam-result-info">
                  <strong>{attempt.title}</strong>
                  <span>{t(attempt.subject)}{attempt.classLevel ? ` · ${t(attempt.classLevel)}` : ""}</span>
                  <small>{formatDate(attempt.createdAt, language)}</small>
                  <p>{t(attempt.feedback || "Review your answers and keep practising.")}</p>
                </div>
                <b className="exam-result-mark">
                  {attempt.score}/{attempt.total}
                  <small>{attempt.percentage}%</small>
                </b>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="exam-centre-section">
        <div className="exam-centre-heading">
          <div>
            <span className="eyebrow">{t("EXAM PATHWAYS")}</span>
            <h2>{t("Explore preparation areas")}</h2>
          </div>
        </div>
        <div className="exam-grid">
          {pathways.map((pathway) => (
            <article className="exam-card" key={pathway.name}>
              <div className={`resource-icon ${pathway.color}`}>
                <GraduationCap size={23} />
              </div>
              <small>{t(pathway.tag)}</small>
              <h3>{pathway.name}</h3>
              <p>{t(pathway.desc)}</p>
              <Link to={pathway.path}>
              {t("Explore preparation")} <ArrowUpRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <div id="exam-info" className="notice">
        <CalendarDays size={18} />
        {t("Official exam notifications, eligibility, dates, and application links should be verified against the relevant recruitment website.")}
      </div>
    </div>
  );
}
