import React from "react";
import { Link, NavLink } from "react-router-dom";
import { Activity, BookOpen, CircleHelp, Leaf, LogOut, MessageCircle, Plus, Settings, Sprout } from "lucide-react";

type SidebarProps = {
  user: { name: string; email: string };
  onLogout: () => void | Promise<void>;
};

const items = [
  { to: "/chat", label: "New diagnosis", Icon: MessageCircle },
  { to: "/history", label: "Diagnosis history", Icon: Activity },
  { to: "/guide", label: "Plant library", Icon: BookOpen },
  { to: "/settings", label: "Preferences", Icon: Settings },
];

export const Sidebar = ({ user, onLogout }: SidebarProps) => {
  const initials = user.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return (
    <aside className="hidden w-[268px] shrink-0 flex-col border-r border-border bg-surface px-5 py-6 lg:flex">
      <Link to="/chat" className="mb-9 flex items-center gap-3 px-2" aria-label="LeafSense home">
        <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-primary text-white shadow-lg shadow-primary/20"><Leaf className="h-5 w-5" strokeWidth={2.2} /></span>
        <span><span className="block font-display text-[21px] font-semibold leading-none tracking-tight">LeafSense</span><span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.17em] text-ink-muted">Plant health studio</span></span>
      </Link>

      <Link to="/chat" className="mb-7 flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-md shadow-primary/15 transition hover:-translate-y-0.5 hover:bg-primary-hover"><Plus className="h-4 w-4" /> Start a diagnosis</Link>
      <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Workspace</p>
      <nav className="space-y-1" aria-label="Main navigation">
        {items.map(({ to, label, Icon }) => <NavLink key={to} to={to} className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition ${isActive ? "bg-primary/10 text-primary" : "text-ink-muted hover:bg-surface-muted hover:text-ink"}`}><Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} />{label}</NavLink>)}
      </nav>

      <div className="mb-3 mt-9 flex items-center justify-between px-3"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Recent sessions</p><span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-semibold text-ink-muted">—</span></div>
      <div className="rounded-xl border border-dashed border-border px-3 py-4 text-xs leading-5 text-ink-muted">Your recent plant check-ins will appear here.</div>

      <div className="mt-auto space-y-4 pt-8">
        <div className="rounded-2xl bg-surface-muted p-4"><div className="mb-2 flex items-center gap-2 text-primary"><Sprout className="h-4 w-4" /><span className="text-xs font-bold">Grow with confidence</span></div><p className="text-[11px] leading-5 text-ink-muted">A clear photo in natural light helps make your plant check more useful.</p><Link to="/guide" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline">Explore the plant guide <span aria-hidden="true">↗</span></Link></div>
        <div className="flex items-center gap-3 rounded-xl border border-border p-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">{initials || "LS"}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold">{user.name}</span><span className="mt-0.5 block truncate text-[10px] text-ink-muted">{user.email}</span></span><button type="button" onClick={() => void onLogout()} aria-label="Sign out" title="Sign out" className="rounded-lg p-2 text-ink-muted transition hover:bg-danger/10 hover:text-danger"><LogOut className="h-4 w-4" /></button></div>
        <div className="flex items-center gap-2 px-2 text-[10px] text-ink-muted"><CircleHelp className="h-3.5 w-3.5" /> LeafSense can make mistakes. Use as a guide.</div>
      </div>
    </aside>
  );
};
