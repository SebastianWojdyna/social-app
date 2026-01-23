import React from "react";
import { Link } from "react-router-dom";
import { getMyProfile } from "../api";
import { LangContext } from "../themeLang";

export default function ProfilePage() {
  const { t } = React.useContext(LangContext);
  const [data, setData] = React.useState(null);
  const [err, setErr] = React.useState("");

  const load = async () => {
    try {
      setErr("");
      const res = await getMyProfile();
      setData(res);
    } catch (e) {
      console.error(e);
      setErr(e.message);
    }
  };

  React.useEffect(() => {
    load();
  }, []);

  const posts = data?.user_posts ? [...data.user_posts].reverse() : [];

  return (
    <div>
      <h1>{t("profile")}</h1>

      {err && <div style={{ color: "tomato" }}>{err}</div>}
      {!data ? (
        <div>{t("loading")}</div>
      ) : (
        <>
          <div style={{ width: 360, border: "1px solid #333", borderRadius: 12, padding: 16, marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <img
                src={data?.userprofile?.image}
                alt="avatar"
                style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover" }}
              />
              <div>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{data.username}</div>
                <div style={{ opacity: 0.8 }}>{data.email || "-"}</div>
              </div>
            </div>
          </div>

          {posts.map((p) => (
            <div key={p.id} style={{ width: 360, border: "1px solid #333", borderRadius: 12, padding: 16, marginBottom: 12 }}>
              <Link to={`/posts/${p.id}`} style={{ fontWeight: 700 }}>
                Post #{p.id}
              </Link>
              <div style={{ marginTop: 8 }}>{p.content}</div>

              {p.attachments?.length > 0 && (
                <img
                  src={p.attachments[0].attachment}
                  alt="post"
                  style={{ marginTop: 10, width: "100%", borderRadius: 12 }}
                />
              )}

              <div style={{ marginTop: 10, opacity: 0.9 }}>
                ❤️ {p.likes?.length || 0} &nbsp; 💬 {p.comments?.length || 0}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
