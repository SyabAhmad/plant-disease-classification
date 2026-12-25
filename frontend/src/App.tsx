import React, { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useUI } from "./store/ui";
import { useAuth } from "./hooks/useAuth";
import { Topbar } from "./components/layout/Topbar";
import { Sidebar } from "./components/layout/Sidebar";
import { BottomNav } from "./components/layout/BottomNav";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ChatPage } from "./pages/ChatPage";
import { HistoryPage } from "./pages/HistoryPage";
import { GuidePage } from "./pages/GuidePage";
import { SettingsPage } from "./pages/SettingsPage";

export default function App() {
  const { theme, setTheme } = useUI();
  const { user, loading, login, register, logout } = useAuth();

  useEffect(() => {
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
    document.documentElement.dataset.theme = theme === "dark" || (theme === "system" && prefersDark) ? "dark" : "light";
  }, [theme]);

  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-background" role="status"><div className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-6 py-5 shadow-sm"><span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">🌿</span><span className="text-sm font-semibold">Preparing your garden workspace…</span></div></div>;
  }

  if (!user) {
    return <Routes><Route path="/register" element={<RegisterPage onRegister={register} />} /><Route path="*" element={<LoginPage onLogin={login} />} /></Routes>;
  }

  return (
    <div className="min-h-screen bg-background text-ink antialiased lg:flex">
      <Sidebar user={user} onLogout={logout} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Topbar theme={theme} setTheme={setTheme} />
        <main className="min-h-0 min-w-0 flex-1 overflow-hidden pb-20 lg:pb-0">
          <Routes>
            <Route path="/" element={<Navigate to="/chat" replace />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/chat/:sessionId" element={<ChatPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/history/:predictionId" element={<HistoryPage />} />
            <Route path="/guide" element={<GuidePage />} />
            <Route path="/guide/:diseaseId" element={<GuidePage />} />
            <Route path="/settings" element={<SettingsPage theme={theme} setTheme={setTheme} user={user} />} />
            <Route path="*" element={<Navigate to="/chat" replace />} />
          </Routes>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
