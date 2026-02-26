"use client";

import { cn } from "@/lib/utils";
import type { SystemNode } from "@/lib/types";
import { Server, Shield, Wifi, Monitor, Skull } from "lucide-react";

interface SystemHealthProps {
  nodes: SystemNode[];
}

const TYPE_ICON: Record<string, React.ElementType> = {
  server: Server,
  firewall: Shield,
  router: Wifi,
  workstation: Monitor,
  attacker: Skull,
};

const STATUS_STYLE: Record<string, string> = {
  online: "border-g-blue/30 bg-g-blue/5",
  hardened: "border-g-green/30 bg-g-green/5",
  compromised: "border-red-500/30 bg-red-500/5",
  offline: "border-gray-600/30 bg-gray-600/5 opacity-60",
};

const STATUS_DOT: Record<string, string> = {
  online: "bg-g-blue",
  hardened: "bg-g-green",
  compromised: "bg-red-500 animate-pulse",
  offline: "bg-gray-600",
};

export default function SystemHealth({ nodes }: SystemHealthProps) {
  return (
    <div className="glass-card rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-siem-border">
        <h3 className="text-sm font-semibold text-white">System Health</h3>
        <div className="flex gap-3">
          {["hardened", "online", "compromised"].map((s) => (
            <span key={s} className="flex items-center gap-1 text-[10px] text-gray-500">
              <span className={cn("w-1.5 h-1.5 rounded-full", STATUS_DOT[s])} />
              {s}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 p-4">
        {nodes.map((node) => {
          const Icon = TYPE_ICON[node.type] ?? Server;
          return (
            <div
              key={node.id}
              className={cn(
                "relative p-3 rounded-lg border transition-all duration-200 hover:scale-[1.02] cursor-pointer",
                STATUS_STYLE[node.status]
              )}
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon size={14} className="text-gray-400" />
                <span className="text-xs font-semibold text-gray-200">{node.name}</span>
                <span className={cn("w-1.5 h-1.5 rounded-full ml-auto", STATUS_DOT[node.status])} />
              </div>
              <div className="space-y-1 text-[10px] text-gray-500">
                <div className="flex justify-between">
                  <span>IP</span>
                  <span className="font-mono text-gray-400">{node.ip}</span>
                </div>
                <div className="flex justify-between">
                  <span>OS</span>
                  <span className="text-gray-400">{node.os}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ports</span>
                  <span className="font-mono text-gray-400">{node.openPorts.join(", ")}</span>
                </div>
                {node.lynisScore !== undefined && (
                  <div className="flex justify-between items-center">
                    <span>Lynis</span>
                    <div className="flex items-center gap-1">
                      <div className="w-12 h-1.5 bg-siem-bg rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            node.lynisScore >= 80 ? "bg-g-green" : node.lynisScore >= 60 ? "bg-g-yellow" : "bg-red-500"
                          )}
                          style={{ width: `${node.lynisScore}%` }}
                        />
                      </div>
                      <span className={cn(
                        "font-mono",
                        node.lynisScore >= 80 ? "text-g-green" : node.lynisScore >= 60 ? "text-g-yellow" : "text-red-400"
                      )}>
                        {node.lynisScore}
                      </span>
                    </div>
                  </div>
                )}
              </div>
              {node.status === "compromised" && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full pulse-critical" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
