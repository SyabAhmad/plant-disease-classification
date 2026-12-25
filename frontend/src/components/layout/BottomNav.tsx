import React from "react";
import { NavLink } from "react-router-dom";
import { Activity, BookOpen, MessageCircle, Settings } from "lucide-react";

const items = [
  { to: "/chat", label: "Chat", Icon: MessageCircle },
  { to: "/history", label: "History", Icon: Activity },
  { to: "/guide", label: "Library", Icon: BookOpen },
  { to: "/settings", label: "Settings", Icon: Settings },
];

export const BottomNav = () => (
  <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-surface/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 shadow-[0_-8px_24px_rgba(27,54,38,0.06)] backdrop-blur-lg lg:hidden">
    {items.map(({ to, label, Icon }) => (
      <NavLink key={to} to={to} className={({ isActive }) => `flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition ${isActive ? "text-primary" : "text-ink-muted hover:text-ink"}`}>
        {({ isActive }) => <><span className={`grid h-8 w-12 place-items-center rounded-xl transition ${isActive ? "bg-primary/10" : ""}`}><Icon className="h-[19px] w-[19px]" strokeWidth={1.9} /></span>{label}</>}
      </NavLink>
    ))}
  </nav>
);
