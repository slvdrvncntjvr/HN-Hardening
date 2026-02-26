import type {
  SecurityEvent,
  Alert,
  SystemNode,
  HardeningCheck,
  LogEntry,
  Severity,
  EventCategory,
  DashboardStats,
} from "./types";
import { randomId } from "./utils";

// ===== RANDOMIZATION HELPERS =====
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randIp(): string {
  return `${randInt(1, 223)}.${randInt(0, 255)}.${randInt(0, 255)}.${randInt(1, 254)}`;
}

function internalIp(): string {
  return `10.0.${randInt(0, 3)}.${randInt(10, 200)}`;
}

// ===== ATTACK SOURCES =====
const ATTACKER_IPS = [
  "45.33.32.156", "185.220.101.34", "91.240.118.50", "23.129.64.210",
  "198.51.100.42", "103.25.61.114", "77.247.181.162", "194.26.192.64",
  "212.95.32.88", "89.234.157.254",
];

const GEO_DATA: Record<string, { country: string; city: string; lat: number; lng: number }> = {
  "45.33.32.156": { country: "US", city: "Fremont", lat: 37.55, lng: -121.99 },
  "185.220.101.34": { country: "DE", city: "Berlin", lat: 52.52, lng: 13.40 },
  "91.240.118.50": { country: "NL", city: "Amsterdam", lat: 52.37, lng: 4.90 },
  "23.129.64.210": { country: "US", city: "Seattle", lat: 47.61, lng: -122.33 },
  "198.51.100.42": { country: "GB", city: "London", lat: 51.51, lng: -0.13 },
  "103.25.61.114": { country: "CN", city: "Shanghai", lat: 31.23, lng: 121.47 },
  "77.247.181.162": { country: "NL", city: "Rotterdam", lat: 51.92, lng: 4.48 },
  "194.26.192.64": { country: "RU", city: "Moscow", lat: 55.76, lng: 37.62 },
  "212.95.32.88": { country: "FR", city: "Paris", lat: 48.86, lng: 2.35 },
  "89.234.157.254": { country: "FR", city: "Marseille", lat: 43.30, lng: 5.37 },
};

const HOSTNAMES = ["web-srv-01", "db-srv-01", "app-srv-01", "mail-srv-01", "file-srv-01", "fw-01"];
const USERS = ["root", "admin", "ubuntu", "www-data", "mysql", "nobody", "testuser", "deploy"];

// ===== EVENT GENERATORS =====
type EventGenerator = () => Partial<SecurityEvent>;

