"use client";

import { useState } from "react";
import { cn, severityDot } from "@/lib/utils";
import { getSystemNodes } from "@/lib/mock-data";
import type { SystemNode } from "@/lib/types";
import {
  Server,
  Shield,
  ShieldAlert,
  Activity,
  Wifi,
  Globe,
  Info,
  ChevronDown,
  ChevronUp,
  Lock,
  Unlock,
  MonitorSmartphone,
} from "lucide-react";

const STATUS_COLOR: Record<string, string> = {
  hardened: "text-g-green",
  online: "text-g-blue",
  compromised: "text-g-red",
  offline: "text-gray-500",
};

const STATUS_BG: Record<string, string> = {
  hardened: "bg-g-green/10 border-g-green/20",
  online: "bg-g-blue/10 border-g-blue/20",
  compromised: "bg-g-red/10 border-g-red/20",
  offline: "bg-gray-500/10 border-gray-500/20",
};

export default function NetworkView() {
  const nodes = getSystemNodes();
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<"topology" | "list">("topology");

  const onlineCount = nodes.filter((n) => n.status !== "offline").length;
  const hardenedCount = nodes.filter((n) => n.status === "hardened").length;
  const compromisedCount = nodes.filter((n) => n.status === "compromised").length;
  const avgScore = Math.round(nodes.reduce((s, n) => s + (n.lynisScore ?? 0), 0) / nodes.length);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="glass-card p-3 rounded-xl">
          <div className="flex items-center gap-2 mb-1">
            <Server size={14} className="text-g-blue" />
            <span className="text-[10px] text-gray-500">Total Nodes</span>
          </div>
          <div className="text-2xl font-bold text-white">{nodes.length}</div>
        </div>
        <div className="glass-card p-3 rounded-xl">
          <div className="flex items-center gap-2 mb-1">
            <Activity size={14} className="text-g-green" />
            <span className="text-[10px] text-gray-500">Online</span>
          </div>
          <div className="text-2xl font-bold text-g-green">{onlineCount}</div>
        </div>
        <div className="glass-card p-3 rounded-xl">
          <div className="flex items-center gap-2 mb-1">
            <Shield size={14} className="text-g-green" />
            <span className="text-[10px] text-gray-500">Hardened</span>
          </div>
          <div className="text-2xl font-bold text-g-green">{hardenedCount}</div>
        </div>
        <div className="glass-card p-3 rounded-xl">
          <div className="flex items-center gap-2 mb-1">
            <ShieldAlert size={14} className="text-g-red" />
            <span className="text-[10px] text-gray-500">Compromised</span>
          </div>
          <div className="text-2xl font-bold text-g-red">{compromisedCount}</div>
        </div>
      </div>

      {/* Network Topology Visualization */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-300">Network Map</h3>
          <div className="flex gap-1">
            {(["topology", "list"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  "text-[10px] px-3 py-1 rounded-md capitalize transition-colors",
                  view === v ? "bg-g-blue/10 text-g-blue border border-g-blue/20" : "text-gray-500 border border-transparent hover:text-gray-300"
                )}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {view === "topology" ? (
          <div className="relative min-h-[400px]">
            {/* Central Hub */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
              <div className="w-16 h-16 rounded-full bg-g-blue/20 border-2 border-g-blue/40 flex items-center justify-center">
                <Globe size={24} className="text-g-blue" />
              </div>
              <p className="text-[10px] text-g-blue text-center mt-1">Core</p>
            </div>

            {/* Nodes positioned radially */}
            {nodes.map((node, idx) => {
              const angle = (idx / nodes.length) * 2 * Math.PI - Math.PI / 2;
              const radius = 160;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              const isSelected = selected === node.id;

              return (
                <div key={node.id}>
                  {/* Connection line */}
                  <svg className="absolute top-1/2 left-1/2 w-0 h-0 overflow-visible pointer-events-none">
                    <line
                      x1={0} y1={0} x2={x} y2={y}
                      stroke={node.status === "compromised" ? "#ea4335" : node.status === "hardened" ? "#34a853" : "#4285f4"}
                      strokeWidth={1}
                      strokeOpacity={0.2}
                      strokeDasharray={node.status === "compromised" ? "4 4" : "none"}
                    />
                  </svg>

                  {/* Node */}
                  <button
                    onClick={() => setSelected(isSelected ? null : node.id)}
                    className={cn(
                      "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-200",
                      isSelected && "scale-110"
                    )}
                    style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}
                  >
                    <div className={cn(
                      "w-12 h-12 rounded-lg border flex items-center justify-center transition-all",
                      STATUS_BG[node.status],
                      isSelected && "ring-2 ring-g-blue/30"
                    )}>
                      <Server size={18} className={STATUS_COLOR[node.status]} />
                    </div>
                    <p className="text-[9px] text-gray-400 text-center mt-1 whitespace-nowrap">{node.name}</p>
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          /* List View */
          <div className="divide-y divide-siem-border/50">
            {nodes.map((node) => (
              <button
                key={node.id}
                onClick={() => setSelected(selected === node.id ? null : node.id)}
                className="w-full flex items-center gap-4 px-4 py-3 hover:bg-white/[0.02] transition-colors text-left"
              >
                <div className={cn("w-10 h-10 rounded-lg border flex items-center justify-center", STATUS_BG[node.status])}>
                  <Server size={16} className={STATUS_COLOR[node.status]} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-200">{node.name}</span>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded capitalize border", STATUS_BG[node.status], STATUS_COLOR[node.status])}>
                      {node.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5">
                    {node.ip} • {node.os} • Ports: {node.openPorts.join(", ")}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-white">{node.lynisScore ?? "N/A"}</div>
                  <div className="text-[10px] text-gray-500">Lynis</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Node Details */}
      {selected && (() => {
        const node = nodes.find((n) => n.id === selected);
        if (!node) return null;
        return (
          <div className="glass-card rounded-xl p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={cn("w-10 h-10 rounded-lg border flex items-center justify-center", STATUS_BG[node.status])}>
                  <Server size={18} className={STATUS_COLOR[node.status]} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-200">{node.name}</h3>
                  <p className="text-[11px] text-gray-500">{node.ip} • {node.os}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="text-xs text-gray-500 hover:text-gray-300">Close</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-3">
                <h4 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Security Score</h4>
                <div className="relative h-3 bg-siem-bg rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "absolute inset-y-0 left-0 rounded-full transition-all",
                      (node.lynisScore ?? 0) >= 80 ? "bg-g-green" : (node.lynisScore ?? 0) >= 60 ? "bg-g-yellow" : "bg-g-red"
                    )}
                    style={{ width: `${node.lynisScore ?? 0}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-gray-500">Lynis Score</span>
                  <span className={cn("font-bold", (node.lynisScore ?? 0) >= 80 ? "text-g-green" : (node.lynisScore ?? 0) >= 60 ? "text-g-yellow" : "text-g-red")}>
                    {node.lynisScore ?? "N/A"}/100
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Open Ports</h4>
                <div className="flex flex-wrap gap-1.5">
                  {node.openPorts.map((port) => (
                    <span key={port} className="text-[10px] font-mono px-2 py-0.5 rounded bg-siem-bg border border-siem-border text-gray-400">
                      {port}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Services</h4>
                <div className="flex flex-wrap gap-1.5">
                  {node.services.map((svc) => (
                    <span key={svc} className="text-[10px] px-2 py-0.5 rounded bg-g-blue/10 border border-g-blue/20 text-g-blue">
                      {svc}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
