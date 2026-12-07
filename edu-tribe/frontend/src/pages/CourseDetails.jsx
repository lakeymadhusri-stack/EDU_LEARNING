
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  FileText,
  PlayCircle,
  ClipboardList,
  MessageCircle,
  Bot,
  Download,
  ExternalLink,
  Clock,
  CheckCircle,
  BookMarked
} from "lucide-react";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const tabs = [
  { id: "overview", label: "Overview", icon: BookOpen },
  { id: "syllabus", label: "Syllabus", icon: BookMarked },
  { id: "materials", label: "Study Materials", icon: FileText },
  { id: "videos", label: "Video Classes", icon: PlayCircle },
  { id: "quizzes", label: "Quiz Practice", icon: ClipboardList },
  { id: "doubts", label: "Doubt Clarification", icon: Bot },
  { id: "chatboard", label: "Student Chatboard", icon: MessageCircle }
];

export default function CourseDetails() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedSubject, setSelectedSubject] = useState("All");

  useEffect(() => {
    const loadCourse = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get(`/courses/${courseId}`);
        setCourse(data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load course."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCourse();
  }, [courseId]);

  const materials = course?.materials || [];
  const lessons = course?.lessons || [];
  const syllabus = course?.syllabus || [];

  const subjects = useMemo(() => {
    return [
      "All",
      ...new Set(materials.map(item => item.subject).filter(Boolean))
    ];
  }, [materials]);

  const filteredMaterials = useMemo(() => {
    if (selectedSubject === "All") return materials;

    return materials.filter(
      item => item.subject === selectedSubject
    );
  }, [materials, selectedSubject]);

  if (loading) {
    return (
      <div className="loading-screen">
        {t("Loading your course...")}
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="notice">
        <p>{t(error || "Course not found.")}</p>
        <button
          className="primary-button"
          onClick={() => navigate("/courses")}
        >
          {t("Back to courses")}
        </button>
      </div>
    );
  }

  const renderEmpty = (message) => (
    <div className="empty-state" style={{ padding: 30 }}>
      <BookOpen size={32} />
      <h3>{t("Content coming soon")}</h3>
      <p>{t(message)}</p>
    </div>
  );

  return (
    <div>
      <button
        className="text-link"
        onClick={() => navigate("/courses")}
      >
        <ArrowLeft size={16} /> {t("Back to courses")}
      </button>

      <section className="hero-card" style={{ marginTop: 20 }}>
        <div className="hero-content">
          <span className="hero-kicker">
            <GraduationCap size={16} />
            {t(course.category)}
          </span>

          <h2>{course.title}</h2>

          <p>
            {course.description ||
              t("Start your learning journey with this course.")}
          </p>

          <p>
            <b>{t("Subject:")}</b> {t(course.subject || "General")}
          </p>
          <p>
            <b>{t("Language:")}</b>{" "}
            {course.language === "both"
              ? t("Telugu + English")
              : course.language === "te"
              ? t("Telugu")
              : t("English")}
          </p>
        </div>

        <div className="hero-art">
          <BookOpen size={80} />
        </div>
      </section>

      <div
        className="course-tabs"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          margin: "24px 0"
        }}
      >
        {tabs.map(tab => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={
                activeTab === tab.id
                  ? "primary-button"
                  : "text-link"
              }
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                padding: "10px 14px",
                borderRadius: 8
              }}
            >
              <Icon size={17} />
              {t(tab.label)}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {activeTab === "overview" && (
        <section className="panel" style={{ padding: 24 }}>
          <span className="eyebrow">{t("COURSE OVERVIEW")}</span>
          <h3>{course.title}</h3>

          <p>
            {course.description || t("No course description available.")}
          </p>

          <p>
            <b>{t("Subject:")}</b> {t(course.subject || "General")}
          </p>
          <p>
            <b>{t("Class:")}</b>{" "}
            {t(course.classLevel || course.level || "All levels")}
          </p>
          <p>
            <b>{t("Instructor:")}</b>{" "}
            {course.instructor?.name || "EDU TRIBE"}
          </p>

          <div className="course-stats" style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 20,
            marginTop: 24
          }}>
            <div>
              <BookOpen size={20} />
              <p><b>{syllabus.length}</b> {t("Syllabus Units")}</p>
            </div>
            <div>
              <FileText size={20} />
              <p><b>{materials.length}</b> {t("Study Materials")}</p>
            </div>
            <div>
              <PlayCircle size={20} />
              <p><b>{lessons.length}</b> {t("Video Lessons")}</p>
            </div>
          </div>
        </section>
      )}

      {/* SYLLABUS */}
      {activeTab === "syllabus" && (
        <section className="panel" style={{ padding: 24 }}>
          <span className="eyebrow">{t("COURSE CURRICULUM")}</span>
          <h3>{t("Chapter-wise Syllabus")}</h3>

          {syllabus.length === 0
            ? renderEmpty(
                t("Chapter-wise syllabus and topics will appear here after they are added by the instructor.")
              )
            : syllabus.map((unit, index) => (
                <div
                  key={unit._id || index}
                  style={{
                    padding: 16,
                    marginTop: 12,
                    border: "1px solid var(--border-color, #ddd)",
                    borderRadius: 10
                  }}
                >
                  <h4>
                    {t("Unit {number}: {title}", {
                      number: index + 1,
                      title: unit.title
                    })}
                  </h4>

                  {unit.topics?.length > 0 ? (
                    <ul>
                      {unit.topics.map((topic, i) => (
                        <li key={i}>{topic}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>{t("No topics added yet.")}</p>
                  )}
                </div>
              ))}
        </section>
      )}

      {/* STUDY MATERIALS */}
      {activeTab === "materials" && (
        <section className="panel" style={{ padding: 24 }}>
          <span className="eyebrow">{t("LEARNING RESOURCES")}</span>
          <h3>{t("Subject-wise Study Materials")}</h3>

          {materials.length === 0 ? (
            renderEmpty(
              t("PDF notes, textbooks and chapter-wise study materials will appear here after the instructor uploads them.")
            )
          ) : (
            <div style={{
              display: "grid",
              gridTemplateColumns: "minmax(150px, 220px) 1fr",
              gap: 20
            }}>
              <div>
                <h4>{t("Subjects")}</h4>

                {subjects.map(subject => (
                  <button
                    key={subject}
                    onClick={() => setSelectedSubject(subject)}
                    className={
                      selectedSubject === subject
                        ? "primary-button"
                        : "text-link"
                    }
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      marginBottom: 8,
                      padding: 10
                    }}
                  >
                    {t(subject)}
                  </button>
                ))}
              </div>

              <div>
                <h4>{t("Available Materials")}</h4>

                {filteredMaterials.length === 0 ? (
                  <p>{t("No materials available for this subject.")}</p>
                ) : (
                  filteredMaterials.map((item, index) => (
                    <div
                      key={item._id || index}
                      style={{
                        padding: 16,
                        marginBottom: 12,
                        border: "1px solid var(--border-color, #ddd)",
                        borderRadius: 10
                      }}
                    >
                      <FileText size={22} />
                      <h4>{item.title}</h4>
                      <p>
                        {t(item.chapter || "General")} ·{" "}
                        {t(item.language || "All languages")}
                      </p>
                      <p>{item.description}</p>

                      {item.url && (
                        <div style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 12
                        }}>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-link"
                          >
                            <ExternalLink size={16} />
                            {t("View Material")}
                          </a>

                          <a
                            href={item.url}
                            download
                            className="text-link"
                          >
                            <Download size={16} />
                            {t("Download")}
                          </a>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* VIDEO CLASSES */}
      {activeTab === "videos" && (
        <section className="panel" style={{ padding: 24 }}>
          <span className="eyebrow">{t("WATCH AND LEARN")}</span>
          <h3>{t("Chapter-wise Video Classes")}</h3>

          {lessons.length === 0 ? (
            renderEmpty(
              t("Video lessons will appear here after the instructor adds video links.")
            )
          ) : (
            lessons.map((lesson, index) => (
              <div
                key={lesson._id || index}
                style={{
                  padding: 16,
                  marginBottom: 18,
                  border: "1px solid var(--border-color, #ddd)",
                  borderRadius: 10
                }}
              >
                <h4>
                  <PlayCircle size={18} /> {lesson.title}
                </h4>

                <p>{t(lesson.chapter || "General Chapter")}</p>
                <p>{lesson.description}</p>

                {lesson.videoUrl ? (
                  <video
                    controls
                    width="100%"
                    style={{
                      maxHeight: 420,
                      borderRadius: 10,
                      background: "#000"
                    }}
                    src={lesson.videoUrl}
                  >
                    {t("Your browser does not support video playback.")}
                  </video>
                ) : (
                  <p>{t("Video link not added yet.")}</p>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {/* QUIZ PRACTICE */}
      {activeTab === "quizzes" && (
        <section className="panel" style={{ padding: 24 }}>
          <span className="eyebrow">{t("TEST YOUR KNOWLEDGE")}</span>
          <h3>{t("Quiz Practice & Mock Tests")}</h3>

          <p>
            {t("Practice multiple-choice questions, chapter tests and mock exams.")}
          </p>

          <button
            className="primary-button"
            onClick={() => navigate("/quizzes")}
          >
            <ClipboardList size={18} />
            {t("Open Quiz Practice")}
          </button>
        </section>
      )}

      {/* DOUBT CLARIFICATION */}
      {activeTab === "doubts" && (
        <section className="panel" style={{ padding: 24 }}>
          <span className="eyebrow">{t("ASK YOUR QUESTIONS")}</span>
          <h3>{t("Doubt Clarification / AI Tutor")}</h3>

          <p>
            {t("Ask questions and get learning support in Telugu or English.")}
          </p>

          <button
            className="primary-button"
            onClick={() => navigate("/tutor")}
          >
            <Bot size={18} />
            {t("Open AI Tutor")}
          </button>
        </section>
      )}

      {/* STUDENT CHATBOARD */}
      {activeTab === "chatboard" && (
        <section className="panel" style={{ padding: 24 }}>
          <span className="eyebrow">{t("LEARN TOGETHER")}</span>
          <h3>{t("Course Student Chatboard")}</h3>

          {renderEmpty(
            t("The course discussion forum will be enabled after we connect its backend. Students will then be able to post questions, reply and discuss course topics.")
          )}
        </section>
      )}
    </div>
  );
}