const EVENT_TEMPLATES: EventGenerator[] = [
  // SSH Brute Force
  () => {
    const ip = pick(ATTACKER_IPS);
    return {
      severity: "high" as Severity,
      category: "authentication" as EventCategory,
      source: "sshd",
      sourceIp: ip,
      destinationIp: internalIp(),
      port: 22,
      protocol: "TCP",
      action: "failed",
      message: `Failed SSH login attempt from ${ip} — user '${pick(["root", "admin", "ubuntu", "test"])}' (password auth)`,
      rawLog: `Feb 26 12:${randInt(10, 59)}:${randInt(10, 59)} web-srv-01 sshd[${randInt(1000, 9999)}]: Failed password for invalid user ${pick(USERS)} from ${ip} port ${randInt(40000, 65000)} ssh2`,
      hostname: pick(HOSTNAMES),
      user: pick(["root", "admin"]),
      geo: GEO_DATA[ip],
    };
  },
  // Firewall Block
  () => {
    const ip = pick(ATTACKER_IPS);
    const port = pick([21, 23, 80, 443, 3306, 3389, 5432, 8080, 8443]);
    return {
      severity: "medium" as Severity,
      category: "firewall" as EventCategory,
      source: "ufw",
      sourceIp: ip,
      destinationIp: internalIp(),
      port,
      protocol: pick(["TCP", "UDP"]),
      action: "blocked",
      message: `UFW blocked inbound connection from ${ip} to port ${port}`,
      rawLog: `Feb 26 12:${randInt(10, 59)}:${randInt(10, 59)} fw-01 kernel: [UFW BLOCK] IN=eth0 OUT= SRC=${ip} DST=10.0.0.${randInt(10, 200)} LEN=60 TOS=0x00 PROTO=TCP SPT=${randInt(40000, 65000)} DPT=${port}`,
      hostname: "fw-01",
      rule: "UFW default deny incoming",
      geo: GEO_DATA[ip],
    };
  },
  // Port Scan Detection
  () => {
    const ip = pick(ATTACKER_IPS);
    return {
      severity: "high" as Severity,
      category: "intrusion" as EventCategory,
      source: "snort",
      sourceIp: ip,
      destinationIp: internalIp(),
      port: 0,
      protocol: "TCP",
      action: "detected",
      message: `Port scan detected from ${ip} — ${randInt(50, 500)} ports probed in ${randInt(2, 10)}s`,
      rawLog: `[**] [1:1000001:1] SCAN nmap TCP [**] [Priority: 2] {TCP} ${ip}:${randInt(40000, 65000)} -> 10.0.0.${randInt(10, 200)}:${randInt(1, 1000)}`,
      hostname: pick(HOSTNAMES),
      geo: GEO_DATA[ip],
    };
  },
  // Fail2Ban
  () => {
    const ip = pick(ATTACKER_IPS);
    return {
      severity: "medium" as Severity,
      category: "intrusion" as EventCategory,
      source: "fail2ban",
      sourceIp: ip,
      destinationIp: internalIp(),
      port: 22,
      protocol: "TCP",
      action: "blocked",
      message: `Fail2Ban banned ${ip} — 5 failed SSH attempts in 600s`,
      rawLog: `Feb 26 12:${randInt(10, 59)}:${randInt(10, 59)} web-srv-01 fail2ban.actions[${randInt(1000, 9999)}]: NOTICE [sshd] Ban ${ip}`,
      hostname: pick(HOSTNAMES),
      geo: GEO_DATA[ip],
    };
  },
  // Privilege Escalation Attempt
  () => ({
    severity: "critical" as Severity,
    category: "privilege" as EventCategory,
    source: "auditd",
    sourceIp: internalIp(),
    destinationIp: internalIp(),
    port: 0,
    protocol: "LOCAL",
    action: "detected",
    message: `Suspicious privilege escalation — user '${pick(["www-data", "nobody", "testuser"])}' attempted sudo on ${pick(HOSTNAMES)}`,
    rawLog: `type=USER_CMD msg=audit(${Date.now() / 1000}:${randInt(100, 999)}): pid=${randInt(1000, 9999)} uid=${randInt(1000, 65534)} auid=${randInt(1000, 5000)} ses=${randInt(1, 100)} msg='op=PAM:authentication grantors=? acct="root" exe="/usr/bin/sudo" hostname=? addr=? terminal=/dev/pts/${randInt(0, 5)} res=failed'`,
    hostname: pick(HOSTNAMES),
    user: pick(["www-data", "nobody"]),
  }),
  // Config Change
  () => ({
    severity: "medium" as Severity,
    category: "compliance" as EventCategory,
    source: "auditd",
    sourceIp: internalIp(),
    destinationIp: internalIp(),
    port: 0,
    protocol: "LOCAL",
    action: "detected",
    message: `Configuration file modified: ${pick(["/etc/ssh/sshd_config", "/etc/passwd", "/etc/sudoers", "/etc/ufw/user.rules"])} on ${pick(HOSTNAMES)}`,
    rawLog: `type=SYSCALL msg=audit(${Date.now() / 1000}:${randInt(100, 999)}): arch=c000003e syscall=257 success=yes exit=3 items=1 comm="nano" exe="/usr/bin/nano" key="config_change"`,
    hostname: pick(HOSTNAMES),
    user: pick(["root", "admin"]),
  }),
  // Malware Detection
  () => ({
    severity: "critical" as Severity,
    category: "malware" as EventCategory,
    source: "clamav",
    sourceIp: internalIp(),
    destinationIp: internalIp(),
    port: 0,
    protocol: "LOCAL",
    action: "detected",
    message: `Malware signature detected: ${pick(["Trojan.Linux.Agent", "Backdoor.Shell.Rev", "Exploit.CVE-2024-3094", "Miner.Linux.XMRig"])} on ${pick(HOSTNAMES)}`,
    rawLog: `/var/tmp/${pick(["update", "cron", "svc"])}.sh: ${pick(["Trojan.Linux.Agent", "Backdoor.Shell.Rev"])} FOUND`,
    hostname: pick(HOSTNAMES),
  }),
  // Normal traffic (info level)
  () => ({
    severity: "info" as Severity,
    category: "network" as EventCategory,
    source: "ufw",
    sourceIp: internalIp(),
    destinationIp: pick(["8.8.8.8", "1.1.1.1", "10.0.0.1"]),
    port: pick([80, 443, 53]),
    protocol: "TCP",
    action: "allowed",
    message: `Outbound connection allowed: ${pick(HOSTNAMES)} → ${pick(["apt.ubuntu.com", "github.com", "registry.npmjs.org"])} :${pick([80, 443])}`,
    rawLog: `Feb 26 12:${randInt(10, 59)}:${randInt(10, 59)} fw-01 kernel: [UFW ALLOW] OUT=eth0 SRC=10.0.0.${randInt(10, 200)} DST=${pick(["8.8.8.8", "1.1.1.1"])} PROTO=TCP DPT=${pick([80, 443])}`,
    hostname: "fw-01",
    rule: "UFW allow outgoing",
  }),
  // System event
  () => ({
    severity: "low" as Severity,
    category: "system" as EventCategory,
    source: "systemd",
    sourceIp: internalIp(),
    destinationIp: internalIp(),
    port: 0,
    protocol: "LOCAL",
    action: "success",
    message: `Service ${pick(["sshd", "nginx", "fail2ban", "auditd", "ufw"])} ${pick(["restarted", "started", "reloaded config"])} on ${pick(HOSTNAMES)}`,
    rawLog: `Feb 26 12:${randInt(10, 59)}:${randInt(10, 59)} ${pick(HOSTNAMES)} systemd[1]: Started ${pick(["OpenBSD Secure Shell server", "nginx web server", "Fail2Ban Service"])}`,
    hostname: pick(HOSTNAMES),
  }),
];

