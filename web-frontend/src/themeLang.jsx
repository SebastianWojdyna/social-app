import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

// Jeden wspólny context na theme + language (dla prostoty)
const ThemeLangContext = createContext(null);

// ✅ KOMPATYBILNOŚĆ WSTECZNA
export const LangContext = ThemeLangContext;
export const ThemeContext = ThemeLangContext;

// ✅ Słowniki tłumaczeń (rozszerzone i realnie różne PL/EN)
const TRANSLATIONS = {
  pl: {
    home: "Strona główna",
    createPost: "Utwórz post",
    profile: "Profil",
    settings: "Ustawienia",
    logout: "Wyloguj",

    darkTheme: "Tryb ciemny",
    language: "Język",
    updateProfile: "Aktualizuj profil",
    loading: "Ładowanie...",

    // login/register
    login: "Logowanie",
    register: "Rejestracja",
    signIn: "Zaloguj",
    signUp: "Zarejestruj",
    username: "Nazwa użytkownika",
    password: "Hasło",
    email: "Email",
    emailOptional: "Email (opcjonalnie)",
    noAccount: "Nie masz konta?",
    haveAccount: "Masz już konto?",
    registerLink: "Zarejestruj się",
    loginLink: "Zaloguj się",
    accountCreated: "Konto utworzone. Możesz się zalogować.",
    loginError: "Błąd logowania",
    registerError: "Błąd rejestracji",

    // posts/home/create
    postsTitle: "Posty",
    prev: "◀ Poprzednia",
    next: "Następna ▶",
    descriptionPlaceholder: "Opis...",
    create: "Utwórz",
    descriptionRequired: "Opis jest wymagany.",
    createPostError: "Błąd tworzenia posta",

    // post details / comments / likes
    like: "❤️ Lubię to",
    unlike: "💔 Usuń lubię",
    likeError: "Błąd polubienia",
    comments: "Komentarze",
    writeComment: "Napisz komentarz...",
    add: "Dodaj",
    commentError: "Błąd komentarza",
    unknown: "nieznany",

    // ✅ update profile page (BRAKUJĄCE)
    userData: "Dane użytkownika",
    saveImage: "Zapisz zdjęcie",
    update: "Zaktualizuj",
    newPassword: "Nowe hasło",
    confirmPassword: "Powtórz hasło",
    changePassword: "Zmień hasło",

    allFieldsRequired: "Wypełnij wszystkie pola.",
    passwordMismatch: "Hasła nie są takie same.",
    userDataUpdateSuccess: "Dane użytkownika zostały zaktualizowane.",
    passwordUpdateSuccess: "Hasło zostało zmienione.",
    userImageUpdateSuccess: "Zdjęcie profilowe zostało zapisane.",
  },

  en: {
    home: "Home",
    createPost: "Create Post",
    profile: "Profile",
    settings: "Settings",
    logout: "Logout",

    darkTheme: "Dark Theme",
    language: "Language",
    updateProfile: "Update Profile",
    loading: "Loading...",

    // login/register
    login: "Login",
    register: "Register",
    signIn: "Sign in",
    signUp: "Sign up",
    username: "Username",
    password: "Password",
    email: "Email",
    emailOptional: "Email (optional)",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    registerLink: "Register",
    loginLink: "Login",
    accountCreated: "Account created. You can log in.",
    loginError: "Login error",
    registerError: "Register error",

    // posts/home/create
    postsTitle: "Posts",
    prev: "◀ Prev",
    next: "Next ▶",
    descriptionPlaceholder: "Description...",
    create: "Create",
    descriptionRequired: "Description is required.",
    createPostError: "Create post error",

    // post details / comments / likes
    like: "❤️ Like",
    unlike: "💔 Unlike",
    likeError: "Like error",
    comments: "Comments",
    writeComment: "Write comment...",
    add: "Add",
    commentError: "Comment error",
    unknown: "unknown",

    // ✅ update profile page (BRAKUJĄCE)
    userData: "User data",
    saveImage: "Save image",
    update: "Update",
    newPassword: "New password",
    confirmPassword: "Confirm password",
    changePassword: "Change password",

    allFieldsRequired: "Please fill in all fields.",
    passwordMismatch: "Passwords do not match.",
    userDataUpdateSuccess: "User data updated successfully.",
    passwordUpdateSuccess: "Password updated successfully.",
    userImageUpdateSuccess: "Profile image updated successfully.",
  },
};

export function ThemeLangProvider({ children }) {
  // domyślnie dark, bo u Ciebie app jest pod dark UI
  const [isDark, setIsDark] = useState(true);

  // U Ciebie stan nazywa się "language" — zostawiamy to
  const [language, setLanguage] = useState("pl");

  // start: wczytaj z localStorage
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("theme");
      const savedLang = localStorage.getItem("lang");

      if (savedTheme === "light") setIsDark(false);
      if (savedTheme === "dark") setIsDark(true);

      if (savedLang) setLanguage(savedLang);
    } catch {
      // ignorujemy błędy
    }
  }, []);

  // zawsze sync do <body> + localStorage
  useEffect(() => {
    try {
      document.body.classList.toggle("dark", isDark);
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // ignorujemy błędy
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem("lang", language);
    } catch {
      // ignorujemy błędy
    }
  }, [language]);

  // ✅ FUNKCJA t()
  const t = useMemo(() => {
    return (key) => {
      const dict = TRANSLATIONS[language] || TRANSLATIONS.pl;
      return dict[key] ?? key;
    };
  }, [language]);

  // ✅ value: aliasy lang/setLang, żeby SettingsPage działał bez zmian
  const value = useMemo(
    () => ({
      // theme
      isDark,
      setIsDark,
      toggleTheme: () => setIsDark((v) => !v),

      // lang (oryginalne)
      language,
      setLanguage,

      // ✅ aliasy dla Twoich istniejących stron:
      lang: language,
      setLang: setLanguage,

      // ✅ tłumaczenia
      t,
    }),
    [isDark, language, t]
  );

  return <ThemeLangContext.Provider value={value}>{children}</ThemeLangContext.Provider>;
}

// Hook (w nowych plikach możesz używać tego zamiast useContext)
export function useThemeLang() {
  const ctx = useContext(ThemeLangContext);
  if (!ctx) throw new Error("useThemeLang must be used inside ThemeLangProvider");
  return ctx;
}
