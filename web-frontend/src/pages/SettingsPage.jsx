import React from "react";
import { useNavigate } from "react-router-dom";
import { ThemeContext, LangContext } from "../themeLang";

export default function SettingsPage() {
  const { isDark, toggleTheme } = React.useContext(ThemeContext);
  const { lang, setLang, t } = React.useContext(LangContext);
  const navigate = useNavigate();

  return (
    <div>
      <h1>{t("settings")}</h1>

      <div style={{ width: 360, border: "1px solid #333", borderRadius: 12, padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
          <div>{t("darkTheme")}</div>
          <input type="checkbox" checked={isDark} onChange={toggleTheme} />
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 8 }}>{t("language")}</div>
          <select value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="pl">PL</option>
            <option value="en">EN</option>
          </select>
        </div>

        <button
          onClick={() => navigate("/update-profile")}
          style={{
            width: "100%",
            padding: 10,
            borderRadius: 10,
            border: "1px solid #555",
            background: "transparent",
            color: "inherit",
            cursor: "pointer",
          }}
        >
          {t("updateProfile")}
        </button>
      </div>
    </div>
  );
}