// ===== GENERATE SINGLE EVENT =====
export function generateEvent(): SecurityEvent {
  const template = pick(EVENT_TEMPLATES);
  const partial = template();
  const now = new Date();

  return {
    id: randomId(),
    timestamp: now,
    severity: partial.severity ?? "info",
    category: partial.category ?? "system",
    source: partial.source ?? "system",
    sourceIp: partial.sourceIp ?? internalIp(),
    destinationIp: partial.destinationIp ?? internalIp(),
    port: partial.port ?? 0,
    protocol: partial.protocol ?? "TCP",
    action: partial.action ?? "detected",
    message: partial.message ?? "Unknown event",
    rawLog: partial.rawLog ?? "",
    hostname: partial.hostname ?? pick(HOSTNAMES),
    user: partial.user,
    rule: partial.rule,
    geo: partial.geo,
  };
}

// ===== GENERATE BATCH =====
export function generateEvents(count: number): SecurityEvent[] {
  return Array.from({ length: count }, () => generateEvent());
}

// ===== INITIAL ALERTS =====
export function generateAlerts(): Alert[] {
  return [
    {
      id: randomId(),
      title: "SSH Brute Force Campaign",
      description:
        "Multiple failed SSH authentication attempts detected from external IPs targeting web-srv-01. Pattern indicates automated credential stuffing attack.",
      severity: "critical",
      category: "authentication",
      status: "new",
      eventCount: 847,
      firstSeen: new Date(Date.now() - 3600000),
      lastSeen: new Date(Date.now() - 120000),
      sourceIps: ["185.220.101.34", "91.240.118.50", "194.26.192.64"],
      affectedHosts: ["web-srv-01", "app-srv-01"],
      mitreTactic: "Credential Access",
      mitreId: "T1110.001",
      recommendation:
        "Verify Fail2Ban is active. Ensure SSH key-only auth is enforced. Block source IPs at firewall. Review auth logs.",
    },
    {
      id: randomId(),
      title: "Network Reconnaissance Detected",
      description:
        "Snort IDS detected port scanning activity from 45.33.32.156. Over 200 ports probed across multiple internal hosts.",
      severity: "high",
      category: "intrusion",
      status: "new",
      eventCount: 234,
      firstSeen: new Date(Date.now() - 1800000),
      lastSeen: new Date(Date.now() - 300000),
      sourceIps: ["45.33.32.156", "23.129.64.210"],
      affectedHosts: ["web-srv-01", "db-srv-01", "fw-01"],
      mitreTactic: "Discovery",
      mitreId: "T1046",
      recommendation:
        "Block scanning IPs immediately. Verify UFW rules are deny-all inbound. Check for any successful connections from these IPs.",
    },
    {
      id: randomId(),
      title: "Suspicious Privilege Escalation",
      description:
        "User 'www-data' attempted sudo access on app-srv-01. This service account should never require elevated privileges.",
      severity: "critical",
      category: "privilege",
      status: "investigating",
      eventCount: 3,
      firstSeen: new Date(Date.now() - 900000),
      lastSeen: new Date(Date.now() - 600000),
      sourceIps: ["10.0.1.50"],
      affectedHosts: ["app-srv-01"],
      mitreTactic: "Privilege Escalation",
      mitreId: "T1548.003",
      recommendation:
        "Immediately investigate app-srv-01. Check for webshell or compromised application. Review auditd logs for the full command chain.",
    },
    {
      id: randomId(),
      title: "Unpatched Service Detected",
      description:
        "Lynis audit flagged OpenSSH 7.2 running on db-srv-01. This version has known CVEs including CVE-2016-0777.",
      severity: "high",
      category: "compliance",
      status: "new",
      eventCount: 1,
      firstSeen: new Date(Date.now() - 7200000),
      lastSeen: new Date(Date.now() - 7200000),
      sourceIps: [],
      affectedHosts: ["db-srv-01"],
      mitreTactic: "Initial Access",
      mitreId: "T1190",
      recommendation:
        "Update OpenSSH immediately: sudo apt update && sudo apt upgrade openssh-server. Re-run Lynis to verify.",
    },
    {
      id: randomId(),
      title: "Outbound Connection to Known C2",
      description:
        "Firewall detected outbound connection from mail-srv-01 to IP flagged in threat intelligence feeds.",
      severity: "critical",
      category: "malware",
      status: "new",
      eventCount: 12,
      firstSeen: new Date(Date.now() - 600000),
      lastSeen: new Date(Date.now() - 60000),
      sourceIps: ["10.0.2.30"],
      affectedHosts: ["mail-srv-01"],
      mitreTactic: "Command and Control",
      mitreId: "T1071",
      recommendation:
        "Isolate mail-srv-01 immediately. Block outbound to flagged IP. Run ClamAV scan. Inspect all cron jobs and running processes.",
    },
  ];
}

