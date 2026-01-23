import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import HomePage from "./pages/HomePage";
import CreatePostPage from "./pages/CreatePostPage";
import PostDetailsPage from "./pages/PostDetailsPage";

import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import UpdateProfilePage from "./pages/UpdateProfilePage";

import { getAccessToken, clearTokens } from "./api";
import { LangContext } from "./themeLang.jsx"; // ✅ ważne: ta sama ścieżka co w main.jsx

function RequireAuth({ children }) {
  const token = getAccessToken();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function TopBar() {
  const navigate = useNavigate();
  const { t } = React.useContext(LangContext); // ✅ bierzemy tłumaczenia z contextu

  const handleLogout = () => {
    // Stabilnie i bezpiecznie: zawsze wyloguje UI
    clearTokens();
    navigate("/login");
  };

  return (
    <header
      style={{
        display: "flex",
        gap: 12,
        alignItems: "center",
        marginBottom: 16,
      }}
    >
      <Link to="/" style={{ textDecoration: "none", fontWeight: 700 }}>
        {t("home")}
      </Link>

      <Link to="/create" style={{ textDecoration: "none" }}>
        {t("createPost")}
      </Link>

      <Link to="/profile" style={{ textDecoration: "none" }}>
        {t("profile")}
      </Link>

      <Link to="/settings" style={{ textDecoration: "none" }}>
        {t("settings")}
      </Link>

      <button style={{ marginLeft: "auto" }} onClick={handleLogout}>
        {t("logout")}
      </button>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div
        style={{
          maxWidth: 900,
          margin: "0 auto",
          padding: 16,
          fontFamily: "Arial",
        }}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/"
            element={
              <RequireAuth>
                <TopBar />
                <HomePage />
              </RequireAuth>
            }
          />

          <Route
            path="/create"
            element={
              <RequireAuth>
                <TopBar />
                <CreatePostPage />
              </RequireAuth>
            }
          />

          <Route
            path="/posts/:id"
            element={
              <RequireAuth>
                <TopBar />
                <PostDetailsPage />
              </RequireAuth>
            }
          />

          <Route
            path="/profile"
            element={
              <RequireAuth>
                <TopBar />
                <ProfilePage />
              </RequireAuth>
            }
          />

          <Route
            path="/settings"
            element={
              <RequireAuth>
                <TopBar />
                <SettingsPage />
              </RequireAuth>
            }
          />

          <Route
            path="/update-profile"
            element={
              <RequireAuth>
                <TopBar />
                <UpdateProfilePage />
              </RequireAuth>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
