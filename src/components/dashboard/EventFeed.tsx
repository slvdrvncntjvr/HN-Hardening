"use client";

import { cn, severityBg, severityDot, formatTime } from "@/lib/utils";
import type { SecurityEvent } from "@/lib/types";
import {
  Shield,
  Wifi,
  Key,
  Bug,
  Server,
  Network,
  Lock,
  FileWarning,
} from "lucide-react";

const CATEGORY_ICON: Record<string, React.ElementType> = {
  authentication: Key,
  firewall: Shield,
  intrusion: Wifi,
  malware: Bug,
  system: Server,
  network: Network,
  privilege: Lock,
  compliance: FileWarning,
};

interface EventFeedProps {
  events: SecurityEvent[];
}

export default function EventFeed({ events }: EventFeedProps) {
  return (
    <div className="glass-card rounded-xl overflow-hidden h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-siem-border">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-g-green animate-pulse" />
          <h3 className="text-sm font-semibold text-white">Live Event Feed</h3>
        </div>
        <span className="text-[10px] text-gray-500 font-mono">
          {events.length} events
        </span>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-siem-border/50">
        {events.map((event, i) => {
          const Icon = CATEGORY_ICON[event.category] ?? Shield;
          return (
            <div
              key={event.id}
              className={cn(
                "flex items-start gap-3 px-4 py-3 hover:bg-white/[0.02] transition-colors cursor-pointer",
                i === 0 && "animate-feed-in"
              )}
            >
              {/* Severity dot */}
              <div className="pt-1 shrink-0">
                <div className={cn("w-2 h-2 rounded-full", severityDot(event.severity))} />
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <Icon size={12} className="text-gray-500 shrink-0" />
                  <span className="text-xs font-medium text-gray-300 truncate">
                    {event.message}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-gray-600">
                  <span className="font-mono">{event.sourceIp}</span>
                  <span>→</span>
                  <span className="font-mono">{event.hostname}</span>
                  <span>•</span>
                  <span>{event.source}</span>
                </div>
              </div>

              {/* Meta */}
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded border", severityBg(event.severity))}>
                  {event.severity}
                </span>
                <span className="text-[10px] text-gray-600 font-mono">
                  {formatTime(event.timestamp)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