// ===== SYSTEM NODES =====
export function getSystemNodes(): SystemNode[] {
  return [
    {
      id: "1", name: "web-srv-01", type: "server", ip: "10.0.0.10", os: "Ubuntu 22.04",
      status: "hardened", lynisScore: 88, services: ["nginx", "sshd"], openPorts: [22, 443],
      lastSeen: new Date(),
    },
    {
      id: "2", name: "db-srv-01", type: "server", ip: "10.0.1.20", os: "Ubuntu 22.04",
      status: "online", lynisScore: 62, services: ["mysql", "sshd"], openPorts: [22, 3306],
      lastSeen: new Date(),
    },
    {
      id: "3", name: "app-srv-01", type: "server", ip: "10.0.1.50", os: "Ubuntu 22.04",
      status: "compromised", lynisScore: 45, services: ["nodejs", "sshd", "unknown"], openPorts: [22, 3000, 4444],
      lastSeen: new Date(),
    },
    {
      id: "4", name: "mail-srv-01", type: "server", ip: "10.0.2.30", os: "Ubuntu 22.04",
      status: "online", lynisScore: 71, services: ["postfix", "sshd"], openPorts: [22, 25, 587],
      lastSeen: new Date(),
    },
    {
      id: "5", name: "fw-01", type: "firewall", ip: "10.0.0.1", os: "pfSense 2.7",
      status: "hardened", lynisScore: undefined, services: ["pf", "snort"], openPorts: [443],
      lastSeen: new Date(),
    },
    {
      id: "6", name: "file-srv-01", type: "server", ip: "10.0.2.10", os: "Windows Server 2022",
      status: "online", lynisScore: undefined, services: ["smb", "rdp"], openPorts: [445, 3389],
      lastSeen: new Date(),
    },
  ];
}

