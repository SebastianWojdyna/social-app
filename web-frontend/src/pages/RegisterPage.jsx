import React, { useState } from "react";
import { registerUser } from "../api";
import { Link, useNavigate } from "react-router-dom";
import { LangContext } from "../themeLang";

export default function RegisterPage() {
  const { t } = React.useContext(LangContext);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await registerUser({ username, password, email });
      setMsg(t("accountCreated"));
      setTimeout(() => navigate("/login"), 700);
    } catch (err) {
      setMsg(err.message || t("registerError"));
    }
  };

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
      <h2>{t("register")}</h2>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder={t("username")}
        />
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("emailOptional")}
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t("password")}
          type="password"
        />

        <button type="submit">{t("signUp")}</button>
        {msg && (
          <div style={{ color: msg === t("accountCreated") ? "green" : "crimson" }}>
            {msg}
          </div>
        )}
      </form>

      <div style={{ marginTop: 12 }}>
        {t("haveAccount")} <Link to="/login">{t("loginLink")}</Link>
      </div>
    </div>
  );
}
