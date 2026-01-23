import React, { useState } from "react";
import { createPost } from "../api";
import { useNavigate } from "react-router-dom";
import { LangContext } from "../themeLang";

export default function CreatePostPage() {
  const { t } = React.useContext(LangContext);

  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (!content.trim()) {
      setMsg(t("descriptionRequired"));
      return;
    }

    try {
      await createPost({ content, file });
      navigate("/");
    } catch (err) {
      setMsg(err.message || t("createPostError"));
    }
  };

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
      <h2>{t("createPost")}</h2>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={t("descriptionPlaceholder")}
          rows={4}
        />

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />

        <button type="submit">{t("create")}</button>
        {msg && <div style={{ color: "crimson" }}>{msg}</div>}
      </form>
    </div>
  );
}
