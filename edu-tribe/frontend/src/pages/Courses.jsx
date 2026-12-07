
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowUpRight, BookOpen } from "lucide-react";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const colors = ["mint", "peach", "lavender", "yellow"];

export default function Courses() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/courses")
      .then(r => setCourses(r.data))
      .catch(() =>
        setError("Could not load courses. Check that the backend and MongoDB are running.")
      );
  }, []);

  const filtered = courses.filter(c =>
    `${c.title} ${c.subject} ${c.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">{t("GROW AT YOUR OWN PACE")}</span>
          <h1>{t("Explore courses")}</h1>
          <p>{t("Curated learning paths for every curious mind.")}</p>
        </div>

        <div className="course-search">
          <Search size={17} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t("Find a course...")}
          />
        </div>
      </div>

      {error && <div className="notice">{t(error)}</div>}

      <div className="course-grid">
        {filtered.map((c, i) => (
          <article
            className="course-card"
            key={c._id}
            onClick={() => navigate(`/courses/${c._id}`)}
            onKeyDown={e => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate(`/courses/${c._id}`);
              }
            }}
            role="button"
            tabIndex={0}
            style={{ cursor: "pointer" }}
          >
            <div className={`course-cover ${colors[i % 4]}`}>
              <span>{t(c.category)}</span>
              <div className="cover-symbol">{c.subject?.[0] || "✦"}</div>
              <BookOpen size={22} />
            </div>

            <div className="course-body">
              <small>
                {t(c.classLevel || c.level)} ·{" "}
                {c.language === "both" ? t("Telugu + English") : t(c.language)}
              </small>

              <h3>{c.title}</h3>
              <p>{c.description}</p>

              <div className="course-foot">
                <span>✦ {c.instructor?.name || "EDU TRIBE"}</span>
                <button
                  title={t("Open course")}
                  onClick={e => {
                    e.stopPropagation();
                    navigate(`/courses/${c._id}`);
                  }}
                >
                  <ArrowUpRight size={17} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {!error && !filtered.length && (
        <div className="empty-state">
          {t("No courses found yet. Run npm run seed in the backend to add demo courses.")}
        </div>
      )}
    </div>
  );
}
