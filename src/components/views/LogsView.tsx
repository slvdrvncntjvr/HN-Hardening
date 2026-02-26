"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { cn, formatDateTime, severityDot, severityBg } from "@/lib/utils";
import type { LogEntry, Severity } from "@/lib/types";
import { generateLogs } from "@/lib/mock-data";
import {
  Search as SearchIcon,
  Filter,
  ArrowDown,
  ArrowUp,
  Copy,
  Terminal,
  RefreshCw,
  Pause,
  Play,
} from "lucide-react";

const CATEGORIES = ["All", "sshd", "ufw", "fail2ban", "auditd", "nginx", "systemd", "sudo"] as const;
const PAGE_SIZE = 50;

export default function LogsView() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [severity, setSeverity] = useState<Severity | "all">("all");
  const [autoScroll, setAutoScroll] = useState(true);
  const [streaming, setStreaming] = useState(true);
  const feedRef = useRef<HTMLDivElement>(null);

  // Initial load
  useEffect(() => {
    setLogs(generateLogs(80));
  }, []);

  // Simulate streaming
  useEffect(() => {
    if (!streaming) return;
    const interval = setInterval(() => {
      setLogs((prev) => {
        const newLogs = generateLogs(1);
        const updated = [...prev, ...newLogs];
        return updated.slice(-200); // keep last 200
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [streaming]);

  // Auto scroll
  useEffect(() => {
    if (autoScroll && feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const filtered = logs.filter((log) => {
    if (category !== "All" && log.process !== category) return false;
    if (severity !== "all" && log.severity !== severity) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        log.message.toLowerCase().includes(q) ||
        log.process.toLowerCase().includes(q) ||
        log.hostname.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const copyLog = useCallback((log: LogEntry) => {
    navigator.clipboard.writeText(`${log.hostname} ${log.process}[${log.pid}]: ${log.message}`);
  }, []);

  return (
    <div className="space-y-3 animate-fade-in h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-siem-card border border-siem-border flex-1 max-w-md">
          <SearchIcon size={14} className="text-gray-500" />
          <input
            type="text"
            placeholder="Search logs (message, source, host)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none text-xs text-gray-300 placeholder:text-gray-600 w-full font-mono"
          />
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-1">
          <Filter size={12} className="text-gray-500" />
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "text-[10px] px-2 py-1 rounded-md capitalize transition-colors",
                category === c
                  ? "bg-g-blue/10 text-g-blue border border-g-blue/20"
                  : "text-gray-500 hover:text-gray-300 border border-transparent"
              )}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Severity */}
        <select
          value={severity}
          onChange={(e) => setSeverity(e.target.value as Severity | "all")}
          className="text-[10px] px-2 py-1 rounded-md bg-siem-card border border-siem-border text-gray-400 outline-none"
        >
          <option value="all">All Severity</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
          <option value="info">Info</option>
        </select>

        {/* Controls */}
        <div className="flex items-center gap-1 ml-auto">
          <button
            onClick={() => setStreaming(!streaming)}
            className={cn(
              "flex items-center gap-1 text-[10px] px-2 py-1 rounded-md border transition-colors",
              streaming
                ? "bg-g-green/10 text-g-green border-g-green/20"
                : "bg-gray-500/10 text-gray-400 border-gray-500/20"
            )}
          >
            {streaming ? <Pause size={10} /> : <Play size={10} />}
            {streaming ? "Live" : "Paused"}
          </button>
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={cn(
              "flex items-center gap-1 text-[10px] px-2 py-1 rounded-md border transition-colors",
              autoScroll
                ? "bg-g-blue/10 text-g-blue border-g-blue/20"
                : "text-gray-500 border-gray-500/20"
            )}
          >
            <ArrowDown size={10} />
            Auto-scroll
          </button>
          <span className="text-[10px] text-gray-600 ml-2">
            {filtered.length} entries
          </span>
        </div>
      </div>

      {/* Log Feed */}
      <div
        ref={feedRef}
        className="glass-card rounded-xl flex-1 overflow-auto font-mono text-[11px] leading-5 min-h-[500px]"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-siem-card/90 backdrop-blur-sm border-b border-siem-border px-4 py-2 grid grid-cols-[80px_50px_70px_100px_1fr_40px] gap-2 text-[10px] text-gray-500 uppercase tracking-wider font-sans">
          <span>Time</span>
          <span>Sev</span>
          <span>Source</span>
          <span>Host</span>
          <span>Message</span>
          <span></span>
        </div>

        {/* Rows */}
        {filtered.map((log, idx) => (
          <div
            key={log.id}
            className={cn(
              "grid grid-cols-[80px_50px_70px_100px_1fr_40px] gap-2 px-4 py-1.5 border-b border-siem-border/30 hover:bg-white/[0.02] transition-colors group",
              idx === filtered.length - 1 && "animate-feed-in"
            )}
          >
            <span className="text-gray-600 tabular-nums">
              {new Date(log.timestamp).toLocaleTimeString("en-US", { hour12: false })}
            </span>
            <span>
              <span className={cn("inline-flex items-center gap-1 text-[10px]", severityBg(log.severity).split(" ")[0])}>
                <span className={cn("w-1.5 h-1.5 rounded-full", severityDot(log.severity))} />
              </span>
            </span>
            <span className="text-gray-500 truncate">{log.process}</span>
            <span className="text-gray-400 truncate">{log.hostname}</span>
            <span className={cn(
              "text-gray-300 truncate",
              log.severity === "critical" && "text-red-400",
              log.severity === "high" && "text-orange-400"
            )}>
              {log.message}
            </span>
            <button
              onClick={() => copyLog(log)}
              className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-gray-400 transition-all"
              title="Copy raw log"
            >
              <Copy size={12} />
            </button>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-600">
            <Terminal size={28} className="mb-2" />
            <span className="text-xs">No log entries match your filters</span>
          </div>
        )}
      </div>
    </div>
  );
}
