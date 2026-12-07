
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen, FileText, Search, Download, ExternalLink,
  GraduationCap, Video, Layers, X, ChevronRight,
  RefreshCw, PlayCircle, BookMarked
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

// =====================================================
// EDU TRIBE PRELOADED LIBRARY
// AP STATE + TELANGANA STATE + CBSE / NCERT
// =====================================================

const SYLLABUSES = [
  "AP State Syllabus",
  "Telangana State Syllabus",
  "CBSE / NCERT"
];

const OFFICIAL_PORTALS = {
  "AP State Syllabus": {
    name: "AP Government Textbooks",
    url: "https://cse.ap.gov.in/textBooksDownloadingPageTEBilingual"
  },
  "Telangana State Syllabus": {
    name: "Telangana SCERT Textbooks",
    url: "https://scert.telangana.gov.in/"
  },
  "CBSE / NCERT": {
    name: "NCERT Textbooks",
    url: "https://ncert.nic.in/textbook.php"
  }
};

const HIGHER_PORTALS = [
  {
    name: "SWAYAM",
    description: "University and higher education courses",
    url: "https://swayam.gov.in/"
  },
  {
    name: "NPTEL",
    description: "Engineering, science and technology courses",
    url: "https://nptel.ac.in/"
  },
  {
    name: "e-PG Pathshala",
    description: "Postgraduate learning resources",
    url: "https://epgp.inflibnet.ac.in/"
  },
  {
    name: "National Digital Library",
    description: "Academic books and research resources",
    url: "https://ndl.iitkgp.ac.in/"
  }
];

// =====================================================
// SUBJECT CATALOG
// =====================================================

const PRIMARY_SUBJECTS = [
  "Mathematics",
  "English",
  "Telugu",
  "Environmental Studies",
  "Hindi"
];

const MIDDLE_SUBJECTS = [
  "Mathematics",
  "English",
  "Telugu",
  "Hindi",
  "General Science",
  "Social Studies"
];

const SECONDARY_SUBJECTS = [
  "Mathematics",
  "English",
  "Telugu",
  "Hindi",
  "Physical Science",
  "Biological Science",
  "Social Studies"
];

const INTERMEDIATE_GROUPS = {
  MPC: ["Mathematics", "Physics", "Chemistry", "English"],
  BiPC: ["Botany", "Zoology", "Physics", "Chemistry", "English"],
  MEC: ["Mathematics", "Economics", "Commerce", "English"],
  CEC: ["Civics", "Economics", "Commerce", "English"],
  HEC: ["History", "Economics", "Civics", "English"]
};

const DEGREE_SUBJECTS = {
  BA: ["History", "Political Science", "Economics", "English", "Sociology"],
  BSc: ["Mathematics", "Physics", "Chemistry", "Botany", "Zoology", "Computer Science"],
  BCom: ["Accounting", "Business Law", "Economics", "Taxation", "Finance"],
  BBA: ["Management", "Marketing", "Human Resources", "Finance", "Business Communication"],
  BCA: ["Computer Fundamentals", "Programming", "Data Structures", "Database Management", "Web Development"],
  "BE / BTech": ["Engineering Mathematics", "Programming", "Data Structures", "Computer Networks", "Engineering Physics"]
};

const PG_SUBJECTS = {
  MA: ["Advanced Economics", "Research Methodology", "Political Science", "Sociology"],
  MSc: ["Advanced Mathematics", "Advanced Physics", "Advanced Chemistry", "Research Methodology"],
  MCom: ["Advanced Accounting", "Corporate Finance", "Business Research"],
  MBA: ["Management", "Marketing", "Finance", "Human Resources", "Operations"],
  MCA: ["Advanced Programming", "Database Systems", "Cloud Computing", "Software Engineering"],
  MTech: ["Advanced Engineering", "Research Methodology", "Specialization Studies"],
  MPharm: ["Pharmaceutical Chemistry", "Pharmacology", "Pharmaceutics"]
};

