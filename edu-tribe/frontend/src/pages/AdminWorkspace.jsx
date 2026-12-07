import { useEffect, useState } from "react";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const moduleTitles = {
  students: "Student Management",
  courses: "Course Management",
  videos: "Video Classes",
  reports: "Student Reports",
  settings: "Platform Settings"
};

export default function AdminWorkspace({ moduleId }) {
  const { t } = useLanguage();
  const [data, setData] = useState([]);
  const [courses, setCourses] = useState([]);
  const [health, setHealth] = useState(null);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const load = async () => {
      try {
        if (moduleId === "students") {
          const response = await api.get("/admin/students");
          if (active) setData(response.data);
        } else if (moduleId === "courses") {
          const response = await api.get("/courses/admin/all");
          if (active) setData(response.data);
        } else if (moduleId === "videos") {
          const [lessonsResponse, coursesResponse] = await Promise.all([
            api.get("/admin/lessons"),
            api.get("/courses/admin/all")
          ]);
          if (active) {
            setData(lessonsResponse.data);
            setCourses(coursesResponse.data);
            setCourseId((current) => current || coursesResponse.data[0]?._id || "");
          }
        } else if (moduleId === "reports") {
          const response = await api.get("/quizzes/admin/attempts");
          if (active) setData(response.data);
        } else if (moduleId === "settings") {
          const [healthResponse, providersResponse] = await Promise.all([
            api.get("/system/health"),
            api.get("/system/providers")
          ]);
          if (active) {
            setHealth(healthResponse.data);
            setProviders(providersResponse.data.providers || []);
          }
        }
      } catch {
        if (active) setError("Unable to load this workspace.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [moduleId]);

  const toggleCourse = async (course) => {
    try {
      const published = !course.published;
      await api.put(`/courses/${course._id}`, { published });
      setData((current) => current.map((item) => (
        item._id === course._id ? { ...item, published } : item
      )));
    } catch {
      setError("Unable to update course status.");
    }
  };

  const toggleStudentStatus = async (student) => {
    try {
      const response = await api.patch(
        `/admin/students/${student._id}/status`,
        { isActive: !student.isActive }
      );
      setData((current) => current.map((item) => (
        item._id === student._id ? response.data : item
      )));
    } catch {
      setError("Unable to update student status.");
    }
  };

  const addVideo = async (event) => {
    event.preventDefault();
    setFormError("");
    if (!title.trim() || !courseId) {
      setFormError("Select a course and enter a lesson title.");
      return;
    }

    setSaving(true);
    try {
      const response = await api.post("/lessons", {
        course: courseId,
        title: title.trim(),
        resourceUrl: resourceUrl.trim(),
        type: "video",
        isPublished: true
      });
      const selectedCourse = courses.find((course) => course._id === courseId);
      setData((current) => [
        { ...response.data, course: selectedCourse },
        ...current
      ]);
      setTitle("");
      setResourceUrl("");
    } catch {
      setFormError("Unable to add this video lesson.");
    } finally {
      setSaving(false);
    }
  };

  const columns = {
    students: [
      ["Name", (row) => row.name],
      ["Email", (row) => row.email],
      ["Class", (row) => row.classLevel || "—"],
      ["Account status", (row) => t(row.isActive ? "Active" : "Inactive")],
      ["Action", (row) => (
        <button type="button" onClick={() => toggleStudentStatus(row)}>
          {row.isActive ? t("Deactivate") : t("Activate")}
        </button>
      )]
    ],
    courses: [
      ["Course", (row) => row.title],
      ["Subject", (row) => row.subject || "—"],
      ["Class", (row) => row.classLevel || "—"],
      ["Status", (row) => row.published ? t("Published") : t("Draft")],
      ["Action", (row) => (
        <button type="button" onClick={() => toggleCourse(row)}>
          {row.published ? t("Unpublish") : t("Publish")}
        </button>
      )]
    ],
    videos: [
      ["Lesson", (row) => row.title],
      ["Course", (row) => row.course?.title || "—"],
      ["Type", (row) => row.type || "video"],
      ["Resource URL", (row) => row.resourceUrl || "—"]
    ],
    reports: [
      ["Student", (row) => row.studentName],
      ["Exam", (row) => row.examTitle],
      ["Subject", (row) => row.subject || "—"],
      ["Marks", (row) => `${row.score} / ${row.total}`],
      ["Result", (row) => `${row.percentage}%`],
      ["Feedback", (row) => row.feedback || "—"]
    ]
  }[moduleId];

  return (
    <section className="admin-module-page">
      <span className="admin-section-kicker">{t("ADMINISTRATION / MANAGEMENT")}</span>
      <h1>{t(moduleTitles[moduleId])}</h1>
      {loading && <p>{t("Loading workspace...")}</p>}
      {!loading && error && <p role="alert">{t(error)}</p>}

      {moduleId === "settings" && !loading && health && (
        <div className="admin-workspace-status">
          <strong>{t("Database status")}: {t(health.database)}</strong>
          <h2>{t("AI providers")}</h2>
          {providers.map((provider) => (
            <p key={provider.name}>
              {provider.name}: {provider.configured ? t("Configured") : t("Not configured")}
            </p>
          ))}
        </div>
      )}

      {moduleId === "videos" && !loading && (
        <form className="admin-workspace-form" onSubmit={addVideo}>
          <label>
            {t("Course")}
            <select value={courseId} onChange={(event) => setCourseId(event.target.value)} required>
              <option value="">{t("Select course")}</option>
              {courses.map((course) => (
                <option key={course._id} value={course._id}>{course.title}</option>
              ))}
            </select>
          </label>
          <label>
            {t("Lesson title")}
            <input value={title} onChange={(event) => setTitle(event.target.value)} required />
          </label>
          <label>
            {t("Video URL")}
            <input type="url" value={resourceUrl} onChange={(event) => setResourceUrl(event.target.value)} />
          </label>
          <button type="submit" disabled={saving || !courses.length}>
            {saving ? t("Saving...") : t("Add Video Lesson")}
          </button>
          {formError && <p role="alert">{t(formError)}</p>}
        </form>
      )}

      {!loading && !error && moduleId !== "settings" && (
        data.length ? (
          <div className="admin-workspace-table-wrap">
            <table className="admin-workspace-table">
              <thead>
                <tr>{columns.map(([label]) => <th key={label}>{t(label)}</th>)}</tr>
              </thead>
              <tbody>
                {data.map((row) => (
                  <tr key={row._id || row.attemptId}>
                    {columns.map(([label, render]) => (
                      <td key={label}>{render(row) || "—"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p>{t("No records found.")}</p>
      )}
    </section>
  );
}
