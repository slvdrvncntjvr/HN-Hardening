"use client";

import { useState } from "react";
import { cn, severityBg, severityDot, timeAgo } from "@/lib/utils";
import type { Alert } from "@/lib/types";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Shield,
  Clock,
  Monitor,
  Crosshair,
} from "lucide-react";

interface AlertPanelProps {
  alerts: Alert[];
  onUpdateAlert: (id: string, status: Alert["status"]) => void;
}

export default function AlertPanel({ alerts, onUpdateAlert }: AlertPanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="glass-card rounded-xl overflow-hidden h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-siem-border">
        <h3 className="text-sm font-semibold text-white">Active Alerts</h3>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-[10px] text-red-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            {alerts.filter((a) => a.severity === "critical").length} critical
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {alerts.map((alert) => {
          const isExpanded = expandedId === alert.id;
          return (
            <div
              key={alert.id}
              className={cn(
                "border-b border-siem-border/50 transition-colors",
                alert.severity === "critical" && alert.status === "new" && "bg-red-500/[0.03]"
              )}
            >
              {/* Alert Row */}
              <button
                onClick={() => setExpandedId(isExpanded ? null : alert.id)}
                className="w-full flex items-start gap-3 px-4 py-3 hover:bg-white/[0.02] text-left transition-colors"
              >
                <div className="pt-0.5 shrink-0">
                  <div
                    className={cn(
                      "w-2.5 h-2.5 rounded-full",
                      severityDot(alert.severity),
                      alert.severity === "critical" && alert.status === "new" && "pulse-critical"
                    )}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-gray-200 truncate">
                    {alert.title}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5 truncate">
                    {alert.description}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span
                      className={cn(
                        "text-[10px] font-medium px-1.5 py-0.5 rounded border",
                        severityBg(alert.severity)
                      )}
                    >
                      {alert.severity}
                    </span>
                    <span className="text-[10px] text-gray-600">
                      {alert.eventCount} events
                    </span>
                    <span className="text-[10px] text-gray-600">
                      • {timeAgo(alert.lastSeen)}
                    </span>
                  </div>
                </div>
                <div className="shrink-0 text-gray-600">
                  {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </div>
              </button>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="px-4 pb-4 space-y-3 animate-fade-in">
                  <div className="bg-siem-bg/50 rounded-lg p-3 space-y-2">
                    {/* MITRE */}
                    {alert.mitreId && (
                      <div className="flex items-center gap-2">
                        <Crosshair size={12} className="text-g-red shrink-0" />
                        <span className="text-[11px] text-gray-400">
                          MITRE ATT&CK: <span className="text-gray-300 font-medium">{alert.mitreTactic}</span>{" "}
                          <span className="text-gray-500">({alert.mitreId})</span>
                        </span>
                      </div>
                    )}
                    {/* Source IPs */}
                    <div className="flex items-center gap-2">
                      <ExternalLink size={12} className="text-gray-500 shrink-0" />
                      <span className="text-[11px] text-gray-400">
                        Sources:{" "}
                        <span className="text-gray-300 font-mono text-[10px]">
                          {alert.sourceIps.join(", ") || "N/A"}
                        </span>
                      </span>
                    </div>
                    {/* Affected */}
                    <div className="flex items-center gap-2">
                      <Monitor size={12} className="text-gray-500 shrink-0" />
                      <span className="text-[11px] text-gray-400">
                        Hosts:{" "}
                        <span className="text-gray-300 font-mono text-[10px]">
                          {alert.affectedHosts.join(", ")}
                        </span>
                      </span>
                    </div>
                    {/* Timeline */}
                    <div className="flex items-center gap-2">
                      <Clock size={12} className="text-gray-500 shrink-0" />
                      <span className="text-[11px] text-gray-400">
                        First: {timeAgo(alert.firstSeen)} • Last: {timeAgo(alert.lastSeen)}
                      </span>
                    </div>
                  </div>

                  {/* Recommendation */}
                  <div className="bg-g-blue/5 border border-g-blue/10 rounded-lg p-3">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Shield size={12} className="text-g-blue" />
                      <span className="text-[11px] font-semibold text-g-blue">Recommendation</span>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      {alert.recommendation}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {alert.status !== "investigating" && (
                      <button
                        onClick={() => onUpdateAlert(alert.id, "investigating")}
                        className="flex-1 text-[11px] font-medium py-2 rounded-lg bg-g-yellow/10 text-g-yellow border border-g-yellow/20 hover:bg-g-yellow/20 transition-colors"
                      >
                        Investigate
                      </button>
                    )}
                    <button
                      onClick={() => onUpdateAlert(alert.id, "resolved")}
                      className="flex-1 text-[11px] font-medium py-2 rounded-lg bg-g-green/10 text-g-green border border-g-green/20 hover:bg-g-green/20 transition-colors"
                    >
                      Resolve
                    </button>
                    <button
                      onClick={() => onUpdateAlert(alert.id, "dismissed")}
                      className="flex-1 text-[11px] font-medium py-2 rounded-lg bg-gray-500/10 text-gray-400 border border-gray-500/20 hover:bg-gray-500/20 transition-colors"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