const COMPETITIVE_SUBJECTS = {
  "APPSC Group 1": ["General Studies", "Indian History", "Indian Polity", "Geography", "Economy", "Current Affairs"],
  "APPSC Group 2": ["General Studies", "Indian History", "Indian Polity", "Geography", "Current Affairs"],
  "Police SI": ["General Studies", "Reasoning", "Arithmetic", "Current Affairs"],
  "Police Constable": ["General Studies", "Reasoning", "Arithmetic", "Current Affairs"],
  "Excise SI": ["General Studies", "Reasoning", "Arithmetic", "Current Affairs"],
  UPSC: ["General Studies", "Indian History", "Indian Polity", "Geography", "Economy", "Current Affairs"],
  SSC: ["General Intelligence", "Quantitative Aptitude", "English", "General Awareness"],
  Banking: ["Quantitative Aptitude", "Reasoning", "English", "General Awareness"],
  Railways: ["General Intelligence", "Quantitative Aptitude", "English", "General Awareness"],
  Programming: ["Programming Fundamentals", "Data Structures", "Algorithms"],
  "Web Development": ["HTML & CSS", "JavaScript", "Frontend Development", "Backend Development"],
  "Artificial Intelligence": ["Python", "Machine Learning", "Data Science", "AI Fundamentals"],
  "English Communication": ["Grammar", "Vocabulary", "Speaking", "Writing"]
};

// =====================================================
// LEVELS
// =====================================================

const LEVELS = [
  ...Array.from({ length: 12 }, (_, i) => ({
    name: `Class ${i + 1}`,
    type: "school"
  })),
  ...Object.keys(INTERMEDIATE_GROUPS).map((group) => ({
    name: `Intermediate ${group}`,
    type: "intermediate"
  })),
  { name: "Degree", type: "degree" },
  ...Object.keys(DEGREE_SUBJECTS).map((course) => ({
    name: `Degree ${course}`,
    type: "degree"
  })),
  { name: "PG", type: "pg" },
  ...Object.keys(PG_SUBJECTS).map((course) => ({
    name: `PG ${course}`,
    type: "pg"
  })),
  { name: "Research / PhD", type: "research" },
  ...[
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
  ].map((name) => ({
    name,
    type: COMPETITIVE_SUBJECTS[name] ? "exam" : "skills"
  }))
];

// =====================================================
// CHAPTER / UNIT CATALOG
// These are built-in learning units, not claimed textbook
// chapter titles. Official book links are provided separately.
// =====================================================

const UNIT_TITLES = [
  "Introduction and Basic Concepts",
  "Fundamental Principles",
  "Important Terms and Definitions",
  "Methods and Applications",
  "Problem Solving and Practice",
  "Examples and Activities",
  "Advanced Concepts",
  "Real-Life Applications",
  "Revision and Assessment",
  "Project and Further Learning"
];

const getSubjectsForLevel = (level) => {
  if (!level) return [];

  const classMatch = level.match(/^Class (\d+)$/);

  if (classMatch) {
    const n = Number(classMatch[1]);

    if (n <= 5) return PRIMARY_SUBJECTS;
    if (n <= 7) return MIDDLE_SUBJECTS;
    return SECONDARY_SUBJECTS;
  }

  if (level.startsWith("Intermediate ")) {
    return INTERMEDIATE_GROUPS[level.replace("Intermediate ", "")] || [];
  }

  if (level.startsWith("Degree ")) {
    return DEGREE_SUBJECTS[level.replace("Degree ", "")] || [];
  }

  if (level.startsWith("PG ")) {
    return PG_SUBJECTS[level.replace("PG ", "")] || [];
  }

  if (level === "Degree") {
    return [...new Set(Object.values(DEGREE_SUBJECTS).flat())];
  }

  if (level === "PG") {
    return [...new Set(Object.values(PG_SUBJECTS).flat())];
  }

  if (level === "Research / PhD") {
    return ["Research Methodology", "Academic Writing", "Data Analysis"];
  }

  if (COMPETITIVE_SUBJECTS[level]) {
    return COMPETITIVE_SUBJECTS[level];
  }

  return [];
};

const isMaterialLevelMatch = (materialLevel, selectedLevel) => {
  const storedLevel = materialLevel?.trim();
  if (!storedLevel) return true;

  const normalizeLevel = (value) => {
    const trimmed = value.trim();
    const ordinal = trimmed.match(/^(?:class\s*)?(\d+)(?:st|nd|rd|th)$/i);
    return ordinal ? `class ${ordinal[1]}` : trimmed.toLowerCase();
  };

  if (normalizeLevel(storedLevel) === normalizeLevel(selectedLevel)) {
    return true;
  }

  return (
    /^Class ([6-9]|10)$/.test(selectedLevel) &&
    storedLevel === "Class 6–10"
  );
};

