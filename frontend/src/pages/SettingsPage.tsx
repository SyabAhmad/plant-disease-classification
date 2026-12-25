import React, { useState } from "react";
import { Bell, Check, ChevronRight, Download, LockKeyhole, Moon, Palette, ShieldCheck, Sun, UserRound } from "lucide-react";

type Theme = "light" | "dark" | "system";
type SettingsPageProps = { theme: Theme; setTheme: (theme: Theme) => void; user: { name: string; email: string } };

export const SettingsPage = ({ theme, setTheme, user }: SettingsPageProps) => {
  const [updatesEnabled, setUpdatesEnabled] = useState(true);
  const [saved, setSaved] = useState(false);
  const initials = user.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return (
    <section className="h-full overflow-y-auto bg-background px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="eyebrow">MAKE IT YOURS</p>
          <h2 className="page-heading mt-2">Your preferences.</h2>
          <p className="mt-2 text-sm text-ink-muted">A few small choices to make LeafSense feel like your own.</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]">
          <div className="space-y-5">
            <section className="surface-card overflow-hidden">
              <SectionHeader icon={<UserRound className="h-4 w-4" />} title="Profile" caption="Your account details" />
              <div className="flex items-center gap-4 p-5">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-lg font-bold text-white">
                  {initials || "LS"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{user.name}</p>
                  <p className="mt-1 truncate text-xs text-ink-muted">{user.email}</p>
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-bold text-success">
                    <ShieldCheck className="h-3 w-3" /> Personal workspace
                  </p>
                </div>
                <button
                  type="button"
                  className="hidden items-center gap-1 rounded-lg border border-border px-3 py-2 text-[11px] font-bold text-ink-muted transition hover:bg-surface-muted sm:inline-flex"
                >
                  Edit profile <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>
            <section className="surface-card overflow-hidden">
              <SectionHeader icon={<Palette className="h-4 w-4" />} title="Appearance" caption="Choose the look that works for you" />
              <div className="p-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  {(["light", "dark", "system"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setTheme(option)}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                        theme === option ? "border-primary bg-primary/5 ring-2 ring-primary/10" : "border-border hover:bg-surface-muted"
                      }`}
                    >
                      <span
                        className={`grid h-9 w-9 place-items-center rounded-lg ${
                          option === "dark"
                            ? "bg-[#1b2c23] text-white"
                            : option === "light"
                            ? "bg-[#f0f3ed] text-primary"
                            : "bg-surface text-primary"
                        }`}
                      >
                        {option === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                      </span>
                      <span>
                        <span className="block text-xs font-bold capitalize">{option}</span>
                        <span className="mt-0.5 block text-[10px] text-ink-muted">
                          {option === "system" ? "Match device" : `${option} theme`}
                        </span>
                      </span>
                      {theme === option && <Check className="ml-auto h-4 w-4 text-primary" />}
                    </button>
                  ))}
                </div>
              </div>
            </section>
            <section className="surface-card overflow-hidden">
              <SectionHeader icon={<Bell className="h-4 w-4" />} title="Helpful reminders" caption="Stay on top of plant-care check-ins" />
              <div className="flex items-center justify-between gap-5 p-5">
                <div>
                  <p className="text-xs font-bold">Care tips and product updates</p>
                  <p className="mt-1 text-[11px] leading-5 text-ink-muted">Occasional notes to help you get more from your garden journal.</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={updatesEnabled}
                  aria-label="Toggle care tips and product updates"
                  onClick={() => setUpdatesEnabled((enabled) => !enabled)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${updatesEnabled ? "bg-primary" : "bg-border"}`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${updatesEnabled ? "left-6" : "left-1"}`}
                  />
                </button>
              </div>
            </section>
            <button
              type="button"
              onClick={() => {
                setSaved(true);
                window.setTimeout(() => setSaved(false), 2200);
              }}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-xs font-bold text-white shadow-md shadow-primary/10 transition hover:bg-primary-hover"
            >
              {saved ? <Check className="h-4 w-4" /> : null}
              {saved ? "Preferences saved" : "Save preferences"}
            </button>
          </div>
          <aside className="space-y-5">
            <section className="surface-card overflow-hidden">
              <SectionHeader icon={<LockKeyhole className="h-4 w-4" />} title="Privacy & data" caption="You’re in control" />
              <div className="p-5">
                <p className="text-xs leading-5 text-ink-muted">
                  Your plant photos and notes should stay yours. Demo workspace data is stored locally in this preview.
                </p>
                <button
                  type="button"
                  className="mt-4 flex w-full items-center justify-between rounded-xl border border-border px-3.5 py-3 text-left text-xs font-bold transition hover:bg-surface-muted"
                >
                  <span className="flex items-center gap-2">
                    <Download className="h-4 w-4 text-primary" /> Export my data
                  </span>
                  <ChevronRight className="h-4 w-4 text-ink-muted" />
                </button>
                <button
                  type="button"
                  className="mt-2 flex w-full items-center justify-between rounded-xl border border-danger/15 px-3.5 py-3 text-left text-xs font-bold text-danger transition hover:bg-danger/5"
                >
                  <span>Clear diagnosis history</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </section>
            <div className="rounded-2xl bg-[#193f31] p-5 text-white">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#c1dda2]">A gentle reminder</span>
              <p className="mt-3 font-display text-xl leading-snug">Good plant care starts with noticing.</p>
              <p className="mt-2 text-xs leading-5 text-white/60">Keep notes about watering, light and changes you see over time.</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};

const SectionHeader = ({ icon, title, caption }: { icon: React.ReactNode; title: string; caption: string }) => (
  <div className="flex items-center gap-3 border-b border-border px-5 py-4">
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">{icon}</span>
    <span>
      <h3 className="text-sm font-bold">{title}</h3>
      <p className="text-[11px] text-ink-muted">{caption}</p>
    </span>
  </div>
);
