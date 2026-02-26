"use client";

import { useState, useEffect, useCallback } from "react";
import { cn, severityBg, severityDot, timeAgo } from "@/lib/utils";
import type { Alert, Severity } from "@/lib/types";
import { generateAlerts } from "@/lib/mock-data";
import {
  Shield,
  Clock,
  Monitor,
  Crosshair,
  ExternalLink,
  Filter,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  Search as SearchIcon,
  AlertTriangle,
} from "lucide-react";

export default function AlertsView() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filter, setFilter] = useState<Severity | "all">("all");
  const [statusFilter, setStatusFilter] = useState<Alert["status"] | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setAlerts(generateAlerts());
  }, []);

  const handleUpdate = useCallback((id: string, status: Alert["status"]) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }, []);

  const filtered = alerts.filter((a) => {
    if (filter !== "all" && a.severity !== filter) return false;
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    if (search && !a.title.toLowerCase().includes(search.toLowerCase()) && !a.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const severityCounts: Record<string, number> = { all: alerts.length };
  alerts.forEach((a) => {
    severityCounts[a.severity] = (severityCounts[a.severity] || 0) + 1;
  });

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {(["all", "critical", "high", "medium", "low"] as const).map((sev) => {
          const count = severityCounts[sev] || 0;
          const isActive = filter === sev;
          return (
            <button
              key={sev}
              onClick={() => setFilter(sev)}
              className={cn(
                "glass-card p-3 rounded-xl text-left transition-all duration-200",
                isActive && "ring-1 ring-g-blue/50 bg-g-blue/5"
              )}
            >
              <div className="text-xl font-bold text-white">{count}</div>
              <div className="text-[10px] text-gray-500 capitalize">{sev === "all" ? "Total" : sev}</div>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-siem-card border border-siem-border flex-1 max-w-sm">
          <SearchIcon size={14} className="text-gray-500" />
          <input
            type="text"
            placeholder="Search alerts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none text-xs text-gray-300 placeholder:text-gray-600 w-full"
          />
        </div>
        <div className="flex items-center gap-1">
          <Filter size={12} className="text-gray-500" />
          {(["all", "new", "investigating", "resolved", "dismissed"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "text-[10px] px-2 py-1 rounded-md transition-colors capitalize",
                statusFilter === s
                  ? "bg-g-blue/10 text-g-blue border border-g-blue/20"
                  : "text-gray-500 hover:text-gray-300 border border-transparent"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Alert List */}
      <div className="glass-card rounded-xl divide-y divide-siem-border/50">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <AlertTriangle className="mx-auto mb-3 text-gray-600" size={32} />
            <p className="text-sm text-gray-500">No alerts match your filters</p>
          </div>
        ) : (
          filtered.map((alert) => {
            const isExpanded = expandedId === alert.id;
            return (
              <div key={alert.id} className={cn(
                alert.severity === "critical" && alert.status === "new" && "bg-red-500/[0.02]"
              )}>
                <button
                  onClick={() => setExpandedId(isExpanded ? null : alert.id)}
                  className="w-full flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] text-left transition-colors"
                >
                  <div className={cn("w-2.5 h-2.5 rounded-full shrink-0", severityDot(alert.severity), alert.severity === "critical" && alert.status === "new" && "pulse-critical")} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-200">{alert.title}</span>
                      <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded border", severityBg(alert.severity))}>{alert.severity}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{alert.description}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={cn(
                      "text-[10px] px-2 py-0.5 rounded-full capitalize",
                      alert.status === "new" ? "bg-g-blue/10 text-g-blue" :
                      alert.status === "investigating" ? "bg-g-yellow/10 text-g-yellow" :
                      alert.status === "resolved" ? "bg-g-green/10 text-g-green" :
                      "bg-gray-500/10 text-gray-500"
                    )}>
                      {alert.status}
                    </span>
                    <span className="text-[10px] text-gray-600">{alert.eventCount} events</span>
                    {isExpanded ? <ChevronUp size={14} className="text-gray-600" /> : <ChevronDown size={14} className="text-gray-600" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 space-y-3 animate-fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="bg-siem-bg/50 rounded-lg p-3 space-y-2">
                        <h4 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Details</h4>
                        {alert.mitreId && (
                          <div className="flex items-center gap-2">
                            <Crosshair size={12} className="text-g-red" />
                            <span className="text-[11px] text-gray-400">MITRE: <span className="text-gray-300">{alert.mitreTactic}</span> ({alert.mitreId})</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <ExternalLink size={12} className="text-gray-500" />
                          <span className="text-[11px] text-gray-400">Sources: <span className="font-mono text-[10px] text-gray-300">{alert.sourceIps.join(", ") || "Internal"}</span></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Monitor size={12} className="text-gray-500" />
                          <span className="text-[11px] text-gray-400">Hosts: <span className="font-mono text-[10px] text-gray-300">{alert.affectedHosts.join(", ")}</span></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock size={12} className="text-gray-500" />
                          <span className="text-[11px] text-gray-400">First: {timeAgo(alert.firstSeen)} • Last: {timeAgo(alert.lastSeen)}</span>
                        </div>
                      </div>
                      <div className="bg-g-blue/5 border border-g-blue/10 rounded-lg p-3">
                        <div className="flex items-center gap-1.5 mb-2">
                          <Shield size={12} className="text-g-blue" />
                          <span className="text-[11px] font-semibold text-g-blue">Recommended Action</span>
                        </div>
                        <p className="text-[11px] text-gray-400 leading-relaxed">{alert.recommendation}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {alert.status !== "investigating" && alert.status !== "resolved" && (
                        <button onClick={() => handleUpdate(alert.id, "investigating")} className="text-[11px] font-medium px-4 py-2 rounded-lg bg-g-yellow/10 text-g-yellow border border-g-yellow/20 hover:bg-g-yellow/20 transition-colors">
                          Start Investigation
                        </button>
                      )}
                      {alert.status !== "resolved" && (
                        <button onClick={() => handleUpdate(alert.id, "resolved")} className="text-[11px] font-medium px-4 py-2 rounded-lg bg-g-green/10 text-g-green border border-g-green/20 hover:bg-g-green/20 transition-colors flex items-center gap-1">
                          <CheckCircle2 size={12} /> Resolve
                        </button>
                      )}
                      {alert.status !== "dismissed" && (
                        <button onClick={() => handleUpdate(alert.id, "dismissed")} className="text-[11px] font-medium px-4 py-2 rounded-lg bg-gray-500/10 text-gray-400 border border-gray-500/20 hover:bg-gray-500/20 transition-colors flex items-center gap-1">
                          <XCircle size={12} /> Dismiss
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
