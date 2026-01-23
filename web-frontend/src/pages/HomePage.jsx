import React, { useEffect, useState } from "react";
import { getPosts } from "../api";
import { Link } from "react-router-dom";
import { LangContext } from "../themeLang";

export default function HomePage() {
  const { t } = React.useContext(LangContext);

  const [data, setData] = useState(null);
  const [pagePath, setPagePath] = useState("/api/posts/");
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    try {
      const res = await getPosts(pagePath);
      setData(res);
    } catch (e) {
      setError(e.message || t("error"));
    }
  };

  useEffect(() => {
    load();
  }, [pagePath]);

  const posts = data?.results || [];

  const prevPath = data?.previous ? new URL(data.previous).pathname + new URL(data.previous).search : null;
  const nextPath = data?.next ? new URL(data.next).pathname + new URL(data.next).search : null;

  return (
    <div>
      <h2>{t("postsTitle")}</h2>
      {error && <div style={{ color: "crimson", marginBottom: 12 }}>{error}</div>}

      <div style={{ display: "grid", gap: 12 }}>
        {posts.map((p) => (
          <div key={p.id} style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>
              <Link to={`/posts/${p.id}`} style={{ textDecoration: "none" }}>
                Post #{p.id}
              </Link>
            </div>

            <div style={{ marginBottom: 8 }}>{p.content}</div>

            {Array.isArray(p.attachments) && p.attachments.length > 0 && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {p.attachments.map((a) => (
                  <img
                    key={a.id}
                    src={a.attachment}
                    alt="attachment"
                    style={{ width: 120, height: 120, objectFit: "cover", borderRadius: 8 }}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button onClick={() => prevPath && setPagePath(prevPath)} disabled={!prevPath}>
          {t("prev")}
        </button>
        <button onClick={() => nextPath && setPagePath(nextPath)} disabled={!nextPath}>
          {t("next")}
        </button>
      </div>
    </div>
  );
}
