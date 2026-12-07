import { useEffect, useMemo, useState } from "react";
import { ClipboardCheck, Plus, RefreshCw, Save } from "lucide-react";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const createQuestion = () => ({
  question: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
  explanation: ""
});

const initialForm = {
  course: "",
  title: "",
  examName: "",
  durationMinutes: 30,
  published: true,
  questions: [createQuestion()]
};

const formatDate = (date, language) => new Date(date).toLocaleString(
  language === "te" ? "te-IN" : "en-US",
  {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit"
  }
);

export default function AdminExams() {
  const { language, t } = useLanguage();
  const [courses, setCourses] = useState([]);
  const [exams, setExams] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [attemptFilter, setAttemptFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedCourse = courses.find((course) => course._id === form.course);

  const filteredAttempts = useMemo(
    () => attempts.filter((attempt) => (
      !attemptFilter || attempt.quizId === attemptFilter
    )),
    [attempts, attemptFilter]
  );

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [courseResponse, examResponse, attemptResponse] = await Promise.all([
        api.get("/courses/admin/all"),
        api.get("/quizzes/admin/all"),
        api.get("/quizzes/admin/attempts")
      ]);
      setCourses(Array.isArray(courseResponse.data) ? courseResponse.data : []);
      setExams(Array.isArray(examResponse.data) ? examResponse.data : []);
      setAttempts(Array.isArray(attemptResponse.data) ? attemptResponse.data : []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Could not load exam management data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateQuestion = (index, updates) => {
    setForm((previous) => ({
      ...previous,
      questions: previous.questions.map((question, questionIndex) => (
        questionIndex === index ? { ...question, ...updates } : question
      ))
    }));
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    const options = [...form.questions[questionIndex].options];
    options[optionIndex] = value;
    updateQuestion(questionIndex, { options });
  };

  const submitExam = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.course) {
      setError("Select a course or subject for this exam.");
      return;
    }

    const questions = form.questions.map((question) => ({
      ...question,
      question: question.question.trim(),
      options: question.options.map((option) => option.trim()),
      explanation: question.explanation.trim()
    }));

    if (questions.some((question) => (
      !question.question ||
      question.options.some((option) => !option) ||
      question.options.length < 2
    ))) {
      setError("Complete each question and all four answer options.");
      return;
    }

    setSaving(true);

    try {
      await api.post("/quizzes", {
        course: form.course,
        title: form.title.trim(),
        examName: form.examName.trim(),
        subject: selectedCourse?.subject || selectedCourse?.title || "",
        classLevel: selectedCourse?.classLevel || "",
        kind: "exam",
        durationMinutes: Number(form.durationMinutes),
        published: form.published,
        questions
      });
      setForm({ ...initialForm, questions: [createQuestion()] });
      setSuccess("Exam created successfully.");
      await loadData();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Could not create the exam."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-exams-page">
      <section className="admin-section-heading">
        <div>
          <span className="admin-section-kicker">{t("ASSESSMENT WORKSPACE")}</span>
          <h2>{t("Exam Management")}</h2>
          <p>{t("Create class- and subject-linked exams, then review student marks and feedback.")}</p>
        </div>
        <button
          type="button"
          className="admin-exam-refresh"
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={16} /> {t("Refresh")}
        </button>
      </section>

      {error && <div className="notice" role="alert">{t(error)}</div>}
      {success && <div className="admin-exam-success" role="status">{t(success)}</div>}
      {!loading && courses.length === 0 && (
        <div className="notice">
          {t("Add a course or subject in Subjects & Chapters before creating an exam.")}
        </div>
      )}

      <form className="admin-exam-form" onSubmit={submitExam}>
        <div className="admin-exam-form-heading">
          <div className="admin-management-icon"><ClipboardCheck size={23} /></div>
          <div>
            <h3>{t("Create a subject exam")}</h3>
            <p>{t("Choose the course/subject and add the questions, answers, and review explanations.")}</p>
          </div>
        </div>

        <div className="admin-exam-fields">
          <label>
            {t("Course / subject")}
            <select
              required
              value={form.course}
              onChange={(event) => setForm((previous) => ({
                ...previous,
                course: event.target.value
              }))}
            >
              <option value="">{t("Select a course or subject")}</option>
              {courses.map((course) => (
                <option key={course._id} value={course._id}>
                  {course.classLevel ? `${t(course.classLevel)} · ` : ""}
                  {t(course.subject || course.title)}
                  {course.published === false ? ` (${t("Unpublished")})` : ""}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Exam title")}
            <input
              required
              maxLength={200}
              value={form.title}
              onChange={(event) => setForm((previous) => ({
                ...previous,
                title: event.target.value
              }))}
              placeholder={t("e.g. Class 8 Mathematics - Unit 1")}
            />
          </label>
          <label>
            {t("Exam category (optional)")}
            <input
              maxLength={120}
              value={form.examName}
              onChange={(event) => setForm((previous) => ({
                ...previous,
                examName: event.target.value
              }))}
              placeholder={t("e.g. Monthly assessment")}
            />
          </label>
          <label>
            {t("Duration (minutes)")}
            <input
              required
              type="number"
              min="1"
              max="360"
              value={form.durationMinutes}
              onChange={(event) => setForm((previous) => ({
                ...previous,
                durationMinutes: event.target.value
              }))}
            />
          </label>
        </div>

        {selectedCourse && (
          <p className="admin-exam-course-note">
            {t("This exam will be listed for")} <strong>{t(selectedCourse.subject || selectedCourse.title)}</strong>
            {selectedCourse.classLevel ? ` · ${t(selectedCourse.classLevel)}` : ""}.
          </p>
        )}

        <div className="admin-exam-questions-heading">
          <h3>{t("Questions ({count})", { count: form.questions.length })}</h3>
          <button
            type="button"
            className="outline-button"
            disabled={form.questions.length >= 100}
            onClick={() => setForm((previous) => ({
              ...previous,
              questions: [...previous.questions, createQuestion()]
            }))}
          >
            <Plus size={16} /> {t("Add question")}
          </button>
        </div>

        <div className="admin-exam-question-list">
          {form.questions.map((question, questionIndex) => (
            <fieldset className="admin-exam-question" key={questionIndex}>
              <legend>{t("Question {number}", { number: questionIndex + 1 })}</legend>
              {form.questions.length > 1 && (
                <button
                  type="button"
                  className="admin-exam-remove"
                  onClick={() => setForm((previous) => ({
                    ...previous,
                    questions: previous.questions.filter((_, index) => index !== questionIndex)
                  }))}
                >
                  {t("Remove")}
                </button>
              )}
              <label>
                {t("Question text")}
                <textarea
                  required
                  rows="2"
                  value={question.question}
                  onChange={(event) => updateQuestion(questionIndex, {
                    question: event.target.value
                  })}
                  placeholder={t("Write the question")}
                />
              </label>
              <div className="admin-exam-options">
                {question.options.map((option, optionIndex) => (
                  <label key={optionIndex}>
                    {t(`Option ${String.fromCharCode(65 + optionIndex)}`)}
                    <input
                      required
                      value={option}
                      onChange={(event) => updateOption(questionIndex, optionIndex, event.target.value)}
                      placeholder={t(`Answer option ${optionIndex + 1}`)}
                    />
                  </label>
                ))}
              </div>
              <div className="admin-exam-fields admin-exam-question-bottom">
                <label>
                  {t("Correct answer")}
                  <select
                    value={question.correctAnswer}
                    onChange={(event) => updateQuestion(questionIndex, {
                      correctAnswer: Number(event.target.value)
                    })}
                  >
                    {question.options.map((_, optionIndex) => (
                      <option key={optionIndex} value={optionIndex}>
                        {t(`Option ${String.fromCharCode(65 + optionIndex)}`)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("Explanation shown after submission")}
                  <input
                    value={question.explanation}
                    onChange={(event) => updateQuestion(questionIndex, {
                      explanation: event.target.value
                    })}
                    placeholder={t("Explain why this answer is correct")}
                  />
                </label>
              </div>
            </fieldset>
          ))}
        </div>

        <div className="admin-exam-submit-row">
          <label className="admin-exam-publish">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) => setForm((previous) => ({
                ...previous,
                published: event.target.checked
              }))}
            />
            {t("Publish for students immediately")}
          </label>
          <button
            className="primary-button"
            type="submit"
            disabled={saving || loading || !courses.length}
          >
            <Save size={17} /> {saving ? t("Saving exam...") : t("Create exam")}
          </button>
        </div>
      </form>

      <section className="admin-exam-report">
        <div className="admin-exam-report-heading">
          <div>
            <span className="admin-section-kicker">{t("STUDENT PERFORMANCE")}</span>
            <h3>{t("Submitted exam marks")}</h3>
            <p>{t("Marks and feedback are saved for every student submission.")}</p>
          </div>
          <label>
            {t("Filter by exam")}
            <select
              value={attemptFilter}
              onChange={(event) => setAttemptFilter(event.target.value)}
            >
              <option value="">{t("All exams")}</option>
              {exams.map((exam) => (
                <option key={exam._id} value={exam._id}>{exam.title}</option>
              ))}
            </select>
          </label>
        </div>

        {loading ? (
          <div className="empty-state">{t("Loading exam results...")}</div>
        ) : filteredAttempts.length === 0 ? (
          <div className="empty-state">{t("Student marks will appear here after an exam is submitted.")}</div>
        ) : (
          <div className="admin-exam-table-wrap">
            <table className="admin-exam-table">
              <thead>
                <tr>
                  <th>{t("Student")}</th>
                  <th>{t("Exam / subject")}</th>
                  <th>{t("Marks")}</th>
                  <th>{t("Feedback")}</th>
                  <th>{t("Submitted")}</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttempts.map((attempt) => (
                  <tr key={attempt.attemptId}>
                    <td>
                      <strong>{attempt.studentName}</strong>
                      <small>{attempt.studentEmail}</small>
                      {attempt.studentClass && <small>{attempt.studentClass}</small>}
                    </td>
                    <td>
                      <strong>{attempt.examTitle}</strong>
                      <small>{t(attempt.subject)}</small>
                    </td>
                    <td>
                      <strong>{attempt.score}/{attempt.total}</strong>
                      <small>{attempt.percentage}%</small>
                    </td>
                    <td>{t(attempt.feedback || "No feedback recorded")}</td>
                    <td>{formatDate(attempt.createdAt, language)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-exam-list">
        <div className="admin-exam-report-heading">
          <div>
            <span className="admin-section-kicker">{t("EXAM LIBRARY")}</span>
            <h3>{t("Created exams")}</h3>
          </div>
        </div>
        {exams.length === 0 ? (
          <div className="empty-state">{t("No exams created yet.")}</div>
        ) : (
          <div className="admin-created-exams">
            {exams.map((exam) => (
              <article key={exam._id}>
                <div>
                  <strong>{exam.title}</strong>
                  <span>{t(exam.subject)}{exam.classLevel ? ` · ${t(exam.classLevel)}` : ""}</span>
                </div>
                <span>{exam.questionCount} {t("questions")} · {exam.durationMinutes} {t("min")}</span>
                <b className={exam.published ? "exam-status-published" : "exam-status-draft"}>
                  {t(exam.published ? "Published" : "Draft")}
                </b>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
