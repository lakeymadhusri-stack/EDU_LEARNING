
import { useEffect, useState } from "react";
import { BrainCircuit, Send, Sparkles, Languages, ExternalLink } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

export default function Tutor() {
  const { language, t } = useLanguage();
  const [question, setQuestion] = useState("");
  const [answerLanguage, setAnswerLanguage] = useState(language);
  const [answer, setAnswer] = useState("");
  const [provider, setProvider] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setAnswerLanguage(language);
  }, [language]);

  const ask = async (e) => {
    e.preventDefault();
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || busy) return;

    setBusy(true);
    setError("");
    setAnswer("");
    setProvider("");

    try {
      const { data } = await api.post(
        "/ai/tutor",
        { question: trimmedQuestion, language: answerLanguage, level: "school" },
        { timeout: 45000 }
      );

      if (!data?.answer) {
        throw new Error("The AI provider returned an empty answer.");
      }

      setAnswer(data.answer);
      setProvider(data.provider || "AI Tutor");
    } catch (err) {
      console.error("Tutor request failed:", err);

      if (err.code === "ECONNABORTED") {
        setError("Request timed out. Please try again.");
      } else if (err.response?.status === 401) {
        setError("Your session may have expired. Please log in again.");
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Could not reach the AI Tutor. Please try again."
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const suggestions = [
    "Explain fractions with examples",
    "What is photosynthesis?",
    "Help me understand Newton's laws",
    "Explain the Indian Constitution basics",
  ];

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">{t("YOUR PERSONAL LEARNING COMPANION")}</span>
          <h1>{t("AI Smart Tutor")} <span className="ai-badge">BETA</span></h1>
          <p>{t("Ask freely. Understand deeply. Learn confidently.")}</p>
        </div>
      </div>

      <div className="tutor-layout">
        <section className="tutor-main">
          <div className="tutor-welcome">
            <div className="tutor-orb"><BrainCircuit size={34} /></div>
            <span className="eyebrow">{t("HELLO, CURIOUS MIND")}</span>
            <h2>{t("What would you like")}<br />{t("to understand today?")}</h2>
            <p>{t("Ask a question and get a step-by-step explanation in your preferred language.")}</p>
          </div>

          <form className="ask-box" onSubmit={ask}>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={t("For example: Explain photosynthesis with a simple example...")}
              rows={4}
              disabled={busy}
            />

            <div className="ask-controls">
              <label>
                <Languages size={16} />
                <select value={answerLanguage} onChange={(e) => setAnswerLanguage(e.target.value)} disabled={busy}>
                  <option value="en">{t("Simple English")}</option>
                  <option value="te">తెలుగు</option>
                </select>
              </label>

              <button type="submit" className="primary-button" disabled={busy || !question.trim()}>
                {busy ? t("Thinking...") : t("Ask tutor")}
                <Send size={16} />
              </button>
            </div>
          </form>

          {busy && <div className="notice" role="status">{t("Your tutor is preparing an answer. Please wait...")}</div>}
          {error && <div className="notice" role="alert">{t(error)}</div>}

          {answer && (
            <div className="answer-card">
              <div className="answer-head">
                <b><Sparkles size={17} /> {t("Your explanation")}</b>
                <span>Powered by {provider}</span>
              </div>

              <div className="answer-text">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    a: ({ href, children, ...props }) => {
                      const safeUrl = /^https?:\/\//i.test(href || "");
                      return safeUrl ? (
                        <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
                          {children} <ExternalLink size={13} style={{ display: "inline" }} />
                        </a>
                      ) : <span>{children}</span>;
                    },
                  }}
                >
                  {answer}
                </ReactMarkdown>
              </div>

              <small>
                {t("AI can make mistakes. Verify important information with your teacher or approved learning material.")}
              </small>
            </div>
          )}
        </section>

        <aside className="tutor-aside">
          <h3>{t("Try asking")}</h3>
          {suggestions.map((item) => (
            <button type="button" key={item} disabled={busy} onClick={() => setQuestion(item)}>
              {t(item)}<span>↗</span>
            </button>
          ))}

          <div className="tutor-tip">
            <Sparkles size={18} />
            <b>{t("Learning tip")}</b>
            <p>{t("Ask follow-up questions. The best way to learn is to stay curious.")}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}