"use client";

import { cn } from "@/lib/utils";
import type { DashboardStats } from "@/lib/types";
import {
  Activity,
  ShieldAlert,
  Server,
  ShieldCheck,
  Ban,
  Gauge,
  AlertTriangle,
  Timer,
} from "lucide-react";

interface StatsCardsProps {
  stats: DashboardStats;
}

interface StatCardData {
  label: string;
  value: string | number;
  icon: React.ElementType;
  change?: string;
  changeUp?: boolean;
  color: string;
  glow?: string;
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const cards: StatCardData[] = [
    {
      label: "Total Events",
      value: stats.totalEvents.toLocaleString(),
      icon: Activity,
      change: `${stats.eventsPerMinute}/min`,
      changeUp: true,
      color: "text-g-blue",
      glow: "group-hover:shadow-[0_0_30px_rgba(66,133,244,0.1)]",
    },
    {
      label: "Active Alerts",
      value: stats.activeAlerts,
      icon: ShieldAlert,
      change: `${stats.criticalAlerts} critical`,
      changeUp: true,
      color: "text-g-red",
      glow: "group-hover:shadow-[0_0_30px_rgba(234,67,53,0.1)]",
    },
    {
      label: "Systems Online",
      value: `${stats.systemsOnline}/6`,
      icon: Server,
      color: "text-g-green",
      glow: "group-hover:shadow-[0_0_30px_rgba(52,168,83,0.1)]",
    },
    {
      label: "Hardening Score",
      value: `${stats.hardeningScore}/100`,
      icon: ShieldCheck,
      color: "text-g-yellow",
      glow: "group-hover:shadow-[0_0_30px_rgba(251,188,4,0.1)]",
    },
    {
      label: "Attacks Blocked",
      value: stats.blockedAttacks.toLocaleString(),
      icon: Ban,
      change: "+24 today",
      changeUp: false,
      color: "text-orange-500",
    },
    {
      label: "Events/min",
      value: stats.eventsPerMinute,
      icon: Gauge,
      color: "text-cyan-500",
    },
    {
      label: "Critical Alerts",
      value: stats.criticalAlerts,
      icon: AlertTriangle,
      color: "text-red-400",
    },
    {
      label: "MTTR",
      value: `${stats.meanResponseTime}m`,
      icon: Timer,
      change: "avg response",
      color: "text-purple-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={cn(
            "group glass-card p-4 rounded-xl transition-all duration-300 hover:border-siem-borderLight",
            card.glow
          )}
        >
          <div className="flex items-start justify-between mb-3">
            <div
              className={cn(
                "p-2 rounded-lg bg-white/5",
                card.color
              )}
            >
              <card.icon size={16} />
            </div>
            {card.change && (
              <span
                className={cn(
                  "text-[10px] font-medium px-1.5 py-0.5 rounded",
                  card.changeUp
                    ? "bg-red-500/10 text-red-400"
                    : "bg-green-500/10 text-green-400"
                )}
              >
                {card.change}
              </span>
            )}
          </div>
          <div className={cn("text-2xl font-bold", card.color)}>{card.value}</div>
          <div className="text-xs text-gray-500 mt-1">{card.label}</div>
        </div>
      ))}
    </div>
  );
}
