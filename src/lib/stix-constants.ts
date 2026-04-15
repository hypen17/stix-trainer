// ── STIX 2.1 Open Vocabularies ──────────────────────────────────────

export const ATTACK_MOTIVATION_OV = [
  "accidental", "coercion", "dominance", "ideology", "notoriety",
  "organizational-gain", "personal-gain", "personal-satisfaction", "revenge", "unpredictable"
] as const;

export const ATTACK_RESOURCE_LEVEL_OV = [
  "individual", "club", "contest", "team", "organization", "government"
] as const;

export const IDENTITY_CLASS_OV = [
  "individual", "group", "system", "organization", "class", "unknown"
] as const;

export const INDICATOR_TYPE_OV = [
  "anomalous-activity", "anonymization", "benign", "compromised",
  "malicious-activity", "attribution", "unknown"
] as const;

export const INFRASTRUCTURE_TYPE_OV = [
  "amplification", "anonymization", "botnet", "command-and-control",
  "control-system", "exfiltration", "firewall", "hosting-malware",
  "hosting-target-lists", "phishing", "reconnaissance", "routers-switches",
  "staging", "workstation", "unknown"
] as const;

export const MALWARE_TYPE_OV = [
  "adware", "backdoor", "bot", "bootkit", "ddos", "downloader",
  "dropper", "exploit-kit", "keylogger", "ransomware", "remote-access-trojan",
  "resource-exploitation", "rogue-security-software", "rootkit",
  "screen-capture", "spyware", "trojan", "unknown", "virus", "webshell", "wiper", "worm"
] as const;

export const OPINION_ENUM = [
  "strongly-disagree", "disagree", "neutral", "agree", "strongly-agree"
] as const;

export const PATTERN_TYPE_OV = [
  "stix", "pcre", "sigma", "snort", "suricata", "yara"
] as const;

export const REPORT_TYPE_OV = [
  "attack-pattern", "campaign", "identity", "indicator", "intrusion-set",
  "malware", "observed-data", "threat-actor", "threat-report", "tool", "vulnerability"
] as const;

export const THREAT_ACTOR_TYPE_OV = [
  "activist", "competitor", "crime-syndicate", "criminal", "hacker",
  "insider-accidental", "insider-disgruntled", "nation-state", "sensationalist",
  "spy", "terrorist", "unknown"
] as const;

export const THREAT_ACTOR_ROLE_OV = [
  "agent", "director", "independent", "infrastructure-architect",
  "infrastructure-operator", "malware-author", "sponsor"
] as const;

export const THREAT_ACTOR_SOPHISTICATION_OV = [
  "none", "minimal", "intermediate", "advanced", "expert", "innovator", "strategic"
] as const;

export const TOOL_TYPE_OV = [
  "denial-of-service", "exploitation", "information-gathering",
  "network-capture", "credential-exploitation", "remote-access", "vulnerability-scanning", "unknown"
] as const;

export const INDUSTRY_SECTOR_OV = [
  "agriculture", "aerospace", "automotive", "chemical", "commercial",
  "communications", "construction", "defense", "education", "energy",
  "entertainment", "financial-services", "government", "emergency-services",
  "government-local", "government-national", "government-public-services",
  "government-regional", "healthcare", "hospitality-leisure", "infrastructure",
  "insurance", "manufacturing", "mining", "non-profit", "pharmaceuticals",
  "retail", "technology", "telecommunications", "transportation", "utilities"
] as const;

export const REGION_OV = [
  "africa", "eastern-africa", "middle-africa", "northern-africa",
  "southern-africa", "western-africa", "americas", "caribbean",
  "central-america", "latin-america-caribbean", "northern-america",
  "south-america", "asia", "central-asia", "eastern-asia", "southern-asia",
  "south-eastern-asia", "western-asia", "europe", "eastern-europe",
  "northern-europe", "southern-europe", "western-europe", "oceania",
  "antarctica", "australia-new-zealand", "melanesia", "micronesia", "polynesia"
] as const;

export const GROUPING_CONTEXT_OV = [
  "suspicious-activity", "malware-analysis", "unspecified"
] as const;

export const MALWARE_RESULT_OV = [
  "malicious", "suspicious", "benign", "unknown"
] as const;

export const HASH_ALGORITHM_OV = [
  "MD5", "SHA-1", "SHA-256", "SHA-512", "SSDEEP", "TLSH"
] as const;

// ── Relationship Types ──────────────────────────────────────────────

export const RELATIONSHIP_TYPES = [
  "uses", "targets", "attributed-to", "indicates", "mitigates",
  "delivers", "drops", "has", "hosts", "owns", "based-on",
  "beacons-to", "communicates-with", "compromises", "controls",
  "consists-of", "exploits", "investigates", "located-at",
  "originates-from", "characterizes", "variant-of", "related-to",
  "derived-from", "duplicate-of", "remediates", "authored-by",
  "impersonates", "analysis-of"
] as const;

// ── STIX Type Colors & Shapes for Graph ─────────────────────────────

export const STIX_TYPE_COLORS: Record<string, string> = {
  "attack-pattern": "#e11d48",
  "campaign": "#f59e0b",
  "course-of-action": "#06b6d4",
  "grouping": "#8b5cf6",
  "identity": "#15803d",
  "incident": "#dc2626",
  "indicator": "#0ea5e9",
  "infrastructure": "#6366f1",
  "intrusion-set": "#be185d",
  "location": "#10b981",
  "malware": "#7c3aed",
  "malware-analysis": "#a855f7",
  "note": "#78716c",
  "observed-data": "#64748b",
  "opinion": "#78716c",
  "report": "#0284c7",
  "threat-actor": "#c1124d",
  "tool": "#d97706",
  "vulnerability": "#ef4444",
  // SCOs
  "artifact": "#64748b",
  "autonomous-system": "#64748b",
  "domain-name": "#15803d",
  "email-addr": "#64748b",
  "file": "#92400e",
  "ipv4-addr": "#135dfb",
  "ipv6-addr": "#135dfb",
  "network-traffic": "#64748b",
  "process": "#64748b",
  "url": "#d97706"
};

export const STIX_TYPE_SHAPES: Record<string, string> = {
  "attack-pattern": "diamond",
  "campaign": "ellipse",
  "course-of-action": "round-rectangle",
  "identity": "ellipse",
  "indicator": "diamond",
  "infrastructure": "round-rectangle",
  "intrusion-set": "ellipse",
  "location": "triangle",
  "malware": "hexagon",
  "threat-actor": "ellipse",
  "tool": "round-rectangle",
  "vulnerability": "octagon",
  "ipv4-addr": "round-rectangle",
  "ipv6-addr": "round-rectangle",
  "domain-name": "diamond",
  "url": "round-rectangle",
  "file": "round-rectangle"
};

// ── Kill Chain ──────────────────────────────────────────────────────

export const KILL_CHAIN_PHASES_MITRE = [
  "reconnaissance", "resource-development", "initial-access", "execution",
  "persistence", "privilege-escalation", "defense-evasion", "credential-access",
  "discovery", "lateral-movement", "collection", "command-and-control",
  "exfiltration", "impact"
] as const;
