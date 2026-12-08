
import React, { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Upload,
  Download,
  RefreshCw,
  ExternalLink,
  Link2,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  Save
} from "lucide-react";

import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import {
  getSubjectKey,
  isClassLevelMatch,
  normalizeSubjectName
} from "../utils/learningFilters";

const categories = [
  "School",
  "Intermediate",
  "Higher Education",
  "Competitive Exams",
  "Skills"
];

const classOptions = [
  ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`),
  "Intermediate MPC",
  "Intermediate BiPC",
  "Intermediate MEC",
  "Intermediate CEC",
  "Intermediate HEC",
  "Degree",
  "PG",
  "Research / PhD",
  "APPSC Group 1",
  "APPSC Group 2",
  "Police SI",
  "Police Constable",
  "Excise SI",
  "UPSC",
  "SSC",
  "Banking",
  "Railways",
  "Programming",
  "Web Development",
  "Artificial Intelligence",
  "English Communication",
  "Other"
];

const subjects = [
  "Mathematics",
  "General Science",
  "Physical Science",
  "Biological Science",
  "Social Studies",
  "English",
  "Telugu",
  "Hindi",
  "Physics",
  "Chemistry",
  "Botany",
  "Zoology",
  "Accountancy",
  "Economics",
  "Computer Science",
  "General Studies",
  "Reasoning",
  "Quantitative Aptitude",
  "Programming",
  "Web Development",
  "Artificial Intelligence",
  "Communication Skills",
  "Other"
];

const uniqueSubjects = (items) => [
  ...new Map(
    items
      .map(normalizeSubjectName)
      .filter(Boolean)
      .map((subject) => [getSubjectKey(subject), subject])
  ).values()
];

const getDefaultSubjectsForClass = (classLevel) => {
  const level = typeof classLevel === "string" ? classLevel : "";
  const schoolClass = level.match(/^Class (\d+)$/);

  if (schoolClass) {
    const classNumber = Number(schoolClass[1]);

    if (classNumber <= 5) {
      return ["Mathematics", "English", "Telugu", "Environmental Studies", "Hindi"];
    }

    if (classNumber <= 7) {
      return ["Mathematics", "English", "Telugu", "Hindi", "General Science", "Social Studies"];
    }

    return ["Mathematics", "English", "Telugu", "Hindi", "Physical Science", "Biological Science", "Social Studies"];
  }

  const intermediateGroup = level.match(/^Intermediate (MPC|BiPC|MEC|CEC|HEC)$/);
  const intermediateSubjects = {
    MPC: ["Mathematics", "Physics", "Chemistry", "English"],
    BiPC: ["Botany", "Zoology", "Physics", "Chemistry", "English"],
    MEC: ["Mathematics", "Economics", "Commerce", "English"],
    CEC: ["Civics", "Economics", "Commerce", "English"],
    HEC: ["History", "Economics", "Civics", "English"]
  };

  if (intermediateGroup) return intermediateSubjects[intermediateGroup[1]];
  if (level === "Research / PhD") {
    return ["Research Methodology", "Academic Writing", "Data Analysis"];
  }
  if (level === "Degree") {
    return ["Mathematics", "Physics", "Chemistry", "English", "Economics", "Computer Science", "Accountancy"];
  }
  if (level === "PG") {
    return ["Advanced Mathematics", "Research Methodology", "Economics", "Management", "Computer Science"];
  }

  return subjects;
};

const emptyForm = {
  title: "",
  description: "",
  category: "School",
  classLevel: "Class 1",
  subject: "Mathematics",
  chapter: "",
  resourceType: "pdf",
  resourceUrl: "",
  source: "",
  file: null
};

export default function AdminStudyMaterials() {
  const { t } = useLanguage();
  const [materials, setMaterials] = useState([]);
  const [courseRecords, setCourseRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [subjectLoadError, setSubjectLoadError] = useState("");

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const inputStyle = {
    width: "100%",
    padding: "12px",
    border: "1px solid #dce5df",
    borderRadius: "9px",
    marginTop: "7px",
    boxSizing: "border-box",
    fontSize: "14px",
    background: "#fff"
  };

  const labelStyle = {
    display: "block",
    fontWeight: 600,
    marginTop: "16px",
    color: "#0b1738"
  };

  const buttonStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
    padding: "10px 15px",
    border: 0,
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 600
  };

  const loadMaterials = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/study-materials/admin");
      setMaterials(response.data.materials || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load admin materials."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, []);

  useEffect(() => {
    let active = true;

    api.get("/courses/admin/all")
      .then((response) => {
        if (active) {
          setCourseRecords(Array.isArray(response.data) ? response.data : []);
        }
      })
      .catch((requestError) => {
        if (active) {
          setSubjectLoadError(
            requestError.response?.data?.message ||
            "Class subjects could not be loaded. The standard subject list is available."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const subjectOptions = useMemo(() => {
    const classSubjects = uniqueSubjects([
      ...courseRecords
        .filter((course) =>
          isClassLevelMatch(course.classLevel, form.classLevel)
        )
        .map((course) => course.subject || course.title),
      ...materials
        .filter((material) =>
          isClassLevelMatch(material.classLevel, form.classLevel)
        )
        .map((material) => material.subject)
    ]);

    const options = classSubjects.length
      ? classSubjects
      : getDefaultSubjectsForClass(form.classLevel);

    return editingId && form.subject && !options.includes(form.subject)
      ? [...options, form.subject]
      : options;
  }, [courseRecords, editingId, form.classLevel, form.subject, materials]);

  useEffect(() => {
    setForm((previous) => (
      subjectOptions.includes(previous.subject)
        ? previous
        : { ...previous, subject: subjectOptions[0] || "" }
    ));
  }, [subjectOptions]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "classLevel") {
      const classSubjects = uniqueSubjects([
        ...courseRecords
          .filter((course) => isClassLevelMatch(course.classLevel, value))
          .map((course) => course.subject || course.title),
        ...materials
          .filter((material) => isClassLevelMatch(material.classLevel, value))
          .map((material) => material.subject)
      ]);
      const nextSubjects = classSubjects.length
        ? classSubjects
        : getDefaultSubjectsForClass(value);

      setForm((previous) => ({
        ...previous,
        classLevel: value,
        subject: nextSubjects[0] || ""
      }));
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const resetForm = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!form.title.trim()) {
      setError("Please enter a material title.");
      return;
    }

    if (form.resourceType === "link") {
      try {
        const url = new URL(form.resourceUrl);

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        setError("Please enter a valid HTTP or HTTPS resource URL.");
        return;
      }
    }

    if (
      form.resourceType === "pdf" &&
      !editingId &&
      !form.file
    ) {
      setError("Please select a PDF file.");
      return;
    }

    if (form.file) {
      if (form.file.type !== "application/pdf") {
        setError("Only PDF files are allowed.");
        return;
      }

      if (form.file.size > 15 * 1024 * 1024) {
        setError("PDF size must be below 15 MB.");
        return;
      }
    }

    setSaving(true);

    try {
      const materialData = {
        title: form.title.trim(),
        description: form.description,
        category: form.category,
        classLevel: form.classLevel,
        subject: form.subject,
        chapter: form.chapter,
        source: form.source
      };

      if (editingId) {
        materialData.resourceType = form.resourceType;

        if (form.resourceType === "link") {
          materialData.resourceUrl = form.resourceUrl.trim();
        }

        await api.patch(
          `/study-materials/${editingId}`,
          materialData
        );

        setMessage("Study material updated successfully.");
      } else if (form.resourceType === "link") {
        await api.post("/study-materials/links", {
          ...materialData,
          resourceUrl: form.resourceUrl.trim()
        });

        setMessage("External study material link added successfully.");
      } else {
        const data = new FormData();

        Object.entries(materialData).forEach(([key, value]) => {
          data.append(key, value);
        });

        data.append("file", form.file);

        await api.post("/study-materials", data);

        setMessage("PDF uploaded successfully.");
      }

      resetForm();

      const fileInput = document.getElementById("study-material-file");
      if (fileInput) fileInput.value = "";

      await loadMaterials();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        t("Unable to save study material.")
      );
    } finally {
      setSaving(false);
    }
  };

  const editMaterial = (material) => {
    setMessage("");
    setError("");

    setEditingId(material._id);

    setForm({
      title: material.title || "",
      description: material.description || "",
      category: material.category || "School",
      classLevel: material.classLevel || "Class 1",
      subject: material.subject || "Mathematics",
      chapter: material.chapter || "",
      resourceType: material.resourceType || "pdf",
      resourceUrl: material.resourceUrl || "",
      source: material.source || "",
      file: null
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const deleteMaterial = async (material) => {
    const confirmed = window.confirm(
      t('Delete "{title}"? This will remove its database record.', {
        title: material.title
      })
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      await api.delete(`/study-materials/${material._id}`);

      setMessage("Study material deleted successfully.");

      if (editingId === material._id) {
        resetForm();
      }

      await loadMaterials();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        t("Unable to delete this material.")
      );
    }
  };

  const togglePublish = async (material) => {
    setMessage("");
    setError("");

    try {
      await api.patch(`/study-materials/${material._id}`, {
        isPublished: !material.isPublished
      });

      setMessage(
        material.isPublished
          ? t("Material unpublished successfully.")
          : t("Material published successfully.")
      );

      await loadMaterials();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        t("Unable to update publish status.")
      );
    }
  };

  const downloadMaterial = async (material) => {
    try {
      const response = await api.get(
        `/study-materials/${material._id}/download`,
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");

      link.href = url;
      link.download = material.fileName || "study-material.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch {
      setError("Unable to download this PDF.");
    }
  };

  const openResource = (material) => {
    if (!material.resourceUrl) {
      setError("External resource URL is missing.");
      return;
    }

    window.open(
      material.resourceUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="admin-study-materials-page" style={{ maxWidth: "1100px" }}>
      <div style={{ marginBottom: "25px" }}>
        <h2>{t("Study Materials Management")}</h2>
        <p>
          {t("Upload PDFs and manage class-wise external learning resources.")}
        </p>
      </div>

      {message && (
        <div
          style={{
            padding: "12px",
            background: "#e4f9fb",
            color: "#082438",
            borderRadius: "9px",
            marginBottom: "15px"
          }}
        >
          {t(message)}
        </div>
      )}

      {error && (
        <div
          style={{
            padding: "12px",
            background: "#fff0f0",
            color: "#b42318",
            borderRadius: "9px",
            marginBottom: "15px"
          }}
        >
          {t(error)}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          background: "#ffffff",
          padding: "24px",
          borderRadius: "16px",
          border: "1px solid #e4ebe5",
          marginBottom: "28px"
        }}
      >
        <h3>
          {editingId ? (
            <>
              <Pencil size={19} /> {t("Edit Study Material")}
            </>
          ) : (
            <>
              <Upload size={19} /> {t("Add Study Material")}
            </>
          )}
        </h3>

        <label style={labelStyle}>{t("Resource Type *")}</label>
        <select
          style={inputStyle}
          name="resourceType"
          value={form.resourceType}
          onChange={handleChange}
          disabled={Boolean(editingId)}
        >
          <option value="pdf">{t("PDF Upload")}</option>
          <option value="link">{t("External Resource Link")}</option>
        </select>

        <label style={labelStyle}>{t("Title *")}</label>
        <input
          style={inputStyle}
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder={t("Example: Class 8 Mathematics Chapter 1")}
          required
          maxLength={200}
        />

        <label style={labelStyle}>{t("Description")}</label>
        <textarea
          style={inputStyle}
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder={t("Describe this learning resource")}
          rows={3}
        />

        <label style={labelStyle}>{t("Category *")}</label>
        <select
          style={inputStyle}
          name="category"
          value={form.category}
          onChange={handleChange}
          required
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {t(category)}
            </option>
          ))}
        </select>

        <label style={labelStyle}>{t("Class / Learning Level *")}</label>
        <select
          style={inputStyle}
          name="classLevel"
          value={form.classLevel}
          onChange={handleChange}
          required
        >
          {classOptions.map((level) => (
            <option key={level} value={level}>
              {t(level)}
            </option>
          ))}
        </select>

        <label style={labelStyle}>{t("Subject *")}</label>
        <select
          style={inputStyle}
          name="subject"
          value={form.subject}
          onChange={handleChange}
          required
        >
          {subjectOptions.map((subject) => (
            <option key={subject} value={subject}>
              {t(subject)}
            </option>
          ))}
        </select>
        {subjectLoadError && (
          <p style={{ color: "#526484", fontSize: "12px", marginTop: "6px" }}>
            {t(subjectLoadError)}
          </p>
        )}

        <label style={labelStyle}>{t("Chapter")}</label>
        <input
          style={inputStyle}
          name="chapter"
          value={form.chapter}
          onChange={handleChange}
          placeholder={t("Example: Linear Equations")}
        />

        <label style={labelStyle}>{t("Source / Publisher")}</label>
        <input
          style={inputStyle}
          name="source"
          value={form.source}
          onChange={handleChange}
          placeholder={t("Example: AP SCERT, NCERT, DIKSHA")}
        />

        {form.resourceType === "link" && (
          <>
            <label style={labelStyle}>{t("External Resource URL *")}</label>
            <input
              style={inputStyle}
              type="url"
              name="resourceUrl"
              value={form.resourceUrl}
              onChange={handleChange}
              placeholder="https://example.com/learning-resource"
              required
            />
          </>
        )}

        {form.resourceType === "pdf" && !editingId && (
          <>
            <label style={labelStyle}>
              {t("Select PDF File * (Maximum 15 MB)")}
            </label>

            <input
              id="study-material-file"
              style={inputStyle}
              type="file"
              accept=".pdf,application/pdf"
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  file: event.target.files?.[0] || null
                }))
              }
              required
            />
          </>
        )}

        {editingId && form.resourceType === "pdf" && (
          <p style={{ color: "#66756b", fontSize: "13px" }}>
            {t("Existing PDF file will be retained. This form updates its details only.")}
          </p>
        )}

        <div
          style={{
            display: "flex",
            gap: "10px",
            flexWrap: "wrap",
            marginTop: "20px"
          }}
        >
          <button
            type="submit"
            disabled={saving}
            style={{
              ...buttonStyle,
              background: "#00bfce",
              color: "#082438",
              opacity: saving ? 0.7 : 1
            }}
          >
            {editingId ? <Save size={17} /> : <Upload size={17} />}
            {saving
              ? t("Saving...")
              : editingId
                ? t("Save Changes")
                : t("Add Material")}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              style={{
                ...buttonStyle,
                background: "#edf1ed",
                color: "#30483b"
              }}
            >
              <X size={17} /> {t("Cancel Edit")}
            </button>
          )}
        </div>
      </form>

      <div
        style={{
          background: "#ffffff",
          padding: "24px",
          borderRadius: "16px",
          border: "1px solid #e4ebe5"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap"
          }}
        >
          <h3>{t("All Study Materials ({count})", { count: materials.length })}</h3>

          <button
            type="button"
            onClick={loadMaterials}
            disabled={loading}
            style={buttonStyle}
          >
            <RefreshCw size={16} />
            {t("Refresh")}
          </button>
        </div>

        {loading && <p>{t("Loading materials...")}</p>}

        {!loading && materials.length === 0 && (
          <p>{t("No study materials added yet.")}</p>
        )}

        {materials.map((material) => (
          <div
            key={material._id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "15px",
              flexWrap: "wrap",
              padding: "17px 0",
              borderBottom: "1px solid #edf0ed"
            }}
          >
            <div style={{ flex: "1 1 260px" }}>
              <strong
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "7px"
                }}
              >
                {material.resourceType === "link" ? (
                  <Link2 size={18} />
                ) : (
                  <FileText size={18} />
                )}
                {material.title}
              </strong>

              <p style={{ margin: "6px 0", color: "#66756b" }}>
                {t(material.category)} · {t(material.classLevel || "General")} ·{" "}
                {t(material.subject || "General")}
              </p>

              {material.chapter && (
                <p style={{ margin: "4px 0", fontSize: "13px" }}>
                  {t("Chapter:")} {t(material.chapter)}
                </p>
              )}

              {material.source && (
                <p style={{ margin: "4px 0", fontSize: "13px", color: "#66756b" }}>
                  {t("Source:")} {material.source}
                </p>
              )}

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                  marginTop: "8px"
                }}
              >
                <span
                  style={{
                    fontSize: "12px",
                    padding: "4px 8px",
                    borderRadius: "20px",
                    background: "#edf3ff",
                    color: "#315a9b"
                  }}
                >
                  {t(material.resourceType === "link" ? "External Link" : "PDF")}
                </span>

                <span
                  style={{
                    fontSize: "12px",
                    padding: "4px 8px",
                    borderRadius: "20px",
                    background: material.isPublished ? "#e8f7ed" : "#fff4e5",
                    color: material.isPublished ? "#176b45" : "#9a5b00"
                  }}
                >
                  {t(material.isPublished ? "Published" : "Unpublished")}
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: "7px",
                flexWrap: "wrap"
              }}
            >
              {material.resourceType === "link" ? (
                <button
                  type="button"
                  onClick={() => openResource(material)}
                  style={{
                    ...buttonStyle,
                    background: "#eaf2ff",
                    color: "#24549a"
                  }}
                >
                  <ExternalLink size={15} /> {t("Open")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => downloadMaterial(material)}
                  style={{
                    ...buttonStyle,
                    background: "#eaf2ff",
                    color: "#24549a"
                  }}
                >
                  <Download size={15} /> {t("Download")}
                </button>
              )}

              <button
                type="button"
                onClick={() => editMaterial(material)}
                style={{
                  ...buttonStyle,
                  background: "#f0f1f3",
                  color: "#344054"
                }}
              >
                <Pencil size={15} /> {t("Edit")}
              </button>

              <button
                type="button"
                onClick={() => togglePublish(material)}
                style={{
                  ...buttonStyle,
                  background: "#f0f1f3",
                  color: "#344054"
                }}
              >
                {material.isPublished ? (
                  <><EyeOff size={15} /> {t("Unpublish")}</>
                ) : (
                  <><Eye size={15} /> {t("Publish")}</>
                )}
              </button>

              <button
                type="button"
                onClick={() => deleteMaterial(material)}
                style={{
                  ...buttonStyle,
                  background: "#fff0f0",
                  color: "#b42318"
                }}
              >
                <Trash2 size={15} /> {t("Delete")}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
