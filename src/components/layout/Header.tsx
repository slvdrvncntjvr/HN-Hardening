"use client";

import type { View } from "@/app/page";
import { Search, Bell, Clock } from "lucide-react";
import { useState, useEffect } from "react";

const VIEW_TITLES: Record<View, { title: string; subtitle: string }> = {
  dashboard: { title: "Security Dashboard", subtitle: "Real-time threat monitoring & overview" },
  alerts: { title: "Alert Management", subtitle: "Investigate and respond to active threats" },
  logs: { title: "Log Viewer", subtitle: "Search and analyze security logs" },
  network: { title: "Network Topology", subtitle: "System inventory & status map" },
  hardening: { title: "Hardening Scorecard", subtitle: "CIS benchmark compliance status" },
};

export default function Header({ currentView }: { currentView: View }) {
  const [time, setTime] = useState<string>("");
  const { title, subtitle } = VIEW_TITLES[currentView];

  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="flex items-center justify-between px-4 lg:px-6 py-3 border-b border-siem-border bg-siem-card/50 backdrop-blur-sm">
      <div>
        <h1 className="text-lg font-bold text-white">{title}</h1>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-siem-bg border border-siem-border text-sm">
          <Search size={14} className="text-gray-500" />
          <input
            type="text"
            placeholder="Search events, IPs, hosts..."
            className="bg-transparent border-none outline-none text-gray-300 placeholder:text-gray-600 w-48 lg:w-64 text-xs"
          />
          <kbd className="text-[10px] text-gray-600 bg-siem-card px-1.5 py-0.5 rounded border border-siem-border">
            ⌘K
          </kbd>
        </div>

        {/* Clock */}
        <div className="hidden sm:flex items-center gap-1.5 text-gray-500">
          <Clock size={14} />
          <span className="text-xs font-mono">{time}</span>
        </div>

        {/* Notification Bell */}
        <button className="relative p-2 rounded-lg hover:bg-white/5 transition-colors">
          <Bell size={18} className="text-gray-400" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-g-red rounded-full animate-pulse" />
        </button>

        {/* User Avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-g-blue to-g-green flex items-center justify-center text-xs font-bold text-white">
          GD
        </div>
      </div>
    </header>
  );
}
