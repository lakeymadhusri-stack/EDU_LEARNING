
import { useEffect, useState } from "react";
import { ClipboardCheck, ArrowUpRight } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

export default function Quizzes() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useLanguage();

  const [courses, setCourses] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Load courses
  useEffect(() => {
    api.get("/courses")
      .then(response => {
        const courseList = response.data;
        setCourses(courseList);

        const courseFromUrl = searchParams.get("courseId");

        const validCourse = courseList.find(
          course => course._id === courseFromUrl
        );

        if (validCourse) {
          setSelected(validCourse._id);
        } else {
          setSelected("");
        }
      })
      .catch(() => {
        setMessage(t("Could not load courses. Start the backend."));
      });
  }, [searchParams, t]);

  // Load quizzes for selected course only
  useEffect(() => {
    if (!selected) {
      setQuizzes([]);
      return;
    }

    let active = true;

    const loadQuizzes = async () => {
      setLoading(true);
      setMessage("");

      try {
        const response = await api.get(
          `/quizzes/course/${selected}`
        );

        if (active) {
          setQuizzes(response.data);
        }
      } catch (error) {
        if (active) {
          setQuizzes([]);
          setMessage(
            error.response?.data?.message ||
            t("Could not load quizzes for this course.")
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadQuizzes();

    return () => {
      active = false;
    };
  }, [selected, t]);

  const openQuiz = (quiz) => {
    const source = quiz.kind === "exam" ? "?source=exam" : "";
    navigate(`/quizzes/${quiz._id}${source}`);
  };

  return (
    <div className="quiz-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            {t("PRACTICE MAKES PROGRESS")}
          </span>

          <h1>{t("Practice tests")}</h1>

          <p>
            {t("Test your understanding and learn from every attempt.")}
          </p>
        </div>

        <div className="course-search">
          <ClipboardCheck size={18} />
          {t("Quiz centre")}
        </div>
      </div>

      {message && (
        <div className="notice">{message}</div>
      )}

      <div className="panel quiz-panel">
        <label className="field-label">
          {t("Choose a course")}
        </label>

        <select
          className="select-field"
          value={selected}
          onChange={event => setSelected(event.target.value)}
        >
          <option value="">{t("Select a course")}</option>

          {courses.map(course => (
            <option
              value={course._id}
              key={course._id}
            >
              {course.title}
            </option>
          ))}
        </select>

        {!selected ? (
          <div className="empty-state">
            {t("Please select a course to see its quizzes.")}
          </div>
        ) : loading ? (
          <div className="empty-state">
            {t("Loading quizzes...")}
          </div>
        ) : quizzes.length > 0 ? (
          quizzes.map(quiz => (
            <div className="quiz-row" key={quiz._id}>
              <div className="resource-icon lavender">
                <ClipboardCheck />
              </div>

              <div className="quiz-row-info">
                <span className={`quiz-type-badge${quiz.kind === "exam" ? " exam" : ""}`}>
                  {t(quiz.kind === "exam" ? "Exam" : "Practice quiz")}
                </span>
                <b>{quiz.title}</b>

                <p>
                  {quiz.questionCount ??
                    quiz.questions?.length ??
                    0} {t("questions")} · {quiz.durationMinutes} {t("minutes")}
                </p>
              </div>

              <button
                type="button"
                className="outline-button"
                onClick={() => openQuiz(quiz)}
              >
                {t(quiz.kind === "exam" ? "Start exam" : "Start quiz")}
                <ArrowUpRight size={16} />
              </button>
            </div>
          ))
        ) : (
          <div className="empty-state">
            {t("No published quizzes for this course yet.")}
          </div>
        )}
      </div>
    </div>
  );
}
