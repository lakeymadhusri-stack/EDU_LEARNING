
import { Routes, Route, Navigate, Link, useParams } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";

import Courses from "./pages/Courses";
import CourseDetails from "./pages/CourseDetails";
import Library from "./pages/Library";
import Quizzes from "./pages/Quizzes";
import Tutor from "./pages/Tutor";
import Exams from "./pages/Exams";
import Auth from "./pages/Auth";
import QuizAttempt from "./pages/QuizAttempt";
import { useLanguage } from "./context/LanguageContext";

const examData = {
  "appsc-tspsc": {
    title: "APPSC & TSPSC",
    description: "State public service examinations",
    subjects: ["General Studies", "Indian History", "Indian Polity", "Geography", "Current Affairs"],
  },
  upsc: {
    title: "UPSC",
    description: "Civil services preparation",
    subjects: ["General Studies", "Indian History", "Indian Polity", "Geography", "Economy", "Current Affairs"],
  },
  "ssc-railways": {
    title: "SSC & Railways",
    description: "Staff selection and RRB exams",
    subjects: ["General Intelligence", "Quantitative Aptitude", "English", "General Awareness"],
  },
  police: {
    title: "Police Constable & SI",
    description: "Uniformed services preparation",
    subjects: ["General Studies", "Reasoning", "Arithmetic", "Current Affairs"],
  },
  "neet-jee": {
    title: "NEET & JEE",
    description: "Medical and engineering entrance",
    subjects: ["Physics", "Chemistry", "Mathematics / Biology"],
  },
  "tet-dsc": {
    title: "TET & DSC",
    description: "Teacher eligibility and recruitment",
    subjects: ["Child Development", "Teaching Methodology", "Language", "Mathematics", "Environmental Studies"],
  },
};

function ExamPreparation() {
  const { examId } = useParams();
  const exam = examData[examId];
  const { t } = useLanguage();

  if (!exam) {
    return <Navigate to="/exams" replace />;
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">{t("EXAM PREPARATION")}</span>
          <h1>{exam.title}</h1>
          <p>{t(exam.description)}</p>
        </div>
      </div>

      <div className="exam-card">
        <h3>{t("Preparation subjects")}</h3>
        <p>{t("Choose a subject and start preparing.")}</p>

        <ul>
          {exam.subjects.map((subject) => (
            <li key={subject}>{t(subject)}</li>
          ))}
        </ul>

        <p>
          {t("Study materials, mock tests and official exam notifications can be added to this section.")}
        </p>
      </div>

      <p style={{ marginTop: "20px" }}>
        <Link to="/exams">← {t("Back to Competitive Exam Centre")}</Link>
      </p>
    </div>
  );
}

function Protected({ children, role }) {
  const { user, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="loading-screen">
        {t("Preparing your learning space...")}
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to={role === "admin" ? "/admin/login" : "/login"}
        replace
      />
    );
  }

  if (role && user.role !== role) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin" : "/"}
        replace
      />
    );
  }

  return children;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="loading-screen">
        {t("Preparing your learning space...")}
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={user.role === "admin" ? "/admin" : "/"}
      replace
    />
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={<Auth accountType="student" />}
      />

      <Route
        path="/admin/login"
        element={<Auth accountType="admin" />}
      />

      <Route
        path="/register"
        element={
          <Auth mode="register" accountType="student" />
        }
      />

      <Route
        path="/admin"
        element={
          <Protected role="admin">
            <AdminDashboard />
          </Protected>
        }
      />

      <Route
        element={
          <Protected role="student">
            <Layout />
          </Protected>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/courses" element={<Courses />} />
        <Route
          path="/courses/:courseId"
          element={<CourseDetails />}
        />
        <Route path="/library" element={<Library />} />
        <Route path="/quizzes" element={<Quizzes />} />
        <Route path="/tutor" element={<Tutor />} />
        <Route path="/exams" element={<Exams />} />

        {/* Individual exam preparation pages */}
        <Route
          path="/exams/:examId"
          element={<ExamPreparation />}
        />

        <Route
          path="/quizzes/:quizId"
          element={<QuizAttempt />}
        />
      </Route>

      <Route
        path="*"
        element={<HomeRedirect />}
      />
    </Routes>
  );
}
