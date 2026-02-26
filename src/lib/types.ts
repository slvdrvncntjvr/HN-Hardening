// ===== SIEM Data Types =====

export type Severity = "critical" | "high" | "medium" | "low" | "info";

export type EventCategory =
  | "authentication"
  | "firewall"
  | "intrusion"
  | "malware"
  | "system"
  | "network"
  | "privilege"
  | "compliance";

export interface SecurityEvent {
  id: string;
  timestamp: Date;
  severity: Severity;
  category: EventCategory;
  source: string;
  sourceIp: string;
  destinationIp: string;
  port: number;
  protocol: string;
  action: "blocked" | "allowed" | "detected" | "failed" | "success";
  message: string;
  rawLog: string;
  hostname: string;
  user?: string;
  rule?: string;
  geo?: { country: string; city: string; lat: number; lng: number };
}

export interface Alert {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  category: EventCategory;
  status: "new" | "investigating" | "resolved" | "dismissed";
  eventCount: number;
  firstSeen: Date;
  lastSeen: Date;
  sourceIps: string[];
  affectedHosts: string[];
  mitreTactic?: string;
  mitreId?: string;
  recommendation: string;
}

export interface SystemNode {
  id: string;
  name: string;
  type: "server" | "workstation" | "firewall" | "router" | "attacker";
  ip: string;
  os: string;
  status: "online" | "offline" | "compromised" | "hardened";
  lynisScore?: number;
  services: string[];
  openPorts: number[];
  lastSeen: Date;
}

export interface HardeningCheck {
  id: string;
  category: string;
  control: string;
  status: "pass" | "fail" | "warning";
  cisRef: string;
  description: string;
  remediation: string;
}

export interface DashboardStats {
  totalEvents: number;
  activeAlerts: number;
  systemsOnline: number;
  hardeningScore: number;
  blockedAttacks: number;
  eventsPerMinute: number;
  criticalAlerts: number;
  meanResponseTime: number;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  facility: string;
  severity: Severity;
  hostname: string;
  process: string;
  pid: number;
  message: string;
}
