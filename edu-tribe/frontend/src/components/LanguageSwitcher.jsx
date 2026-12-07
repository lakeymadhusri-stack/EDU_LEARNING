import { Languages } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <label className="language-switcher">
      <Languages size={17} aria-hidden="true" />
      <span className="language-switcher-label">{t("Language")}</span>
      <select
        aria-label={t("Display language")}
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
      >
        <option value="en">{t("English")}</option>
        <option value="te">{t("Telugu")}</option>
      </select>
    </label>
  );
}
