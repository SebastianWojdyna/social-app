import React from "react";
import { LangContext } from "../themeLang";
import { getMyProfile, updateMyProfileJson, updateMyAvatar } from "../api";

export default function UpdateProfilePage() {
  const { t } = React.useContext(LangContext);

  const [email, setEmail] = React.useState("");
  const [username, setUsername] = React.useState("");
  const [profileImageUrl, setProfileImageUrl] = React.useState("");
  const [selectedFile, setSelectedFile] = React.useState(null);

  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");

  const [msg, setMsg] = React.useState("");
  const [err, setErr] = React.useState("");

  const load = async () => {
    try {
      setErr("");
      setMsg("");
      const data = await getMyProfile();
      setEmail(data?.email || "");
      setUsername(data?.username || "");
      setProfileImageUrl(data?.userprofile?.image || "");
    } catch (e) {
      console.error(e);
      setErr(e.message);
    }
  };

  React.useEffect(() => {
    load();
  }, []);

  const handleUpdateUserData = async () => {
    setErr("");
    setMsg("");

    if (!email || !username) {
      setErr(t("allFieldsRequired"));
      return;
    }

    try {
      await updateMyProfileJson({ email, username });
      setMsg(t("userDataUpdateSuccess"));
      await load();
    } catch (e) {
      console.error(e);
      setErr(e.details || e.message);
    }
  };

  const handleChangePassword = async () => {
    setErr("");
    setMsg("");

    if (!newPassword || !confirmPassword) {
      setErr(t("allFieldsRequired"));
      return;
    }
    if (newPassword !== confirmPassword) {
      setErr(t("passwordMismatch"));
      return;
    }

    try {
      await updateMyProfileJson({ password: newPassword });
      setMsg(t("passwordUpdateSuccess"));
      setNewPassword("");
      setConfirmPassword("");
    } catch (e) {
      console.error(e);
      setErr(e.details || e.message);
    }
  };

  const handleSaveImage = async () => {
    setErr("");
    setMsg("");

    if (!selectedFile) return;

    try {
      await updateMyAvatar(selectedFile);
      setMsg(t("userImageUpdateSuccess"));
      setSelectedFile(null);
      await load();
    } catch (e) {
      console.error(e);
      setErr(e.details || e.message);
    }
  };

  return (
    <div>
      <h1>{t("updateProfile")}</h1>

      {err && <pre style={{ color: "tomato", whiteSpace: "pre-wrap" }}>{String(err)}</pre>}
      {msg && <div style={{ color: "#3fb950" }}>{msg}</div>}

      <div style={{ width: 360, border: "1px solid #333", borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <img
            src={profileImageUrl}
            alt="avatar"
            style={{ width: 96, height: 96, borderRadius: "50%", objectFit: "cover" }}
          />
          <div>
            <input type="file" accept="image/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
            <button
              onClick={handleSaveImage}
              disabled={!selectedFile}
              style={{ marginTop: 8, padding: "8px 12px", borderRadius: 10, cursor: "pointer" }}
            >
              {t("saveImage")}
            </button>
          </div>
        </div>

        <hr style={{ borderColor: "#333" }} />

        <h3 style={{ marginTop: 12 }}>{t("userData")}</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("email")} />
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder={t("username")} />
          <button onClick={handleUpdateUserData} style={{ padding: 10, borderRadius: 10, cursor: "pointer" }}>
            {t("update")}
          </button>
        </div>

        <hr style={{ borderColor: "#333", marginTop: 16 }} />

        <h3 style={{ marginTop: 12 }}>{t("password")}</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder={t("newPassword")}
            type="password"
          />
          <input
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={t("confirmPassword")}
            type="password"
          />
          <button onClick={handleChangePassword} style={{ padding: 10, borderRadius: 10, cursor: "pointer" }}>
            {t("changePassword")}
          </button>
        </div>
      </div>
    </div>
  );
}
