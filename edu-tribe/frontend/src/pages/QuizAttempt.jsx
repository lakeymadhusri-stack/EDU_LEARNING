
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle, Clock, Send } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

export default function QuizAttempt() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remaining, setRemaining] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const submittedRef = useRef(false);

  // Load quiz questions
  useEffect(() => {
    let active = true;

    const loadQuiz = async () => {
      try {
        const response = await api.get(`/quizzes/${quizId}`);

        if (active) {
          setQuiz(response.data);
          setRemaining(
            Math.max(1, response.data.durationMinutes || 15) * 60
          );
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Could not load quiz."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadQuiz();

    return () => {
      active = false;
    };
  }, [quizId]);

  // Countdown timer
  useEffect(() => {
    if (
      remaining === null ||
      remaining <= 0 ||
      result ||
      submitting
    ) {
      return;
    }

    const timer = setInterval(() => {
      setRemaining(previous => Math.max(0, previous - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [remaining, result, submitting]);

  const submitQuiz = async () => {
    if (!quiz || submittedRef.current || result) return;

    submittedRef.current = true;
    setSubmitting(true);
    setMessage("");

    try {
      const answerList = quiz.questions.map(
        (_, index) => answers[index] ?? -1
      );

      const response = await api.post(
        `/quizzes/${quizId}/submit`,
        { answers: answerList }
      );

      setResult(response.data);
    } catch (err) {
      submittedRef.current = false;
      setMessage(
        err.response?.data?.message ||
        "Could not submit your quiz. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Automatically submit when time ends
  useEffect(() => {
    if (remaining === 0 && quiz && !result && !submitting) {
      submitQuiz();
    }
  }, [remaining, quiz, result, submitting]);

  const formatTime = seconds => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const isExam = quiz?.kind === "exam" || searchParams.get("source") === "exam";
  const returnPath = isExam ? "/exams" : "/quizzes";
  const defaultFeedback = result?.percentage >= 80
    ? t("Excellent work! Keep learning.")
    : result?.percentage >= 50
      ? t("Good effort! Practise a little more.")
      : t("Keep practising. Review the explanations and try again.");

  if (loading) {
    return (
      <div className="loading-screen">
        {t("Loading quiz questions...")}
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="notice">
        {t(error || "Quiz not found.")}
        <button
          className="primary-button"
          onClick={() => navigate(returnPath)}
        >
          {t(isExam ? "Back to exams" : "Back to quizzes")}
        </button>
      </div>
    );
  }

  // Result screen
  if (result) {
    return (
      <div>
        <button
          className="text-link"
          onClick={() => navigate(returnPath)}
        >
          <ArrowLeft size={16} /> {t(isExam ? "Back to exams" : "Back to quizzes")}
        </button>

        <section className="panel" style={{ marginTop: 20, padding: 24 }}>
          <CheckCircle size={42} />

          <span className="eyebrow">
            {t(isExam ? "EXAM SUBMITTED" : "QUIZ COMPLETED")}
          </span>
          <h1>{quiz.title}</h1>
          {isExam && (
            <p>
              {t("Student:")} <strong>{user?.name || t("Student")}</strong>
              {quiz.subject && ` · ${quiz.subject}`}
            </p>
          )}

          <h2>
            {t("Your marks:")} {result.score} / {result.total}
          </h2>

          <h2>{result.percentage}%</h2>

          <div className="quiz-feedback">
            <strong>{t("Feedback")}</strong>
            <p>{t(result.feedback || defaultFeedback)}</p>
          </div>
        </section>

        <section className="panel" style={{ marginTop: 20, padding: 24 }}>
          <h2>{t(isExam ? "Exam answer review" : "Answer explanations")}</h2>

          {result.explanations.map((item, index) => (
            <div
              key={index}
              style={{
                padding: 16,
                borderBottom: "1px solid #ddd"
              }}
            >
              <b>
                {index + 1}. {item.question}
              </b>

              <p>
                {t("Your answer:")}{" "}
                {answers[index] !== undefined && answers[index] >= 0
                  ? quiz.questions[index].options[answers[index]]
                  : t("Not answered")}
              </p>

              <p>
                {t("Correct answer:")} <b>{item.correctAnswer}</b>
              </p>

              <p>
                {answers[index] === undefined || answers[index] < 0
                  ? t("Not answered")
                  : item.isCorrect ? t("Correct") : t("Incorrect")}
              </p>

              {item.explanation && (
                <p>{t("Explanation:")} {item.explanation}</p>
              )}
            </div>
          ))}
        </section>
      </div>
    );
  }

  const question = quiz.questions[currentIndex];
  const totalQuestions = quiz.questions.length;

  return (
    <div>
      <button
        className="text-link"
        onClick={() => navigate(returnPath)}
      >
      <ArrowLeft size={16} /> {t(isExam ? "Back to exams" : "Back to quizzes")}
      </button>

      <div className="page-heading" style={{ marginTop: 20 }}>
        <div>
          <span className="eyebrow">
            {t(isExam ? "EXAM IN PROGRESS" : "QUIZ PRACTICE")}
          </span>
          <h1>{quiz.title}</h1>
          <p>
            {t("Question {current} of {total}", {
              current: currentIndex + 1,
              total: totalQuestions
            })}
          </p>
        </div>

        <div className="course-search">
          <Clock size={18} />
          <b>{formatTime(remaining ?? 0)}</b>
        </div>
      </div>

      {message && (
        <div className="notice">
          {t(message)}
          <button
            className="outline-button"
            onClick={submitQuiz}
            disabled={submitting}
          >
            {t("Try submitting again")}
          </button>
        </div>
      )}

      <section className="panel" style={{ padding: 24 }}>
        <div className="eyebrow">
          {t("QUESTION {current}", { current: currentIndex + 1 })}
        </div>

        <h2>{question.question}</h2>

        <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
          {question.options.map((option, optionIndex) => (
            <button
              type="button"
              key={optionIndex}
              className="outline-button"
              onClick={() =>
                setAnswers(previous => ({
                  ...previous,
                  [currentIndex]: optionIndex
                }))
              }
              style={{
                justifyContent: "flex-start",
                padding: 16,
                border: answers[currentIndex] === optionIndex
                  ? "2px solid #00aeba"
                  : "1px solid #ddd",
                background: answers[currentIndex] === optionIndex
                  ? "#e4f9fb"
                  : "transparent"
              }}
            >
              {String.fromCharCode(65 + optionIndex)}. {option}
            </button>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            marginTop: 24
          }}
        >
          <button
            className="outline-button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex(index => index - 1)}
          >
            <ArrowLeft size={16} /> {t("Previous")}
          </button>

          {currentIndex < totalQuestions - 1 ? (
            <button
              className="primary-button"
              onClick={() => setCurrentIndex(index => index + 1)}
            >
              {t("Next")} <ArrowRight size={16} />
            </button>
          ) : (
            <button
              className="primary-button"
              onClick={submitQuiz}
              disabled={submitting}
            >
              <Send size={16} />
              {submitting
                ? t("Submitting...")
                : t(isExam ? "Submit exam" : "Submit quiz")}
            </button>
          )}
        </div>
      </section>

      <section className="panel" style={{ marginTop: 20, padding: 20 }}>
        <b>{t("Question navigation")}</b>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
          {quiz.questions.map((_, index) => (
            <button
              key={index}
              className="outline-button"
              onClick={() => setCurrentIndex(index)}
              style={{
                minWidth: 42,
                background: currentIndex === index
                  ? "#eaf3e7"
                  : answers[index] !== undefined
                  ? "#f0f0f0"
                  : "transparent"
              }}
            >
              {index + 1}
              {answers[index] !== undefined ? " ✓" : ""}
            </button>
          ))}
        </div>

        <p>
          {t("Answered: {answered} / {total}", {
            answered: Object.keys(answers).length,
            total: totalQuestions
          })}
        </p>
      </section>
    </div>
  );
}
