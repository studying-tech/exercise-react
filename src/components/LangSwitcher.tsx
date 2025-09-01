import React from "react";
import { useI18n } from "../i18n";

const LangSwitcher: React.FC = () => {
  const { lang, setLang } = useI18n();

  return (
    <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <span style={{ fontSize: 12, opacity: 0.8 }}>Language</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as "ja" | "en")}
        aria-label="Language"
      >
        <option value="ja">日本語</option>
        <option value="en">English</option>
      </select>
    </label>
  );
};

export default LangSwitcher;
