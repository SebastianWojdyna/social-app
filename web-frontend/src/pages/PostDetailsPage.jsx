import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getPost, likePost, addComment } from "../api";
import { LangContext } from "../themeLang";

export default function PostDetailsPage() {
  const { t } = React.useContext(LangContext);

  const { id } = useParams();
  const postId = Number(id);

  const [post, setPost] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [msg, setMsg] = useState("");

  const load = async () => {
    setMsg("");
    try {
      const p = await getPost(postId);
      setPost(p);
    } catch (e) {
      setMsg(e.message || t("error"));
    }
  };

  useEffect(() => {
    load();
  }, [postId]);

  const onToggleLike = async () => {
    setMsg("");
    try {
      await likePost(postId); // toggle: 201 lub 204
      await load(); // odśwież
    } catch (e) {
      setMsg(e.message || t("likeError"));
    }
  };

  const onAddComment = async (e) => {
    e.preventDefault();
    setMsg("");

    const text = newComment.trim();
    if (!text) return;

    try {
      await addComment({ postId, content: text });
      setNewComment("");
      await load();
    } catch (e) {
      setMsg(e.message || t("commentError"));
    }
  };

  if (!post) return <div>{t("loading")}</div>;

  const comments = Array.isArray(post.comments) ? post.comments : [];
  const likesCount = Array.isArray(post.likes) ? post.likes.length : 0;
  const liked = Boolean(post.requestUserLiked);

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
      <h2>Post #{post.id}</h2>

      {msg && <div style={{ color: "crimson", marginBottom: 12 }}>{msg}</div>}

      <div style={{ marginBottom: 10 }}>{post.content}</div>

      {Array.isArray(post.attachments) && post.attachments.length > 0 && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          {post.attachments.map((a) => (
            <img
              key={a.id}
              src={a.attachment}
              alt="attachment"
              style={{ width: 160, height: 160, objectFit: "cover", borderRadius: 8 }}
            />
          ))}
        </div>
      )}

      <button onClick={onToggleLike}>
        {liked ? t("unlike") : t("like")} ({likesCount})
      </button>

      <hr style={{ margin: "16px 0" }} />

      <h3>
        {t("comments")} ({comments.length})
      </h3>

      <form onSubmit={onAddComment} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder={t("writeComment")}
          style={{ flex: 1 }}
        />
        <button type="submit">{t("add")}</button>
      </form>

      <div style={{ display: "grid", gap: 8 }}>
        {comments.map((c) => (
          <div key={c.id} style={{ border: "1px solid #eee", borderRadius: 10, padding: 10 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 6 }}>
              <img
                src={c.creator?.userprofile?.image}
                alt="profile"
                style={{ width: 32, height: 32, borderRadius: 999, objectFit: "cover" }}
              />
              <div style={{ fontSize: 13, opacity: 0.8 }}>
                {c.creator?.username || t("unknown")}
              </div>
              <div style={{ fontSize: 12, opacity: 0.6, marginLeft: "auto" }}>
                {c.createdDate ? new Date(c.createdDate).toLocaleString() : ""}
              </div>
            </div>

            <div>{c.content}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
