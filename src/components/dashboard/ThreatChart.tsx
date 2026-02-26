"use client";

import { cn } from "@/lib/utils";
import type { SecurityEvent, Severity } from "@/lib/types";
import { useMemo } from "react";

interface ThreatChartProps {
  events: SecurityEvent[];
}

export default function ThreatChart({ events }: ThreatChartProps) {
  const severityCounts = useMemo(() => {
    const counts: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
    events.forEach((e) => counts[e.severity]++);
    return counts;
  }, [events]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    events.forEach((e) => {
      counts[e.category] = (counts[e.category] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [events]);

  const total = events.length || 1;

  const SEVERITY_CONFIG: { key: Severity; label: string; color: string; bg: string }[] = [
    { key: "critical", label: "Critical", color: "bg-red-500", bg: "bg-red-500/20" },
    { key: "high", label: "High", color: "bg-orange-500", bg: "bg-orange-500/20" },
    { key: "medium", label: "Medium", color: "bg-yellow-500", bg: "bg-yellow-500/20" },
    { key: "low", label: "Low", color: "bg-blue-500", bg: "bg-blue-500/20" },
    { key: "info", label: "Info", color: "bg-gray-500", bg: "bg-gray-500/20" },
  ];

  const CATEGORY_COLORS = [
    "bg-g-blue", "bg-g-red", "bg-g-yellow", "bg-g-green", "bg-purple-500", "bg-cyan-500",
  ];

  return (
    <div className="glass-card rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-siem-border">
        <h3 className="text-sm font-semibold text-white">Threat Distribution</h3>
      </div>

      <div className="p-4 space-y-5">
        {/* Severity Breakdown */}
        <div>
          <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-2 font-medium">
            By Severity
          </div>
          {/* Stacked bar */}
          <div className="h-3 rounded-full overflow-hidden flex bg-siem-bg mb-3">
            {SEVERITY_CONFIG.map(({ key, color }) => {
              const pct = (severityCounts[key] / total) * 100;
              if (pct === 0) return null;
              return (
                <div
                  key={key}
                  className={cn("h-full transition-all duration-500", color)}
                  style={{ width: `${pct}%` }}
                  title={`${key}: ${severityCounts[key]}`}
                />
              );
            })}
          </div>
          {/* Legend */}
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {SEVERITY_CONFIG.map(({ key, label, color }) => (
              <div key={key} className="flex items-center gap-1.5">
                <span className={cn("w-2 h-2 rounded-sm", color)} />
                <span className="text-[10px] text-gray-500">{label}</span>
                <span className="text-[10px] font-mono text-gray-400">
                  {severityCounts[key]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Breakdown */}
        <div>
          <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-2 font-medium">
            By Category
          </div>
          <div className="space-y-2">
            {categoryCounts.map(([cat, count], i) => (
              <div key={cat} className="flex items-center gap-2">
                <span className="text-[10px] text-gray-400 w-20 truncate capitalize">{cat}</span>
                <div className="flex-1 h-2 rounded-full bg-siem-bg overflow-hidden">
                  <div
                    className={cn("h-full rounded-full transition-all duration-700", CATEGORY_COLORS[i] ?? "bg-gray-500")}
                    style={{ width: `${(count / total) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-gray-500 w-8 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Distribution */}
        <div>
          <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-2 font-medium">
            Actions Taken
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(["blocked", "detected", "failed", "allowed"] as const).map((action) => {
              const count = events.filter((e) => e.action === action).length;
              const color = action === "blocked" ? "text-g-green" : action === "detected" ? "text-g-yellow" : action === "failed" ? "text-red-400" : "text-gray-400";
              return (
                <div key={action} className="bg-siem-bg/50 rounded-lg px-3 py-2">
                  <div className={cn("text-lg font-bold", color)}>{count}</div>
                  <div className="text-[10px] text-gray-500 capitalize">{action}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
