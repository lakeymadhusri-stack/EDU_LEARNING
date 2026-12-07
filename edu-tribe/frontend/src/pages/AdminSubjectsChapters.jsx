
import React, { useEffect, useState } from "react";
import api from "../services/api.js";
import { useLanguage } from "../context/LanguageContext";

import {
  BookOpen,
  Plus,
  Search,
  Edit,
  Trash2,
  ChevronDown,
  Layers,
  X,
  Save
} from "lucide-react";

const educationLevels = [
  "School",
  "Intermediate",
  "UG",
  "PG",
  "PhD",
  "Competitive Exams",
  "Skill Development"
];

export default function AdminSubjectsChapters() {
  const { t } = useLanguage();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("School");
  const [expandedCourse, setExpandedCourse] = useState(null);

  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  const [subjectForm, setSubjectForm] = useState({
    title: "",
    description: "",
    educationLevel: "School",
    classLevel: "",
    subject: "",
    category: "School Education"
  });

  const [chapterForm, setChapterForm] = useState({
    title: "",
    topics: []
  });

  const [chapterInput, setChapterInput] = useState("");
  const [chapterCourse, setChapterCourse] = useState(null);

  const [saving, setSaving] = useState(false);

  // FETCH ALL SUBJECTS FOR ADMIN
  const fetchCourses = async () => {
    try {
      setLoading(true);

      const response = await api.get("/courses/admin/all");

      setCourses(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (error) {
      console.error("Subjects loading failed:", error);

      alert(
        error.response?.data?.message ||
        t("Unable to load subjects. Please check backend.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // FILTER SUBJECTS
  const filteredCourses = courses.filter((course) => {
    const matchesLevel =
      course.educationLevel === selectedLevel;

    const searchText = search.toLowerCase();

    const matchesSearch =
      course.title?.toLowerCase().includes(searchText) ||
      course.subject?.toLowerCase().includes(searchText) ||
      course.classLevel?.toLowerCase().includes(searchText);

    return matchesLevel && matchesSearch;
  });

  // OPEN CREATE SUBJECT FORM
  const openCreateSubject = () => {
    setEditingCourse(null);

    setSubjectForm({
      title: "",
      description: "",
      educationLevel: selectedLevel,
      classLevel: "",
      subject: "",
      category:
        selectedLevel === "School"
          ? "School Education"
          : selectedLevel
    });

    setShowSubjectForm(true);
  };

  // OPEN EDIT SUBJECT FORM
  const openEditSubject = (course) => {
    setEditingCourse(course);

    setSubjectForm({
      title: course.title || "",
      description: course.description || "",
      educationLevel: course.educationLevel || "School",
      classLevel: course.classLevel || "",
      subject: course.subject || course.title || "",
      category: course.category || "School Education"
    });

    setShowSubjectForm(true);
  };

  // CREATE OR UPDATE SUBJECT
  const saveSubject = async (event) => {
    event.preventDefault();

    if (!subjectForm.title.trim()) {
      alert(t("Please enter subject name."));
      return;
    }

    if (!subjectForm.educationLevel) {
      alert(t("Please select education level."));
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...subjectForm,
        title: subjectForm.title.trim(),
        subject: subjectForm.title.trim()
      };

      if (editingCourse) {
        await api.put(
          `/courses/${editingCourse._id}`,
          payload
        );
      } else {
        await api.post("/courses", {
          ...payload,
          published: true
        });
      }

      setShowSubjectForm(false);
      setEditingCourse(null);

      await fetchCourses();

      alert(
        editingCourse
          ? t("Subject updated successfully.")
          : t("Subject created successfully.")
      );
    } catch (error) {
      console.error("Subject save failed:", error);

      alert(
        error.response?.data?.message ||
        t("Unable to save subject.")
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE SUBJECT
  const deleteSubject = async (course) => {
    const confirmed = window.confirm(
      t('Are you sure you want to delete "{title}"?', { title: course.title })
    );

    if (!confirmed) return;

    try {
      await api.delete(`/courses/${course._id}`);

      setCourses((previous) =>
        previous.filter((item) => item._id !== course._id)
      );

      if (expandedCourse === course._id) {
        setExpandedCourse(null);
      }

      alert(t("Subject deleted successfully."));
    } catch (error) {
      console.error("Subject deletion failed:", error);

      alert(
        error.response?.data?.message ||
        t("Unable to delete subject.")
      );
    }
  };

  // OPEN CHAPTER FORM
  const openChapterForm = (course) => {
    setChapterCourse(course);

    setChapterForm({
      title: "",
      topics: []
    });

    setChapterInput("");
  };

  // ADD TOPIC
  const addTopic = () => {
    const topic = chapterInput.trim();

    if (!topic) return;

    if (
      chapterForm.topics.some(
        (item) => item.toLowerCase() === topic.toLowerCase()
      )
    ) {
      alert(t("This topic already exists."));
      return;
    }

    setChapterForm((previous) => ({
      ...previous,
      topics: [...previous.topics, topic]
    }));

    setChapterInput("");
  };

  // REMOVE TOPIC BEFORE SAVING CHAPTER
  const removeTopic = (indexToRemove) => {
    setChapterForm((previous) => ({
      ...previous,
      topics: previous.topics.filter(
        (_, index) => index !== indexToRemove
      )
    }));
  };

  // SAVE CHAPTER
  const saveChapter = async (event) => {
    event.preventDefault();

    if (!chapterForm.title.trim()) {
      alert(t("Please enter chapter name."));
      return;
    }

    try {
      setSaving(true);

      const updatedSyllabus = [
        ...(chapterCourse.syllabus || []),
        {
          title: chapterForm.title.trim(),
          topics: chapterForm.topics
        }
      ];

      await api.put(
        `/courses/${chapterCourse._id}/content`,
        {
          syllabus: updatedSyllabus
        }
      );

      const savedCourseId = chapterCourse._id;

      setChapterCourse(null);
      setExpandedCourse(savedCourseId);

      await fetchCourses();

      alert(t("Chapter and topics added successfully."));
    } catch (error) {
      console.error("Chapter save failed:", error);

      alert(
        error.response?.data?.message ||
        t("Unable to add chapter.")
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE CHAPTER
  const deleteChapter = async (course, chapterIndex) => {
    const confirmed = window.confirm(
      t("Are you sure you want to delete this chapter?")
    );

    if (!confirmed) return;

    try {
      const updatedSyllabus = (course.syllabus || []).filter(
        (_, index) => index !== chapterIndex
      );

      await api.put(
        `/courses/${course._id}/content`,
        {
          syllabus: updatedSyllabus
        }
      );

      await fetchCourses();

      alert(t("Chapter deleted successfully."));
    } catch (error) {
      console.error("Chapter deletion failed:", error);

      alert(
        error.response?.data?.message ||
        t("Unable to delete chapter.")
      );
    }
  };

  return (
    <div className="admin-subjects-page">

      {/* PAGE HEADING */}
      <div className="admin-section-heading">
        <div>
          <span className="admin-section-kicker">
            {t("ACADEMIC CONTENT")}
          </span>

          <h2>{t("Subjects & Chapters")}</h2>

          <p>
            {t("Manage subjects, chapters and chapter topics for every education level.")}
          </p>
        </div>

        <button
          className="admin-subject-primary"
          onClick={openCreateSubject}
        >
          <Plus size={18} />
          {t("Add Subject")}
        </button>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="admin-subject-toolbar">

        <div className="admin-subject-search">
          <Search size={18} />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("Search subjects or classes...")}
          />
        </div>

        <select
          value={selectedLevel}
          onChange={(event) => setSelectedLevel(event.target.value)}
        >
          {educationLevels.map((level) => (
            <option key={level} value={level}>
              {t(level)}
            </option>
          ))}
        </select>

      </div>

      {/* SUBJECT LIST */}
      {loading ? (
        <p>{t("Loading subjects...")}</p>
      ) : filteredCourses.length === 0 ? (
        <div className="admin-subject-empty">
          <BookOpen size={42} />

          <h3>{t("No subjects found")}</h3>

          <p>
            {t("Create a subject to start adding chapters.")}
          </p>
        </div>
      ) : (
        <div className="admin-subject-list">

          {filteredCourses.map((course) => {
            const expanded = expandedCourse === course._id;

            return (
              <article
                className="admin-subject-card"
                key={course._id}
              >

                <div className="admin-subject-card-header">

                  <div className="admin-subject-icon">
                    <BookOpen size={23} />
                  </div>

                  <div className="admin-subject-info">
                    <h3>{course.title}</h3>

                    <p>
                      {t(course.classLevel || course.educationLevel)}
                      {" · "}
                      {(course.syllabus || []).length} {t("Chapters")}
                    </p>
                  </div>

                  <button
                    onClick={() => openEditSubject(course)}
                    title={t("Edit subject")}
                  >
                    <Edit size={17} />
                  </button>

                  <button
                    onClick={() => deleteSubject(course)}
                    title={t("Delete subject")}
                  >
                    <Trash2 size={17} />
                  </button>

                  <button
                    onClick={() =>
                      setExpandedCourse(
                        expanded ? null : course._id
                      )
                    }
                    title={t("View chapters")}
                  >
                    <ChevronDown
                      size={20}
                      style={{
                        transform: expanded
                          ? "rotate(180deg)"
                          : "rotate(0deg)"
                      }}
                    />
                  </button>

                </div>

                {/* CHAPTERS */}
                {expanded && (
                  <div className="admin-chapter-section">

                    <div className="admin-chapter-heading">
                      <strong>
                        <Layers size={17} />
                        {t("Chapters")}
                      </strong>

                      <button
                        onClick={() => openChapterForm(course)}
                      >
                        <Plus size={16} />
                        {t("Add Chapter")}
                      </button>
                    </div>

                    {(course.syllabus || []).length === 0 ? (
                      <p className="admin-chapter-empty">
                        {t("No chapters added yet.")}
                      </p>
                    ) : (
                      (course.syllabus || []).map(
                        (chapter, index) => (
                          <div
                            className="admin-chapter-row"
                            key={chapter._id || index}
                          >
                            <div>
                              <strong>
                                {index + 1}. {chapter.title}
                              </strong>

                              <span>
                                {(chapter.topics || []).length} {t("Topics")}
                              </span>

                              {(chapter.topics || []).length > 0 && (
                                <ul>
                                  {chapter.topics.map(
                                    (topic, topicIndex) => (
                                      <li key={topicIndex}>
                                        {topic}
                                      </li>
                                    )
                                  )}
                                </ul>
                              )}
                            </div>

                            <button
                              onClick={() =>
                                deleteChapter(course, index)
                              }
                              title={t("Delete chapter")}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )
                      )
                    )}

                  </div>
                )}

              </article>
            );
          })}

        </div>
      )}

      {/* CREATE / EDIT SUBJECT MODAL */}
      {showSubjectForm && (
        <div className="admin-subject-modal-backdrop">

          <form
            className="admin-subject-modal"
            onSubmit={saveSubject}
          >
            <div className="admin-subject-modal-header">
              <h3>
                {t(editingCourse ? "Edit Subject" : "Create Subject")}
              </h3>

              <button
                type="button"
                onClick={() => setShowSubjectForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <label>{t("Subject Name")}</label>

            <input
              required
              value={subjectForm.title}
              onChange={(event) =>
                setSubjectForm({
                  ...subjectForm,
                  title: event.target.value,
                  subject: event.target.value
                })
              }
              placeholder={t("Example: Mathematics")}
            />

            <label>{t("Education Level")}</label>

            <select
              value={subjectForm.educationLevel}
              onChange={(event) =>
                setSubjectForm({
                  ...subjectForm,
                  educationLevel: event.target.value,
                  category:
                    event.target.value === "School"
                      ? "School Education"
                      : event.target.value
                })
              }
            >
              {educationLevels.map((level) => (
                <option key={level} value={level}>
                  {t(level)}
                </option>
              ))}
            </select>

            <label>{t("Class / Course")}</label>

            <input
              value={subjectForm.classLevel}
              onChange={(event) =>
                setSubjectForm({
                  ...subjectForm,
                  classLevel: event.target.value
                })
              }
              placeholder={t("Example: Class 10")}
            />

            <label>{t("Description")}</label>

            <textarea
              value={subjectForm.description}
              onChange={(event) =>
                setSubjectForm({
                  ...subjectForm,
                  description: event.target.value
                })
              }
              placeholder={t("Short subject description")}
            />

            <button
              type="submit"
              className="admin-subject-primary"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? t("Saving...") : t("Save Subject")}
            </button>

          </form>
        </div>
      )}

      {/* ADD CHAPTER MODAL */}
      {chapterCourse && (
        <div className="admin-subject-modal-backdrop">

          <form
            className="admin-subject-modal"
            onSubmit={saveChapter}
          >
            <div className="admin-subject-modal-header">
              <h3>{t("Add Chapter")}</h3>

              <button
                type="button"
                onClick={() => setChapterCourse(null)}
              >
                <X size={20} />
              </button>
            </div>

            <p>
              {t("Subject:")} <strong>{t(chapterCourse.title)}</strong>
            </p>

            <label>{t("Chapter Name")}</label>

            <input
              required
              value={chapterForm.title}
              onChange={(event) =>
                setChapterForm({
                  ...chapterForm,
                  title: event.target.value
                })
              }
              placeholder={t("Example: Real Numbers")}
            />

            <label>{t("Chapter Topics")}</label>

            <div className="admin-topic-input">
              <input
                value={chapterInput}
                onChange={(event) =>
                  setChapterInput(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addTopic();
                  }
                }}
                placeholder={t("Enter a topic")}
              />

              <button
                type="button"
                onClick={addTopic}
              >
                <Plus size={17} />
              </button>
            </div>

            <ul className="admin-topic-list">
              {chapterForm.topics.map((topic, index) => (
                <li key={index}>
                  <span>{topic}</span>

                  <button
                    type="button"
                    onClick={() => removeTopic(index)}
                    title={t("Remove topic")}
                  >
                    <X size={15} />
                  </button>
                </li>
              ))}
            </ul>

            <button
              type="submit"
              className="admin-subject-primary"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? t("Saving...") : t("Save Chapter")}
            </button>

          </form>
        </div>
      )}

    </div>
  );
}
