"use client";

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { getHardeningChecks } from "@/lib/mock-data";
import type { HardeningCheck } from "@/lib/types";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  Search as SearchIcon,
  Filter,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  BookOpen,
  Lock,
} from "lucide-react";

const CATEGORY_LABELS: Record<string, string> = {
  all: "All",
  SSH: "SSH",
  Firewall: "Firewall",
  Users: "Users",
  Kernel: "Kernel",
  Services: "Services",
  Logging: "Logging",
  Updates: "Updates",
  Network: "Network",
};

export default function HardeningView() {
  const checks = getHardeningChecks();
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "pass" | "fail" | "warning">("all");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      checks.filter((c) => {
        if (categoryFilter !== "all" && c.category !== categoryFilter) return false;
        if (statusFilter !== "all" && c.status !== statusFilter) return false;
        if (search) {
          const q = search.toLowerCase();
          return c.control.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.cisRef.toLowerCase().includes(q);
        }
        return true;
      }),
    [checks, categoryFilter, statusFilter, search]
  );

  const totalPass = checks.filter((c) => c.status === "pass").length;
  const totalFail = checks.filter((c) => c.status === "fail").length;
  const totalWarn = checks.filter((c) => c.status === "warning").length;
  const complianceScore = Math.round((totalPass / checks.length) * 100);

  const categories = useMemo(() => {
    const cats: Record<string, { pass: number; fail: number; warning: number; total: number }> = {};
    checks.forEach((c) => {
      if (!cats[c.category]) cats[c.category] = { pass: 0, fail: 0, warning: 0, total: 0 };
      cats[c.category][c.status]++;
      cats[c.category].total++;
    });
    return cats;
  }, [checks]);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Compliance Score */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="relative">
            <svg className="w-32 h-32" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#1a1a2e" strokeWidth="8" />
              <circle
                cx="60" cy="60" r="52" fill="none"
                stroke={complianceScore >= 80 ? "#34a853" : complianceScore >= 60 ? "#fbbc04" : "#ea4335"}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(complianceScore / 100) * 327} 327`}
                transform="rotate(-90 60 60)"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={cn(
                "text-3xl font-bold",
                complianceScore >= 80 ? "text-g-green" : complianceScore >= 60 ? "text-g-yellow" : "text-g-red"
              )}>
                {complianceScore}%
              </span>
              <span className="text-[10px] text-gray-500">CIS Score</span>
            </div>
          </div>

          <div className="flex-1 space-y-3">
            <h3 className="text-lg font-semibold text-gray-200">CIS Benchmark Compliance</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Based on CIS Benchmarks for Linux systems. Each check represents a security configuration guideline.
            </p>
            <div className="flex gap-4">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-g-green" />
                <span className="text-sm font-semibold text-white">{totalPass}</span>
                <span className="text-[10px] text-gray-500">Passed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <XCircle size={14} className="text-g-red" />
                <span className="text-sm font-semibold text-white">{totalFail}</span>
                <span className="text-[10px] text-gray-500">Failed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-g-yellow" />
                <span className="text-sm font-semibold text-white">{totalWarn}</span>
                <span className="text-[10px] text-gray-500">Warnings</span>
              </div>
            </div>
          </div>

          {/* Per-category breakdown */}
          <div className="grid grid-cols-2 gap-2 shrink-0">
            {Object.entries(categories).map(([cat, data]) => (
              <div key={cat} className="bg-siem-bg/50 rounded-lg p-2 min-w-[120px]">
                <div className="text-[10px] text-gray-500 capitalize mb-1">{cat}</div>
                <div className="h-1.5 bg-siem-bg rounded-full flex overflow-hidden">
                  <div className="bg-g-green" style={{ width: `${(data.pass / data.total) * 100}%` }} />
                  <div className="bg-g-yellow" style={{ width: `${(data.warning / data.total) * 100}%` }} />
                  <div className="bg-g-red" style={{ width: `${(data.fail / data.total) * 100}%` }} />
                </div>
                <div className="text-[9px] text-gray-600 mt-0.5">
                  {data.pass}/{data.total} pass
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-siem-card border border-siem-border flex-1 max-w-sm">
          <SearchIcon size={14} className="text-gray-500" />
          <input
            type="text"
            placeholder="Search checks, CIS IDs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none text-xs text-gray-300 placeholder:text-gray-600 w-full"
          />
        </div>

        <div className="flex items-center gap-1">
          <Filter size={12} className="text-gray-500" />
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setCategoryFilter(key)}
              className={cn(
                "text-[10px] px-2 py-1 rounded-md transition-colors",
                categoryFilter === key
                  ? "bg-g-blue/10 text-g-blue border border-g-blue/20"
                  : "text-gray-500 hover:text-gray-300 border border-transparent"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex gap-1 ml-auto">
          {(["all", "pass", "fail", "warning"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "flex items-center gap-1 text-[10px] px-2 py-1 rounded-md capitalize transition-colors border",
                statusFilter === s
                  ? s === "pass" ? "bg-g-green/10 text-g-green border-g-green/20"
                    : s === "fail" ? "bg-g-red/10 text-g-red border-g-red/20"
                    : s === "warning" ? "bg-g-yellow/10 text-g-yellow border-g-yellow/20"
                    : "bg-g-blue/10 text-g-blue border-g-blue/20"
                  : "text-gray-500 border-transparent"
              )}
            >
              {s === "pass" && <CheckCircle2 size={10} />}
              {s === "fail" && <XCircle size={10} />}
              {s === "warning" && <AlertTriangle size={10} />}
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Check List */}
      <div className="glass-card rounded-xl divide-y divide-siem-border/50">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Lock className="mx-auto mb-3 text-gray-600" size={32} />
            <p className="text-sm text-gray-500">No checks match your filters</p>
          </div>
        ) : (
          filtered.map((check) => {
            const isExpanded = expandedId === check.id;
            return (
              <div key={check.id}>
                <button
                  onClick={() => setExpandedId(isExpanded ? null : check.id)}
                  className="w-full flex items-center gap-4 px-5 py-3 hover:bg-white/[0.02] text-left transition-colors"
                >
                  <div className="shrink-0">
                    {check.status === "pass" ? (
                      <ShieldCheck size={18} className="text-g-green" />
                    ) : check.status === "fail" ? (
                      <ShieldAlert size={18} className="text-g-red" />
                    ) : (
                      <ShieldQuestion size={18} className="text-g-yellow" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-200">{check.control}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-siem-bg/50 border border-siem-border text-gray-500">
                        {check.cisRef}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5 truncate">{check.description}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[10px] text-gray-600 capitalize">{check.category}</span>
                    {isExpanded ? <ChevronUp size={14} className="text-gray-600" /> : <ChevronDown size={14} className="text-gray-600" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-4 space-y-3 animate-fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className={cn(
                        "rounded-lg p-3 border",
                        check.status === "pass" ? "bg-g-green/5 border-g-green/10" :
                        check.status === "fail" ? "bg-g-red/5 border-g-red/10" :
                        "bg-g-yellow/5 border-g-yellow/10"
                      )}>
                        <div className="flex items-center gap-1.5 mb-2">
                          {check.status === "pass" ? <CheckCircle2 size={12} className="text-g-green" /> :
                           check.status === "fail" ? <XCircle size={12} className="text-g-red" /> :
                           <AlertTriangle size={12} className="text-g-yellow" />}
                          <span className={cn(
                            "text-[11px] font-semibold capitalize",
                            check.status === "pass" ? "text-g-green" :
                            check.status === "fail" ? "text-g-red" : "text-g-yellow"
                          )}>
                            {check.status === "pass" ? "Compliant" : check.status === "fail" ? "Non-Compliant" : "Needs Review"}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400 leading-relaxed">{check.description}</p>
                      </div>
                      <div className="bg-siem-bg/50 rounded-lg p-3 space-y-2">
                        <div className="flex items-center gap-1.5 mb-2">
                          <BookOpen size={12} className="text-g-blue" />
                          <span className="text-[11px] font-semibold text-g-blue">Remediation</span>
                        </div>
                        <code className="block text-[10px] font-mono text-gray-300 bg-siem-bg/80 rounded p-2 whitespace-pre-wrap leading-relaxed">
                          {check.remediation}
                        </code>
                      </div>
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