// ===== HARDENING CHECKS =====
export function getHardeningChecks(): HardeningCheck[] {
  return [
    { id: "1", category: "SSH", control: "Root login disabled", status: "pass", cisRef: "5.2.10", description: "PermitRootLogin set to no", remediation: "Set PermitRootLogin no in /etc/ssh/sshd_config" },
    { id: "2", category: "SSH", control: "Key-based auth enforced", status: "pass", cisRef: "5.2.12", description: "PasswordAuthentication set to no", remediation: "Set PasswordAuthentication no in sshd_config" },
    { id: "3", category: "SSH", control: "SSH Protocol 2 only", status: "pass", cisRef: "5.2.4", description: "Protocol version 2 enforced", remediation: "Set Protocol 2 in sshd_config" },
    { id: "4", category: "Firewall", control: "UFW active with default deny", status: "pass", cisRef: "3.5.1", description: "UFW is active, default incoming: deny", remediation: "sudo ufw default deny incoming && sudo ufw enable" },
    { id: "5", category: "Firewall", control: "Only required ports open", status: "warning", cisRef: "3.5.2", description: "Port 3306 open on db-srv-01", remediation: "Restrict MySQL to LAN: ufw allow from 10.0.0.0/24 to any port 3306" },
    { id: "6", category: "Users", control: "Password expiry configured", status: "pass", cisRef: "5.4.1.1", description: "PASS_MAX_DAYS: 90, PASS_MIN_DAYS: 7", remediation: "Edit /etc/login.defs" },
    { id: "7", category: "Users", control: "No unowned files", status: "fail", cisRef: "6.1.11", description: "3 files with no owner found", remediation: "find / -xdev -nouser 2>/dev/null and assign owners" },
    { id: "8", category: "Kernel", control: "ASLR enabled", status: "pass", cisRef: "1.5.2", description: "kernel.randomize_va_space = 2", remediation: "sysctl -w kernel.randomize_va_space=2" },
    { id: "9", category: "Kernel", control: "IP forwarding disabled", status: "pass", cisRef: "3.1.1", description: "net.ipv4.ip_forward = 0", remediation: "sysctl -w net.ipv4.ip_forward=0" },
    { id: "10", category: "Services", control: "No legacy services", status: "fail", cisRef: "2.1.1", description: "telnet client found installed", remediation: "sudo apt purge telnet" },
    { id: "11", category: "Services", control: "AppArmor enforcing", status: "pass", cisRef: "1.6.1", description: "All profiles in enforce mode", remediation: "sudo aa-enforce /etc/apparmor.d/*" },
    { id: "12", category: "Logging", control: "Auditd active", status: "pass", cisRef: "4.1.2", description: "Auditd running with 12 custom rules", remediation: "sudo systemctl enable --now auditd" },
    { id: "13", category: "Logging", control: "Rsyslog configured", status: "pass", cisRef: "4.2.1", description: "Rsyslog forwarding to central log", remediation: "Configure /etc/rsyslog.conf" },
    { id: "14", category: "Updates", control: "Automatic security updates", status: "pass", cisRef: "1.9", description: "unattended-upgrades enabled", remediation: "sudo apt install unattended-upgrades && sudo dpkg-reconfigure -plow unattended-upgrades" },
    { id: "15", category: "Updates", control: "No outdated packages", status: "warning", cisRef: "1.9", description: "2 packages have available security updates", remediation: "sudo apt update && sudo apt upgrade" },
    { id: "16", category: "Network", control: "Fail2Ban active", status: "pass", cisRef: "N/A", description: "Fail2Ban running with sshd jail active", remediation: "sudo apt install fail2ban && sudo systemctl enable --now fail2ban" },
  ];
}

