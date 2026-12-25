import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Leaf, Moon, Sun } from "lucide-react";

type Theme = "light" | "dark" | "system";
type TopbarProps = { theme: Theme; setTheme: (theme: Theme) => void };

export const Topbar = ({ theme, setTheme }: TopbarProps) => {
  const { pathname } = useLocation();
  const title = pathname.startsWith("/history") ? "Diagnosis history" : pathname.startsWith("/guide") ? "Plant library" : pathname.startsWith("/settings") ? "Preferences" : "Plant diagnosis";
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-border/80 bg-background/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
      <div className="flex items-center gap-3"><Link to="/chat" className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-white lg:hidden" aria-label="LeafSense home"><Leaf className="h-5 w-5" /></Link><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">LEAFSENSE / WORKSPACE</p><h1 className="mt-0.5 text-sm font-bold tracking-tight text-ink">{title}</h1></div></div>
      <div className="flex items-center gap-2 sm:gap-3"><div className="hidden items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-success" /><span className="text-[11px] font-medium text-ink-muted">Your garden, in focus</span></div><button type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface text-ink-muted transition hover:border-primary/30 hover:text-primary" aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} title="Toggle appearance">{theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}</button></div>
    </header>
  );
};
