"use client";

import { cn } from "@/lib/utils";
import type { View } from "@/app/page";
import {
  LayoutDashboard,
  ShieldAlert,
  ScrollText,
  Network,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface SidebarProps {
  currentView: View;
  onNavigate: (view: View) => void;
  collapsed: boolean;
  onToggle: () => void;
}

const NAV_ITEMS: { view: View; label: string; icon: React.ElementType }[] = [
  { view: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { view: "alerts", label: "Alerts", icon: ShieldAlert },
  { view: "logs", label: "Log Viewer", icon: ScrollText },
  { view: "network", label: "Network", icon: Network },
  { view: "hardening", label: "Hardening", icon: ShieldCheck },
];

export default function Sidebar({ currentView, onNavigate, collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-siem-card border-r border-siem-border pt-[2px] transition-all duration-300 shrink-0",
        collapsed ? "w-[68px]" : "w-[240px]"
      )}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-siem-border">
        <div className="flex gap-1 shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-g-blue" />
          <span className="w-2.5 h-2.5 rounded-full bg-g-red" />
          <span className="w-2.5 h-2.5 rounded-full bg-g-yellow" />
          <span className="w-2.5 h-2.5 rounded-full bg-g-green" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="text-sm font-bold text-white truncate">GDG SIEM</div>
            <div className="text-[10px] text-gray-500 font-medium tracking-wider uppercase">
              Study Jam 6
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {NAV_ITEMS.map(({ view, label, icon: Icon }) => (
          <button
            key={view}
            onClick={() => onNavigate(view)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              currentView === view
                ? "bg-g-blue/10 text-g-blue border border-g-blue/20"
                : "text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent"
            )}
            title={collapsed ? label : undefined}
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span>{label}</span>}
            {!collapsed && currentView === view && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-g-blue animate-pulse" />
            )}
          </button>
        ))}
      </nav>

      {/* Status Footer */}
      <div className="p-3 border-t border-siem-border">
        {!collapsed && (
          <div className="flex items-center gap-2 px-2 py-2 rounded-lg bg-siem-bg/50 mb-3">
            <span className="w-2 h-2 rounded-full bg-g-green animate-pulse" />
            <span className="text-xs text-gray-400">
              All systems monitored
            </span>
          </div>
        )}
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center py-2 text-gray-500 hover:text-gray-300 transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </aside>
  );
}
