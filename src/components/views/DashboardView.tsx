"use client";

import { useState, useEffect, useCallback } from "react";
import StatsCards from "@/components/dashboard/StatsCards";
import EventFeed from "@/components/dashboard/EventFeed";
import AlertPanel from "@/components/dashboard/AlertPanel";
import SystemHealth from "@/components/dashboard/SystemHealth";
import ThreatChart from "@/components/dashboard/ThreatChart";
import type { SecurityEvent, Alert, DashboardStats } from "@/lib/types";
import {
  generateEvent,
  generateEvents,
  generateAlerts,
  getSystemNodes,
  getInitialStats,
} from "@/lib/mock-data";

export default function DashboardView() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState<DashboardStats>(getInitialStats());
  const nodes = getSystemNodes();

  // Initialize
  useEffect(() => {
    setEvents(generateEvents(30));
    setAlerts(generateAlerts());
  }, []);

  // Simulate real-time events
  useEffect(() => {
    const interval = setInterval(() => {
      const newEvent = generateEvent();
      setEvents((prev) => [newEvent, ...prev].slice(0, 100));
      setStats((prev) => ({
        ...prev,
        totalEvents: prev.totalEvents + 1,
        blockedAttacks:
          prev.blockedAttacks + (newEvent.action === "blocked" ? 1 : 0),
        eventsPerMinute: Math.max(5, prev.eventsPerMinute + Math.round(Math.random() * 3 - 1)),
      }));
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  const handleUpdateAlert = useCallback(
    (id: string, status: Alert["status"]) => {
      setAlerts((prev) => {
        const updated = prev.map((a) => (a.id === id ? { ...a, status } : a));
        const active = updated.filter((a) => a.status === "new" || a.status === "investigating");
        setStats((s) => ({
          ...s,
          activeAlerts: active.length,
          criticalAlerts: active.filter((a) => a.severity === "critical").length,
        }));
        return updated;
      });
    },
    []
  );

  const activeAlerts = alerts.filter(
    (a) => a.status === "new" || a.status === "investigating"
  );

  return (
    <div className="space-y-4 lg:space-y-6 animate-fade-in">
      {/* Stat Cards */}
      <StatsCards stats={stats} />

      {/* Main Grid: Events + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:gap-6">
        <div className="lg:col-span-3 h-[500px]">
          <EventFeed events={events} />
        </div>
        <div className="lg:col-span-2 h-[500px]">
          <AlertPanel alerts={activeAlerts} onUpdateAlert={handleUpdateAlert} />
        </div>
      </div>

      {/* Bottom Grid: System Health + Threat Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:gap-6">
        <div className="lg:col-span-3">
          <SystemHealth nodes={nodes} />
        </div>
        <div className="lg:col-span-2">
          <ThreatChart events={events} />
        </div>
      </div>
    </div>
  );
}