const normalizeSubjectName = (subject) => {
  const trimmed = subject?.trim() || "";
  return ["math", "maths"].includes(trimmed.toLowerCase())
    ? "Mathematics"
    : trimmed;
};

const getSubjectKey = (subject) =>
  normalizeSubjectName(subject).toLowerCase();

const getUnitsForSubject = (subject) => {
  return UNIT_TITLES.map((title, index) => ({
    id: `${subject}-${index + 1}`,
    title: `Unit ${index + 1}: ${title}`,
    number: index + 1,
    description: "Learn {unit} in {subject}. Understand key ideas, study examples, practise exercises, and revise the important concepts.",
    descriptionValues: { unit: title, subject }
  }));
};

// =====================================================
// OFFICIAL PDF RESOURCE URLS
// These portals provide the actual textbooks.
// =====================================================

const getOfficialResource = (syllabus, level) => {
  const classMatch = level.match(/^Class (\d+)$/);

  if (classMatch) {
    const classNumber = Number(classMatch[1]);

    if (
      syllabus === "AP State Syllabus" &&
      classNumber <= 10
    ) {
      return {
        name: "AP SCERT Textbooks",
        url: OFFICIAL_PORTALS[syllabus].url
      };
    }

    if (
      syllabus === "Telangana State Syllabus" &&
      classNumber <= 10
    ) {
      return {
        name: "Telangana SCERT E-Books",
        url: "https://scert.telangana.gov.in/"
      };
    }

    return {
      name: "NCERT Textbook PDFs",
      url: "https://ncert.nic.in/textbook.php"
    };
  }

  if (level.startsWith("Intermediate")) {
    return {
      name: "SWAYAM Learning Resources",
      url: "https://swayam.gov.in/"
    };
  }

  return {
    name: "Higher Education Resources",
    url: "https://ndl.iitkgp.ac.in/"
  };
};

// =====================================================
// VIDEO SEARCH
// Opens matching educational video search on YouTube.
// =====================================================

const getVideoSearchUrl = (syllabus, level, subject, unit) => {
  const query = [
    syllabus,
    level,
    subject,
    unit.title,
    "educational lesson"
  ].join(" ");

  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
};

// =====================================================
// MAIN COMPONENT
// =====================================================

