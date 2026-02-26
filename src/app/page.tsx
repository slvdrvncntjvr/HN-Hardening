"use client";

import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import DashboardView from "@/components/views/DashboardView";
import AlertsView from "@/components/views/AlertsView";
import LogsView from "@/components/views/LogsView";
import NetworkView from "@/components/views/NetworkView";
import HardeningView from "@/components/views/HardeningView";

export type View = "dashboard" | "alerts" | "logs" | "network" | "hardening";

export default function Home() {
  const [currentView, setCurrentView] = useState<View>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Gradient accent line at very top */}
      <div className="gradient-line fixed top-0 left-0 right-0 z-50" />

      <Sidebar
        currentView={currentView}
        onNavigate={setCurrentView}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div className="flex flex-1 flex-col min-w-0 pt-[2px]">
        <Header currentView={currentView} />

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {currentView === "dashboard" && <DashboardView />}
          {currentView === "alerts" && <AlertsView />}
          {currentView === "logs" && <LogsView />}
          {currentView === "network" && <NetworkView />}
          {currentView === "hardening" && <HardeningView />}
        </main>
      </div>
    </div>
  );
}
