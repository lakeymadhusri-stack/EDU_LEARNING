import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import LanguageSwitcher from "../components/LanguageSwitcher";
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound
} from "lucide-react";

const classOptions = [
  ...Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`),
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

export default function Auth({ mode = "login", accountType = "student" }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const { t, setLanguage } = useLanguage();
  const navigate = useNavigate();

  const [role, setRole] = useState(accountType);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    preferredLanguage: "en",
    classLevel: ""
  });

  const change = (event) => {
    if (event.target.name === "preferredLanguage") {
      setLanguage(event.target.value);
    }

    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      if (isRegister) {
        await register(form);
        navigate("/");
      } else {
        await login({
          email: form.email,
          password: form.password,
          accountType: role
        });
        navigate(role === "admin" ? "/admin" : "/");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to continue. Please check your details and try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`auth-page${isRegister ? " auth-page-register" : ""}`}>
      <div className="auth-glow" aria-hidden="true" />
      <div className="auth-rings" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      <header className="auth-topbar">
        <Link className="auth-brand" to="/login" aria-label="EDU TRIBE home">
          <span className="auth-brand-mark"><BookOpen size={22} /></span>
          <span>
            <strong>EDU TRIBE</strong>
            <small>{t("SMART LEARNING")}</small>
          </span>
        </Link>

        <LanguageSwitcher />

        <div className="auth-top-link">
          <span>{t(isRegister ? "Already learning with us?" : "New to EDU TRIBE?")}</span>
          <Link to={isRegister ? "/login" : "/register"}>
            {t(isRegister ? "Sign in" : "Create account")}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main className="auth-main">
        <section className="auth-card" aria-labelledby="auth-heading">
          <div className="auth-emblem" aria-hidden="true">
            <BookOpen size={27} strokeWidth={2.2} />
          </div>

          <div className="auth-heading">
            <h1 id="auth-heading">
              {t(isRegister ? "Your next chapter starts here." : "Welcome back.")}
            </h1>
            <p>
              {t(isRegister
                ? "Create your account and make learning your superpower."
                : "Your next chapter awaits.")}
            </p>
          </div>

          {!isRegister && (
            <div className="auth-role-switch" aria-label="Choose account type">
              <button
                type="button"
                className={role === "student" ? "selected" : ""}
                aria-pressed={role === "student"}
                onClick={() => {
                  setRole("student");
                  setError("");
                }}
              >
                <GraduationCap size={18} />
                {t("Student")}
              </button>
              <button
                type="button"
                className={role === "admin" ? "selected" : ""}
                aria-pressed={role === "admin"}
                onClick={() => {
                  setRole("admin");
                  setError("");
                }}
              >
                <ShieldCheck size={18} />
                {t("Admin")}
              </button>
            </div>
          )}

          <form className="auth-form" onSubmit={submit}>
            {isRegister && (
              <label className="auth-field">
                <span className="auth-field-label">{t("Full name")}</span>
                <span className="auth-input-wrap">
                  <UserRound size={18} aria-hidden="true" />
                  <input
                    name="name"
                    value={form.name}
                    onChange={change}
                    placeholder={t("Enter your full name")}
                    autoComplete="name"
                    required
                  />
                </span>
              </label>
            )}

            <label className="auth-field">
              <span className="auth-field-label">{t("Email address")}</span>
              <span className="auth-input-wrap">
                <Mail size={18} aria-hidden="true" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={change}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </span>
            </label>

            <label className="auth-field">
              <span className="auth-field-label">{t("Password")}</span>
              <span className="auth-input-wrap">
                <LockKeyhole size={18} aria-hidden="true" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={change}
                  placeholder={t(isRegister ? "At least 8 characters" : "Enter your password")}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  minLength={isRegister ? 8 : undefined}
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={t(showPassword ? "Hide password" : "Show password")}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {isRegister && (
              <>
                <label className="auth-field">
                  <span className="auth-field-label">{t("Preferred language")}</span>
                  <select
                    name="preferredLanguage"
                    value={form.preferredLanguage}
                    onChange={change}
                  >
                    <option value="en">English</option>
                    <option value="te">తెలుగు</option>
                  </select>
                </label>

                <label className="auth-field">
                  <span className="auth-field-label">{t("Class / education level")}</span>
                  <select
                    name="classLevel"
                    value={form.classLevel}
                    onChange={change}
                    required
                  >
                    <option value="">{t("Select your class or level")}</option>
                    <optgroup label={t("School")}>
                      {classOptions.slice(0, 10).map((item) => (
                        <option key={item} value={item}>{t(item)}</option>
                      ))}
                    </optgroup>
                    <optgroup label={t("Intermediate")}>
                      {classOptions.slice(10, 15).map((item) => (
                        <option key={item} value={item}>{t(item)}</option>
                      ))}
                    </optgroup>
                    <optgroup label={t("Higher Education")}>
                      {classOptions.slice(15, 18).map((item) => (
                        <option key={item} value={item}>{t(item)}</option>
                      ))}
                    </optgroup>
                    <optgroup label={t("Competitive Exams and Skills")}>
                      {classOptions.slice(18).map((item) => (
                        <option key={item} value={item}>{t(item)}</option>
                      ))}
                    </optgroup>
                  </select>
                  <span className="auth-field-hint">
                    {t("We use this to show study materials for your level.")}
                  </span>
                </label>
              </>
            )}

            {error && (
              <div className="auth-error" role="alert">
                {t(error)}
              </div>
            )}

            <button className="auth-submit" type="submit" disabled={busy}>
              {busy
                ? t("Please wait...")
                : t(isRegister ? "Create student account" : "Sign in")}
              {!busy && <ArrowRight size={18} aria-hidden="true" />}
            </button>
          </form>

          {role === "admin" && !isRegister && (
            <p className="auth-notice">
              <ShieldCheck size={16} aria-hidden="true" />
              {t("Authorized administrators only")}
            </p>
          )}

          {isRegister && (
            <p className="auth-switch">
              {t("Already registered?")} <Link to="/login">{t("Sign in")}</Link>
            </p>
          )}
        </section>
      </main>

      <footer className="auth-footer">
        <span>{t("One platform. Unlimited learning.")}</span>
        <span>© 2026 EDU TRIBE</span>
      </footer>
    </div>
  );
}