export default function Library() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [syllabus, setSyllabus] = useState(SYLLABUSES[0]);
  const [selectedLevel, setSelectedLevel] = useState(() =>
    LEVELS.some((level) => level.name === user?.classLevel)
      ? user.classLevel
      : "Class 1"
  );
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [search, setSearch] = useState("");
  const [uploadedMaterials, setUploadedMaterials] = useState([]);
  const [courseRecords, setCourseRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [courseError, setCourseError] = useState("");
  const subjectSectionRef = useRef(null);

  useEffect(() => {
    let active = true;

    const loadLibraryData = async () => {
      setLoading(true);
      setError("");
      setCourseError("");

      const [materialsResult, coursesResult] = await Promise.allSettled([
        api.get("/study-materials"),
        api.get("/courses")
      ]);

      if (!active) return;

      if (materialsResult.status === "fulfilled") {
        setUploadedMaterials(materialsResult.value.data.materials || []);
      } else {
        setError("Uploaded materials are temporarily unavailable. Built-in library is still available.");
      }

      if (coursesResult.status === "fulfilled") {
        setCourseRecords(
          Array.isArray(coursesResult.value.data)
            ? coursesResult.value.data
            : []
        );
      } else {
        setCourseError("Class-specific subjects could not be loaded. Showing the built-in subject list.");
      }

      setLoading(false);
    };

    loadLibraryData();

    return () => {
      active = false;
    };
  }, []);

  const subjects = useMemo(() => {
    const configuredSubjects = [
      ...courseRecords
        .filter((course) =>
          course.classLevel &&
          isMaterialLevelMatch(course.classLevel, selectedLevel)
        )
        .map((course) => course.subject || course.title),
      ...uploadedMaterials
        .filter((material) =>
          material.classLevel &&
          isMaterialLevelMatch(material.classLevel, selectedLevel)
        )
        .map((material) => material.subject)
    ]
      .map(normalizeSubjectName)
      .filter(Boolean);

    return configuredSubjects.length
      ? [...new Map(configuredSubjects.map((subject) => [
          getSubjectKey(subject),
          subject
        ])).values()]
      : getSubjectsForLevel(selectedLevel);
  }, [courseRecords, uploadedMaterials, selectedLevel]);

  const units = useMemo(
    () => getUnitsForSubject(selectedSubject),
    [selectedSubject]
  );

  const translateUnitDescription = (unit) => t(unit.description, {
    unit: t(unit.descriptionValues.unit),
    subject: t(unit.descriptionValues.subject)
  });

  const filteredUnits = useMemo(() => {
    const q = search.trim().toLowerCase();

    return units.filter((unit) =>
      !q ||
      t(unit.title).toLowerCase().includes(q) ||
      translateUnitDescription(unit).toLowerCase().includes(q) ||
      t(selectedSubject).toLowerCase().includes(q)
    );
  }, [units, search, selectedSubject, t]);

  const matchingUploads = useMemo(() => {
    return uploadedMaterials.filter((material) => {
      const levelMatch = isMaterialLevelMatch(
        material.classLevel,
        selectedLevel
      );

      const subjectMatch =
        !material.subject ||
        !selectedSubject ||
        getSubjectKey(material.subject) === getSubjectKey(selectedSubject);

      return levelMatch && subjectMatch;
    });
  }, [uploadedMaterials, selectedLevel, selectedSubject]);

  const chooseLevel = (level) => {
    setSelectedLevel(level);
    setSelectedSubject("");
    setSelectedUnit(null);
    setSearch("");
  };

  useEffect(() => {
    if (selectedSubject) {
      subjectSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  }, [selectedSubject]);

  const officialResource = getOfficialResource(syllabus, selectedLevel);

  const openPdfPortal = () => {
    window.open(
      officialResource.url,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const openVideo = (unit) => {
    const url = getVideoSearchUrl(
      t(syllabus),
      t(selectedLevel),
      t(selectedSubject),
      { ...unit, title: t(unit.title) }
    );

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const downloadUploadedPdf = async (material) => {
    try {
      if (material.resourceType === "link") {
        window.open(material.resourceUrl, "_blank", "noopener,noreferrer");
        return;
      }

      const response = await api.get(
        `/study-materials/${material._id}/download`,
        { responseType: "blob" }
      );

      const blob = new Blob([response.data], {
        type: "application/pdf"
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = material.fileName || "study-material.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch {
      alert(t("Unable to download this material."));
    }
  };

  return (
    <div className="library-page" style={{ paddingBottom: 40 }}>

      {/* HEADER */}

      <div className="page-heading">
        <div>
          <span className="eyebrow">{t("EDU TRIBE SMART LEARNING")}</span>
          <h1>{t("Digital Learning Library")}</h1>
          <p>
          {t("Preloaded subjects, learning units, lessons, textbooks and video resources.")}
          </p>
        </div>

        <div className="course-search">
          <Search size={17} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("Search subjects and lessons...")}
          />
        </div>
      </div>

      {/* SYLLABUS SELECTOR */}

      <section className="library-filter-card">
        <h2>{t("Select syllabus")}</h2>
        <div className="library-syllabus-options">
          {SYLLABUSES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setSyllabus(item);
                setSelectedSubject("");
                setSelectedUnit(null);
              }}
              className={syllabus === item ? "selected" : ""}
            >
              {t(item)}
            </button>
          ))}
        </div>
      </section>

      {/* LEVEL SELECTOR */}

      <section className="library-level-filter">
        <label htmlFor="library-level">
          <span className="eyebrow">{t("CHOOSE YOUR LEARNING LEVEL")}</span>
          <strong>{t("Show subjects for")}</strong>
        </label>
        <select
          id="library-level"
          value={selectedLevel}
          onChange={(event) => chooseLevel(event.target.value)}
        >
          {LEVELS.map((level) => (
            <option key={level.name} value={level.name}>
              {t(level.name)}
            </option>
          ))}
        </select>
      </section>

      {/* SUBJECTS */}

      <section className="library-subjects">
        <span className="eyebrow">{t("PRELOADED SUBJECTS")}</span>
        <h2>
          {t(selectedLevel)} {t("Subjects")}
        </h2>

        {courseError && <p className="library-data-notice">{t(courseError)}</p>}

        {subjects.length === 0 ? (
          <p className="notice">
            {t("No subjects are configured for {level} yet. Ask your administrator to add this class's subjects.", {
              level: t(selectedLevel)
            })}
          </p>
        ) : (
          <div className="library-subject-grid">
          {subjects.map((subject) => (
            <button
              key={subject}
              type="button"
              onClick={() => {
                setSelectedSubject(subject);
                setSelectedUnit(null);
              }}
              className={`library-subject-card${selectedSubject === subject ? " selected" : ""}`}
            >
              <BookOpen size={23} aria-hidden="true" />
              <span>
                <strong>{t(subject)}</strong>
                <small>{t("Open study materials and lessons")}</small>
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          ))}
          </div>
        )}
      </section>

      {selectedSubject && (
        <section
          className="library-selected-subject"
          ref={subjectSectionRef}
          aria-live="polite"
        >
          <div className="library-selected-heading">
            <div>
              <span className="eyebrow">{t("CLASS MATERIALS")}</span>
              <h2>{t(selectedSubject)}</h2>
              <p>{t(selectedLevel)} · {t(selectedSubject)} {t("resources")}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedSubject("");
                setSelectedUnit(null);
              }}
            >
              {t("Back to subjects")}
            </button>
          </div>

          {loading && <p className="library-data-notice">{t("Loading study materials...")}</p>}
          {error && <p className="library-data-notice">{t(error)}</p>}

          {!loading && matchingUploads.length === 0 ? (
            <p className="notice">
              {t("No uploaded materials for {level} {subject} yet. Built-in lessons and official textbook links are available below.", {
                level: t(selectedLevel),
                subject: t(selectedSubject)
              })}
            </p>
          ) : (
            <div className="library-material-grid">
              {matchingUploads.map((material) => (
                <article className="resource-card library-material-card" key={material._id}>
                  <FileText size={22} aria-hidden="true" />
                  <div>
                    <h3>{material.title}</h3>
                    <p>
                      {[t(material.classLevel || selectedLevel), t(material.subject || "General"), t(material.chapter)]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {material.description && <small>{material.description}</small>}
                  </div>
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => downloadUploadedPdf(material)}
                  >
                    {material.resourceType === "link"
                      ? <ExternalLink size={16} />
                      : <Download size={16} />}
                    {material.resourceType === "link"                     ? t("Open material") : t("Download PDF")}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* UNITS */}

      {selectedSubject && (
        <section style={{ marginBottom: 28 }}>
          <span className="eyebrow">{t("CHAPTERS AND LEARNING UNITS")}</span>
          <h2 style={{ margin: "8px 0 16px" }}>
            {t(selectedSubject)}
          </h2>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
            gap: 14
          }}>
            {filteredUnits.map((unit) => (
              <article
                key={unit.id}
                className="resource-card"
                style={{
                  padding: 18,
                  border: selectedUnit?.id === unit.id
                    ? "2px solid #315f45"
                    : undefined
                }}
              >
                <div className="resource-icon mint">
                  <BookMarked size={23} />
                </div>

                <h3 style={{ marginTop: 12 }}>{t(unit.title)}</h3>

                <p style={{ marginTop: 8, fontSize: 13 }}>
                  {translateUnitDescription(unit)}
                </p>

                <button
                  type="button"
                  className="primary-button"
                  style={{ marginTop: 14, cursor: "pointer" }}
                  onClick={() => setSelectedUnit(unit)}
                >
                  <BookOpen size={16} />
                  {t("Open Lesson")}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* LESSON DETAILS */}

      {selectedUnit && (
        <section
          className="resource-card"
          style={{
            padding: 22,
            marginBottom: 28,
            border: "1px solid #cbdccb"
          }}
        >
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            alignItems: "center"
          }}>
            <div>
              <span className="eyebrow">{t("LESSON DETAILS")}</span>
              <h2 style={{ marginTop: 8 }}>{t(selectedUnit.title)}</h2>
              <p>{t(selectedLevel)} · {t(selectedSubject)}</p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedUnit(null)}
              aria-label={t("Close lesson")}
              style={{
                border: "1px solid #ddd",
                background: "white",
                padding: 9,
                borderRadius: 8,
                cursor: "pointer"
              }}
            >
              <X size={18} />
            </button>
          </div>

          <div style={{
            padding: 16,
            background: "#f5f8f5",
            borderRadius: 10,
            marginTop: 18
          }}>
            <h3>{t("Lesson Overview")}</h3>
            <p style={{ marginTop: 8 }}>
              {translateUnitDescription(selectedUnit)}
            </p>

            <h3 style={{ marginTop: 18 }}>{t("What you will learn")}</h3>
            <ul style={{ lineHeight: 1.9, paddingLeft: 22 }}>
              <li>{t("Understand the basic concepts of {subject}.", {
                subject: t(selectedSubject)
              })}</li>
              <li>{t("Learn important terms and definitions.")}</li>
              <li>{t("Study examples and practical applications.")}</li>
              <li>{t("Practise questions and revise key points.")}</li>
            </ul>
          </div>

          <div style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            marginTop: 18
          }}>
            <button
              type="button"
              className="primary-button"
              onClick={openPdfPortal}
              style={{ cursor: "pointer" }}
            >
              <Download size={17} />
              {t("Official Textbook / PDF")}
            </button>

            <button
              type="button"
              className="primary-button"
              onClick={() => openVideo(selectedUnit)}
              style={{ cursor: "pointer" }}
            >
              <PlayCircle size={17} />
              {t("Watch Video Lesson")}
            </button>
          </div>

          <p style={{ fontSize: 12, marginTop: 12, color: "#66766b" }}>
            {t("Textbook links open the official education portal. Video button searches for matching lessons on YouTube.")}
          </p>
        </section>
      )}

      {/* OFFICIAL RESOURCES */}

      <section style={{ marginBottom: 28 }}>
        <span className="eyebrow">{t("OFFICIAL STUDY MATERIALS")}</span>
        <h2 style={{ margin: "8px 0 14px" }}>
          {t(officialResource.name)}
        </h2>

        <article className="resource-card" style={{ padding: 20 }}>
          <p>
            {t("Open the official textbook portal for the selected syllabus and education level.")}
          </p>

          <a
            href={officialResource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="primary-button"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              marginTop: 14,
              textDecoration: "none"
            }}
          >
            <ExternalLink size={16} />
            {t("Open Official Textbooks")}
          </a>
        </article>

        {selectedLevel.startsWith("Degree") ||
        selectedLevel.startsWith("PG") ? (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))",
            gap: 14,
            marginTop: 14
          }}>
            {HIGHER_PORTALS.map((portal) => (
              <article
                className="resource-card"
                key={portal.name}
                style={{ padding: 18 }}
              >
                <GraduationCap size={23} />
                <h3 style={{ marginTop: 9 }}>{t(portal.name)}</h3>
                <p style={{ fontSize: 13 }}>{t(portal.description)}</p>
                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: "inline-block", marginTop: 10 }}
                >
                  {t("Open Resource")} <ExternalLink size={14} />
                </a>
              </article>
            ))}
          </div>
        ) : null}
      </section>

      {/* OPTIONAL ADMIN MATERIALS */}

      {!selectedSubject && <section style={{ marginBottom: 28 }}>
        <span className="eyebrow">{t("ADDITIONAL EDU TRIBE MATERIALS")}</span>
        <h2 style={{ margin: "8px 0 14px" }}>
          {t("Uploaded PDFs and Videos")}
        </h2>

        {loading && (
          <p><RefreshCw size={15} /> {t("Loading additional materials...")}</p>
        )}

        {error && (
          <p style={{ fontSize: 13, color: "#66766b" }}>{t(error)}</p>
        )}

        {!loading && matchingUploads.length === 0 && (
          <p className="notice">
            {t("No additional uploaded materials. Your built-in library is available above.")}
          </p>
        )}

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
          gap: 14
        }}>
          {matchingUploads.map((material) => (
            <article
              className="resource-card"
              key={material._id}
              style={{ padding: 18 }}
            >
              <FileText size={23} />
              <h3 style={{ marginTop: 10 }}>{material.title}</h3>
              <p style={{ fontSize: 13 }}>
                {t(material.subject)} · {t(material.chapter)}
              </p>

              <button
                type="button"
                className="primary-button"
                onClick={() => downloadUploadedPdf(material)}
                style={{ marginTop: 12, cursor: "pointer" }}
              >
                {material.resourceType === "link"
                  ? <ExternalLink size={16} />
                  : <Download size={16} />}
                {t("Open / Download")}
              </button>
            </article>
          ))}
        </div>
      </section>}

      <div className="notice">
        {t("EDU TRIBE built-in catalog works without admin uploads. Official textbook and video resources are provided through their respective education portals. Unit titles in this starter catalog are learning units, not verified textbook chapter titles.")}
      </div>
    </div>
  );
}