// ===== LOG ENTRIES =====
export function generateLog(): LogEntry {
  const facilities = ["auth", "daemon", "kern", "syslog", "user", "local0"];
  const processes = ["sshd", "sudo", "CRON", "systemd", "ufw", "fail2ban", "auditd", "nginx"];
  const proc = pick(processes);

  const messages: Record<string, string[]> = {
    sshd: [
      `Accepted publickey for defender from 10.0.0.5 port ${randInt(40000, 65000)} ssh2`,
      `Failed password for invalid user admin from ${pick(ATTACKER_IPS)} port ${randInt(40000, 65000)} ssh2`,
      `Connection closed by authenticating user root ${pick(ATTACKER_IPS)} port ${randInt(40000, 65000)} [preauth]`,
      `Disconnected from invalid user test ${pick(ATTACKER_IPS)} port ${randInt(40000, 65000)} [preauth]`,
    ],
    sudo: [
      `defender : TTY=pts/0 ; PWD=/home/defender ; USER=root ; COMMAND=/usr/bin/lynis audit system`,
      `pam_unix(sudo:auth): authentication failure; logname= uid=1000 euid=0 tty=/dev/pts/0 ruser=defender`,
      `defender : TTY=pts/0 ; PWD=/home/defender ; USER=root ; COMMAND=/usr/sbin/ufw status`,
    ],
    CRON: [
      `(root) CMD (/usr/lib/apt/apt.systemd.daily)`,
      `(root) CMD (test -x /usr/sbin/anacron || ( cd / && run-parts --report /etc/cron.daily ))`,
    ],
    ufw: [
      `[UFW BLOCK] IN=eth0 OUT= SRC=${pick(ATTACKER_IPS)} DST=10.0.0.10 LEN=60 PROTO=TCP DPT=${pick([21, 23, 3306, 8080])}`,
      `[UFW ALLOW] IN= OUT=eth0 SRC=10.0.0.10 DST=8.8.8.8 LEN=60 PROTO=UDP DPT=53`,
    ],
    "fail2ban": [
      `NOTICE [sshd] Ban ${pick(ATTACKER_IPS)}`,
      `NOTICE [sshd] Unban ${pick(ATTACKER_IPS)}`,
      `INFO [sshd] Found ${pick(ATTACKER_IPS)} - ${new Date().toISOString()}`,
    ],
    systemd: [`Started OpenBSD Secure Shell server.`, `Stopping Fail2Ban Service...`, `Started Fail2Ban Service.`],
    auditd: [
      `op=add_rule key="identity" list=4 res=1`,
      `type=USER_AUTH msg=audit(${Date.now() / 1000}:${randInt(100, 999)}): pid=${randInt(1000, 9999)} uid=0 ses=${randInt(1, 50)} msg='PAM:authentication acct="root" res=success'`,
    ],
    nginx: [
      `${pick(ATTACKER_IPS)} - - [26/Feb/2026:12:${randInt(10, 59)}:${randInt(10, 59)} +0000] "GET / HTTP/1.1" 200 612`,
      `${pick(ATTACKER_IPS)} - - [26/Feb/2026:12:${randInt(10, 59)}:${randInt(10, 59)} +0000] "GET /admin HTTP/1.1" 403 162`,
      `${pick(ATTACKER_IPS)} - - [26/Feb/2026:12:${randInt(10, 59)}:${randInt(10, 59)} +0000] "POST /wp-login.php HTTP/1.1" 404 196`,
    ],
  };

  const severityMap: Record<string, Severity> = {
    sshd: pick(["info", "high", "high", "medium"]),
    sudo: pick(["info", "medium"]),
    CRON: "info",
    ufw: pick(["medium", "info"]),
    "fail2ban": pick(["medium", "medium", "info"]),
    systemd: "info",
    auditd: "low",
    nginx: pick(["info", "medium", "medium"]),
  };

  return {
    id: randomId(),
    timestamp: new Date(),
    facility: pick(facilities),
    severity: severityMap[proc] ?? "info",
    hostname: pick(HOSTNAMES),
    process: proc,
    pid: randInt(100, 9999),
    message: pick(messages[proc] ?? ["Unknown event"]),
  };
}

export function generateLogs(count: number): LogEntry[] {
  return Array.from({ length: count }, () => generateLog());
}

// ===== DASHBOARD STATS =====
export function getInitialStats(): DashboardStats {
  return {
    totalEvents: 12847,
    activeAlerts: 5,
    systemsOnline: 6,
    hardeningScore: 74,
    blockedAttacks: 2341,
    eventsPerMinute: 23,
    criticalAlerts: 3,
    meanResponseTime: 4.2,
  };
}
