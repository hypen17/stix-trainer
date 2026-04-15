import {
  ATTACK_MOTIVATION_OV, ATTACK_RESOURCE_LEVEL_OV, IDENTITY_CLASS_OV,
  INDICATOR_TYPE_OV, INFRASTRUCTURE_TYPE_OV, MALWARE_TYPE_OV,
  PATTERN_TYPE_OV, REPORT_TYPE_OV, THREAT_ACTOR_TYPE_OV,
  THREAT_ACTOR_ROLE_OV, THREAT_ACTOR_SOPHISTICATION_OV, TOOL_TYPE_OV,
  INDUSTRY_SECTOR_OV, REGION_OV, GROUPING_CONTEXT_OV, MALWARE_RESULT_OV,
  OPINION_ENUM, RELATIONSHIP_TYPES, HASH_ALGORITHM_OV
} from "./stix-constants";

// ── Field Schema Types ──────────────────────────────────────────────

export type FieldType =
  | "string"
  | "text"
  | "boolean"
  | "integer"
  | "datetime"
  | "enum"
  | "enum-multi"
  | "string-list"
  | "ref"
  | "ref-list"
  | "external-refs"
  | "kill-chain"
  | "hashes";

export interface FieldSchema {
  key: string;
  label: string;
  type: FieldType;
  required: boolean;
  description: string;
  vocab?: readonly string[];
  refTypes?: string[];
  default?: unknown;
}

export interface StixTypeSchema {
  type: string;
  category: "sdo" | "sro" | "sco";
  label: string;
  description: string;
  fields: FieldSchema[];
}

// ── Common Optional Properties ──────────────────────────────────────
// These are appended to every SDO form as a collapsible section

export const COMMON_OPTIONAL_FIELDS: FieldSchema[] = [
  { key: "created_by_ref", label: "Created By Ref", type: "ref", required: false, description: "ID of the identity that created this object", refTypes: ["identity"] },
  { key: "labels", label: "Labels", type: "string-list", required: false, description: "List of labels/tags for this object" },
  { key: "confidence", label: "Confidence", type: "integer", required: false, description: "Confidence in the correctness of this object (0-100)" },
  { key: "lang", label: "Language", type: "string", required: false, description: "Language of the text content (RFC 5646, e.g. 'en')" },
  { key: "external_references", label: "External References", type: "external-refs", required: false, description: "List of external references (MITRE ATT&CK, CVE, etc.)" },
];

// ── SDO Schemas ─────────────────────────────────────────────────────

const ATTACK_PATTERN: StixTypeSchema = {
  type: "attack-pattern",
  category: "sdo",
  label: "Attack Pattern",
  description: "A type of TTP that describes ways threat actors attempt to compromise targets.",
  fields: [
    { key: "name", label: "Name", type: "string", required: true, description: "The name of the attack pattern" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of the attack pattern" },
    { key: "aliases", label: "Aliases", type: "string-list", required: false, description: "Alternative names for this attack pattern" },
    { key: "kill_chain_phases", label: "Kill Chain Phases", type: "kill-chain", required: false, description: "Kill chain phase(s) this attack pattern is used in" },
  ]
};

const CAMPAIGN: StixTypeSchema = {
  type: "campaign",
  category: "sdo",
  label: "Campaign",
  description: "A grouping of adversarial behaviors that describes a set of malicious activities or attacks over a period of time against a specific set of targets.",
  fields: [
    { key: "name", label: "Name", type: "string", required: true, description: "The name of the campaign" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of the campaign" },
    { key: "aliases", label: "Aliases", type: "string-list", required: false, description: "Alternative names for this campaign" },
    { key: "first_seen", label: "First Seen", type: "datetime", required: false, description: "Earliest date the campaign was observed" },
    { key: "last_seen", label: "Last Seen", type: "datetime", required: false, description: "Latest date the campaign was observed" },
    { key: "objective", label: "Objective", type: "text", required: false, description: "The campaign's primary goal or desired outcome" },
  ]
};

const COURSE_OF_ACTION: StixTypeSchema = {
  type: "course-of-action",
  category: "sdo",
  label: "Course of Action",
  description: "An action taken to prevent or respond to an attack. Can be technical (e.g., apply a patch) or non-technical (e.g., employee training).",
  fields: [
    { key: "name", label: "Name", type: "string", required: true, description: "The name of the course of action" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of the course of action" },
  ]
};

const GROUPING: StixTypeSchema = {
  type: "grouping",
  category: "sdo",
  label: "Grouping",
  description: "Explicitly asserts that referenced STIX objects have a shared context. Unlike a Report, a Grouping is not considered knowledge to be published.",
  fields: [
    { key: "name", label: "Name", type: "string", required: false, description: "A name for this grouping" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of the grouping" },
    { key: "context", label: "Context", type: "enum", required: true, description: "The context that the referenced objects share", vocab: [...GROUPING_CONTEXT_OV] },
    { key: "object_refs", label: "Object Refs", type: "ref-list", required: true, description: "The STIX objects that are grouped together" },
  ]
};

const IDENTITY: StixTypeSchema = {
  type: "identity",
  category: "sdo",
  label: "Identity",
  description: "Represents actual individuals, organizations, or groups, as well as classes of individuals, organizations, or groups.",
  fields: [
    { key: "name", label: "Name", type: "string", required: true, description: "The name of this identity (person, organization, etc.)" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of this identity" },
    { key: "identity_class", label: "Identity Class", type: "enum", required: false, description: "The type of entity this identity describes", vocab: [...IDENTITY_CLASS_OV] },
    { key: "sectors", label: "Sectors", type: "enum-multi", required: false, description: "Industry sectors this identity belongs to", vocab: [...INDUSTRY_SECTOR_OV] },
    { key: "contact_information", label: "Contact Information", type: "text", required: false, description: "Contact information (email, phone, etc.)" },
  ]
};

const INCIDENT: StixTypeSchema = {
  type: "incident",
  category: "sdo",
  label: "Incident",
  description: "A discrete adverse event affecting a specific organization or individual.",
  fields: [
    { key: "name", label: "Name", type: "string", required: true, description: "The name of the incident" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of the incident" },
  ]
};

const INDICATOR: StixTypeSchema = {
  type: "indicator",
  category: "sdo",
  label: "Indicator",
  description: "Contains a pattern that can be used to detect suspicious or malicious cyber activity.",
  fields: [
    { key: "name", label: "Name", type: "string", required: false, description: "A name for this indicator" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of the indicator" },
    { key: "indicator_types", label: "Indicator Types", type: "enum-multi", required: false, description: "The type(s) of this indicator", vocab: [...INDICATOR_TYPE_OV] },
    { key: "pattern", label: "Pattern", type: "text", required: true, description: "Detection pattern (e.g. [ipv4-addr:value = '1.2.3.4'])" },
    { key: "pattern_type", label: "Pattern Type", type: "enum", required: true, description: "The pattern language used", vocab: [...PATTERN_TYPE_OV] },
    { key: "pattern_version", label: "Pattern Version", type: "string", required: false, description: "Version of the pattern language" },
    { key: "valid_from", label: "Valid From", type: "datetime", required: true, description: "The time from which this indicator is considered valid" },
    { key: "valid_until", label: "Valid Until", type: "datetime", required: false, description: "The time at which this indicator should no longer be considered valid" },
    { key: "kill_chain_phases", label: "Kill Chain Phases", type: "kill-chain", required: false, description: "Kill chain phase(s) this indicator is relevant to" },
  ]
};

const INFRASTRUCTURE: StixTypeSchema = {
  type: "infrastructure",
  category: "sdo",
  label: "Infrastructure",
  description: "Represents a type of TTP describing any systems, software services, and associated physical or virtual resources.",
  fields: [
    { key: "name", label: "Name", type: "string", required: true, description: "The name of this infrastructure" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of this infrastructure" },
    { key: "infrastructure_types", label: "Infrastructure Types", type: "enum-multi", required: false, description: "The type(s) of infrastructure", vocab: [...INFRASTRUCTURE_TYPE_OV] },
    { key: "aliases", label: "Aliases", type: "string-list", required: false, description: "Alternative names for this infrastructure" },
    { key: "kill_chain_phases", label: "Kill Chain Phases", type: "kill-chain", required: false, description: "Kill chain phase(s) this infrastructure is used in" },
    { key: "first_seen", label: "First Seen", type: "datetime", required: false, description: "The time this infrastructure was first observed" },
    { key: "last_seen", label: "Last Seen", type: "datetime", required: false, description: "The time this infrastructure was last observed" },
  ]
};

const INTRUSION_SET: StixTypeSchema = {
  type: "intrusion-set",
  category: "sdo",
  label: "Intrusion Set",
  description: "A grouped set of adversarial behaviors and resources with common properties, believed to be orchestrated by a single organization.",
  fields: [
    { key: "name", label: "Name", type: "string", required: true, description: "The name of this intrusion set" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of this intrusion set" },
    { key: "aliases", label: "Aliases", type: "string-list", required: false, description: "Alternative names for this intrusion set" },
    { key: "first_seen", label: "First Seen", type: "datetime", required: false, description: "Earliest date this intrusion set was observed" },
    { key: "last_seen", label: "Last Seen", type: "datetime", required: false, description: "Latest date this intrusion set was observed" },
    { key: "goals", label: "Goals", type: "string-list", required: false, description: "High-level goals of this intrusion set" },
    { key: "resource_level", label: "Resource Level", type: "enum", required: false, description: "The organizational level at which this intrusion set operates", vocab: [...ATTACK_RESOURCE_LEVEL_OV] },
    { key: "primary_motivation", label: "Primary Motivation", type: "enum", required: false, description: "The primary reason or motivation for this intrusion set", vocab: [...ATTACK_MOTIVATION_OV] },
    { key: "secondary_motivations", label: "Secondary Motivations", type: "enum-multi", required: false, description: "Additional motivations", vocab: [...ATTACK_MOTIVATION_OV] },
  ]
};

const LOCATION: StixTypeSchema = {
  type: "location",
  category: "sdo",
  label: "Location",
  description: "Represents a geographic location. Can describe a country, city, or specific coordinates.",
  fields: [
    { key: "name", label: "Name", type: "string", required: false, description: "A name for this location" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of this location" },
    { key: "latitude", label: "Latitude", type: "string", required: false, description: "Latitude in decimal degrees (WGS84)" },
    { key: "longitude", label: "Longitude", type: "string", required: false, description: "Longitude in decimal degrees (WGS84)" },
    { key: "region", label: "Region", type: "enum", required: false, description: "The region that this location describes", vocab: [...REGION_OV] },
    { key: "country", label: "Country", type: "string", required: false, description: "ISO 3166-1 Alpha-2 country code (e.g. 'US', 'KR')" },
    { key: "administrative_area", label: "Administrative Area", type: "string", required: false, description: "State, province, or other sub-national area" },
    { key: "city", label: "City", type: "string", required: false, description: "The city name" },
    { key: "postal_code", label: "Postal Code", type: "string", required: false, description: "Postal or ZIP code" },
  ]
};

const MALWARE: StixTypeSchema = {
  type: "malware",
  category: "sdo",
  label: "Malware",
  description: "A type of TTP that represents malicious code. Can represent a malware instance or a malware family.",
  fields: [
    { key: "name", label: "Name", type: "string", required: true, description: "The name of this malware" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of this malware" },
    { key: "malware_types", label: "Malware Types", type: "enum-multi", required: false, description: "The type(s) of malware", vocab: [...MALWARE_TYPE_OV] },
    { key: "is_family", label: "Is Family", type: "boolean", required: true, description: "Whether this represents a malware family (true) or instance (false)", default: true },
    { key: "aliases", label: "Aliases", type: "string-list", required: false, description: "Alternative names for this malware" },
    { key: "first_seen", label: "First Seen", type: "datetime", required: false, description: "Earliest date this malware was observed" },
    { key: "last_seen", label: "Last Seen", type: "datetime", required: false, description: "Latest date this malware was observed" },
    { key: "kill_chain_phases", label: "Kill Chain Phases", type: "kill-chain", required: false, description: "Kill chain phase(s) this malware is used in" },
  ]
};

const MALWARE_ANALYSIS: StixTypeSchema = {
  type: "malware-analysis",
  category: "sdo",
  label: "Malware Analysis",
  description: "The metadata and results of a particular static or dynamic analysis performed on a malware instance or family.",
  fields: [
    { key: "product", label: "Product", type: "string", required: true, description: "The name of the analysis engine or product (e.g. 'VirusTotal')" },
    { key: "version", label: "Version", type: "string", required: false, description: "Version of the analysis product" },
    { key: "result", label: "Result", type: "enum", required: false, description: "The classification result", vocab: [...MALWARE_RESULT_OV] },
    { key: "result_name", label: "Result Name", type: "string", required: false, description: "The classification name (e.g. 'Trojan.Gen')" },
    { key: "analysis_started", label: "Analysis Started", type: "datetime", required: false, description: "When the analysis was started" },
    { key: "analysis_ended", label: "Analysis Ended", type: "datetime", required: false, description: "When the analysis completed" },
    { key: "submitted", label: "Submitted", type: "datetime", required: false, description: "When the malware was submitted for analysis" },
  ]
};

const NOTE: StixTypeSchema = {
  type: "note",
  category: "sdo",
  label: "Note",
  description: "Conveys informative text to provide further context and/or to provide additional analysis not contained in the objects it refers to.",
  fields: [
    { key: "abstract", label: "Abstract", type: "string", required: false, description: "A brief summary of the note" },
    { key: "content", label: "Content", type: "text", required: true, description: "The content of the note" },
    { key: "object_refs", label: "Object Refs", type: "ref-list", required: true, description: "The objects this note is about" },
  ]
};

const OBSERVED_DATA: StixTypeSchema = {
  type: "observed-data",
  category: "sdo",
  label: "Observed Data",
  description: "Conveys information observed on systems and networks using SCOs.",
  fields: [
    { key: "first_observed", label: "First Observed", type: "datetime", required: true, description: "The earliest time the data was observed" },
    { key: "last_observed", label: "Last Observed", type: "datetime", required: true, description: "The latest time the data was observed" },
    { key: "number_observed", label: "Number Observed", type: "integer", required: true, description: "The number of times the data was observed", default: 1 },
    { key: "object_refs", label: "Object Refs", type: "ref-list", required: true, description: "The SCOs that were observed" },
  ]
};

const OPINION_SDO: StixTypeSchema = {
  type: "opinion",
  category: "sdo",
  label: "Opinion",
  description: "An assessment of the correctness of the information in referenced STIX objects.",
  fields: [
    { key: "explanation", label: "Explanation", type: "text", required: false, description: "An explanation of why the opinion holder has this opinion" },
    { key: "opinion", label: "Opinion", type: "enum", required: true, description: "The opinion value", vocab: [...OPINION_ENUM] },
    { key: "object_refs", label: "Object Refs", type: "ref-list", required: true, description: "The objects this opinion applies to" },
  ]
};

const REPORT: StixTypeSchema = {
  type: "report",
  category: "sdo",
  label: "Report",
  description: "Collections of threat intelligence focused on one or more topics that include a description and context for the included content.",
  fields: [
    { key: "name", label: "Name", type: "string", required: true, description: "The name of the report" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of the report" },
    { key: "report_types", label: "Report Types", type: "enum-multi", required: false, description: "The type(s) of report", vocab: [...REPORT_TYPE_OV] },
    { key: "published", label: "Published", type: "datetime", required: true, description: "The date this report was officially published" },
    { key: "object_refs", label: "Object Refs", type: "ref-list", required: true, description: "STIX objects referenced in this report" },
  ]
};

const THREAT_ACTOR: StixTypeSchema = {
  type: "threat-actor",
  category: "sdo",
  label: "Threat Actor",
  description: "Actual individuals, groups, or organizations believed to be operating with malicious intent.",
  fields: [
    { key: "name", label: "Name", type: "string", required: true, description: "The name of this threat actor" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of this threat actor" },
    { key: "threat_actor_types", label: "Threat Actor Types", type: "enum-multi", required: false, description: "The type(s) of threat actor", vocab: [...THREAT_ACTOR_TYPE_OV] },
    { key: "aliases", label: "Aliases", type: "string-list", required: false, description: "Alternative names for this threat actor" },
    { key: "first_seen", label: "First Seen", type: "datetime", required: false, description: "Earliest date this threat actor was observed" },
    { key: "last_seen", label: "Last Seen", type: "datetime", required: false, description: "Latest date this threat actor was observed" },
    { key: "roles", label: "Roles", type: "enum-multi", required: false, description: "The role(s) this threat actor plays", vocab: [...THREAT_ACTOR_ROLE_OV] },
    { key: "goals", label: "Goals", type: "string-list", required: false, description: "High-level goals of this threat actor" },
    { key: "sophistication", label: "Sophistication", type: "enum", required: false, description: "The skill, knowledge, etc. of this threat actor", vocab: [...THREAT_ACTOR_SOPHISTICATION_OV] },
    { key: "resource_level", label: "Resource Level", type: "enum", required: false, description: "The organizational level at which this actor operates", vocab: [...ATTACK_RESOURCE_LEVEL_OV] },
    { key: "primary_motivation", label: "Primary Motivation", type: "enum", required: false, description: "The primary reason for this threat actor's activity", vocab: [...ATTACK_MOTIVATION_OV] },
    { key: "secondary_motivations", label: "Secondary Motivations", type: "enum-multi", required: false, description: "Additional motivations", vocab: [...ATTACK_MOTIVATION_OV] },
  ]
};

const TOOL: StixTypeSchema = {
  type: "tool",
  category: "sdo",
  label: "Tool",
  description: "Legitimate software that can be used by threat actors to perform attacks. Unlike malware, tools are not created for malicious purposes.",
  fields: [
    { key: "name", label: "Name", type: "string", required: true, description: "The name of this tool" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of this tool" },
    { key: "tool_types", label: "Tool Types", type: "enum-multi", required: false, description: "The type(s) of tool", vocab: [...TOOL_TYPE_OV] },
    { key: "aliases", label: "Aliases", type: "string-list", required: false, description: "Alternative names for this tool" },
    { key: "kill_chain_phases", label: "Kill Chain Phases", type: "kill-chain", required: false, description: "Kill chain phase(s) this tool is used in" },
    { key: "tool_version", label: "Tool Version", type: "string", required: false, description: "The version of this tool" },
  ]
};

const VULNERABILITY: StixTypeSchema = {
  type: "vulnerability",
  category: "sdo",
  label: "Vulnerability",
  description: "A mistake in software that can be exploited by a threat actor. Typically identified by a CVE ID.",
  fields: [
    { key: "name", label: "Name", type: "string", required: true, description: "The name of this vulnerability (e.g. CVE-2021-44228)" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of the vulnerability" },
  ]
};

// ── SRO Schemas ─────────────────────────────────────────────────────

const RELATIONSHIP: StixTypeSchema = {
  type: "relationship",
  category: "sro",
  label: "Relationship",
  description: "Links two STIX Domain Objects together with a named relationship type.",
  fields: [
    { key: "relationship_type", label: "Relationship Type", type: "enum", required: true, description: "The type of relationship (e.g. 'uses', 'targets', 'indicates')", vocab: [...RELATIONSHIP_TYPES] },
    { key: "source_ref", label: "Source Ref", type: "ref", required: true, description: "The source STIX object of this relationship" },
    { key: "target_ref", label: "Target Ref", type: "ref", required: true, description: "The target STIX object of this relationship" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of this relationship" },
    { key: "start_time", label: "Start Time", type: "datetime", required: false, description: "The earliest time this relationship is believed to be true" },
    { key: "stop_time", label: "Stop Time", type: "datetime", required: false, description: "The latest time this relationship is believed to be true" },
  ]
};

const SIGHTING: StixTypeSchema = {
  type: "sighting",
  category: "sro",
  label: "Sighting",
  description: "Denotes the belief that something (an SDO) was seen. Used to track the occurrence of indicators or threat actors.",
  fields: [
    { key: "sighting_of_ref", label: "Sighting Of", type: "ref", required: true, description: "The SDO that was sighted" },
    { key: "description", label: "Description", type: "text", required: false, description: "A description of this sighting" },
    { key: "first_seen", label: "First Seen", type: "datetime", required: false, description: "The earliest time the SDO was sighted" },
    { key: "last_seen", label: "Last Seen", type: "datetime", required: false, description: "The latest time the SDO was sighted" },
    { key: "count", label: "Count", type: "integer", required: false, description: "Number of times the SDO was sighted" },
    { key: "observed_data_refs", label: "Observed Data Refs", type: "ref-list", required: false, description: "Observed Data objects related to this sighting", refTypes: ["observed-data"] },
    { key: "where_sighted_refs", label: "Where Sighted", type: "ref-list", required: false, description: "Identities or locations where the sighting occurred", refTypes: ["identity", "location"] },
  ]
};

// ── SCO Schemas ─────────────────────────────────────────────────────

const ARTIFACT: StixTypeSchema = {
  type: "artifact",
  category: "sco",
  label: "Artifact",
  description: "Captures raw binary data or a URL reference to raw data.",
  fields: [
    { key: "mime_type", label: "MIME Type", type: "string", required: false, description: "MIME type of the data (e.g. 'application/pdf')" },
    { key: "url", label: "URL", type: "string", required: false, description: "A valid URL pointing to the artifact content" },
    { key: "hashes", label: "Hashes", type: "hashes", required: false, description: "Hashes for the content referenced by url" },
  ]
};

const AUTONOMOUS_SYSTEM: StixTypeSchema = {
  type: "autonomous-system",
  category: "sco",
  label: "Autonomous System",
  description: "Represents an Autonomous System (AS) number.",
  fields: [
    { key: "number", label: "AS Number", type: "integer", required: true, description: "The AS number (e.g. 15169)" },
    { key: "name", label: "Name", type: "string", required: false, description: "The name of the AS (e.g. 'GOOGLE')" },
    { key: "rir", label: "RIR", type: "string", required: false, description: "Regional Internet Registry (e.g. 'ARIN', 'RIPE')" },
  ]
};

const DOMAIN_NAME: StixTypeSchema = {
  type: "domain-name",
  category: "sco",
  label: "Domain Name",
  description: "Represents a network domain name.",
  fields: [
    { key: "value", label: "Value", type: "string", required: true, description: "The domain name value (e.g. 'example.com')" },
  ]
};

const EMAIL_ADDR: StixTypeSchema = {
  type: "email-addr",
  category: "sco",
  label: "Email Address",
  description: "Represents a single email address.",
  fields: [
    { key: "value", label: "Value", type: "string", required: true, description: "The email address value" },
    { key: "display_name", label: "Display Name", type: "string", required: false, description: "A display name for the email address" },
  ]
};

const FILE: StixTypeSchema = {
  type: "file",
  category: "sco",
  label: "File",
  description: "Represents the properties of a file.",
  fields: [
    { key: "hashes", label: "Hashes", type: "hashes", required: false, description: "Hashes of the file content" },
    { key: "size", label: "Size (bytes)", type: "integer", required: false, description: "File size in bytes" },
    { key: "name", label: "File Name", type: "string", required: false, description: "The name of the file" },
    { key: "mime_type", label: "MIME Type", type: "string", required: false, description: "MIME type of the file" },
  ]
};

const IPV4_ADDR: StixTypeSchema = {
  type: "ipv4-addr",
  category: "sco",
  label: "IPv4 Address",
  description: "Represents one or more IPv4 addresses expressed using CIDR notation.",
  fields: [
    { key: "value", label: "Value", type: "string", required: true, description: "The IPv4 address value (e.g. '198.51.100.0/24')" },
  ]
};

const IPV6_ADDR: StixTypeSchema = {
  type: "ipv6-addr",
  category: "sco",
  label: "IPv6 Address",
  description: "Represents one or more IPv6 addresses expressed using CIDR notation.",
  fields: [
    { key: "value", label: "Value", type: "string", required: true, description: "The IPv6 address value" },
  ]
};

const NETWORK_TRAFFIC: StixTypeSchema = {
  type: "network-traffic",
  category: "sco",
  label: "Network Traffic",
  description: "Represents an arbitrary network traffic that originates from a source and is addressed to a destination.",
  fields: [
    { key: "src_ref", label: "Source", type: "ref", required: false, description: "The source of the network traffic", refTypes: ["ipv4-addr", "ipv6-addr", "domain-name"] },
    { key: "dst_ref", label: "Destination", type: "ref", required: false, description: "The destination of the network traffic", refTypes: ["ipv4-addr", "ipv6-addr", "domain-name"] },
    { key: "src_port", label: "Source Port", type: "integer", required: false, description: "The source port number" },
    { key: "dst_port", label: "Destination Port", type: "integer", required: false, description: "The destination port number" },
    { key: "protocols", label: "Protocols", type: "string-list", required: true, description: "Protocols observed (e.g. 'tcp', 'http', 'dns')" },
    { key: "start", label: "Start", type: "datetime", required: false, description: "When the traffic was first observed" },
    { key: "end", label: "End", type: "datetime", required: false, description: "When the traffic ended" },
    { key: "is_active", label: "Is Active", type: "boolean", required: false, description: "Whether the traffic is still ongoing" },
  ]
};

const PROCESS: StixTypeSchema = {
  type: "process",
  category: "sco",
  label: "Process",
  description: "Represents common properties of an instance of a computer program as executed on an OS.",
  fields: [
    { key: "pid", label: "PID", type: "integer", required: false, description: "Process ID" },
    { key: "command_line", label: "Command Line", type: "string", required: false, description: "The full command line used to execute the process" },
    { key: "name", label: "Process Name", type: "string", required: false, description: "The name of the process" },
    { key: "created_time", label: "Created Time", type: "datetime", required: false, description: "When the process was created" },
  ]
};

const URL_SCO: StixTypeSchema = {
  type: "url",
  category: "sco",
  label: "URL",
  description: "Represents a uniform resource locator (URL).",
  fields: [
    { key: "value", label: "Value", type: "string", required: true, description: "The URL value" },
  ]
};

// ── Registry ────────────────────────────────────────────────────────

export const STIX_SCHEMAS: StixTypeSchema[] = [
  // SDOs
  ATTACK_PATTERN, CAMPAIGN, COURSE_OF_ACTION, GROUPING, IDENTITY, INCIDENT,
  INDICATOR, INFRASTRUCTURE, INTRUSION_SET, LOCATION, MALWARE, MALWARE_ANALYSIS,
  NOTE, OBSERVED_DATA, OPINION_SDO, REPORT, THREAT_ACTOR, TOOL, VULNERABILITY,
  // SROs
  RELATIONSHIP, SIGHTING,
  // SCOs
  ARTIFACT, AUTONOMOUS_SYSTEM, DOMAIN_NAME, EMAIL_ADDR, FILE,
  IPV4_ADDR, IPV6_ADDR, NETWORK_TRAFFIC, PROCESS, URL_SCO,
];

export const SCHEMA_MAP = new Map(STIX_SCHEMAS.map(s => [s.type, s]));
export const SDO_SCHEMAS = STIX_SCHEMAS.filter(s => s.category === "sdo");
export const SRO_SCHEMAS = STIX_SCHEMAS.filter(s => s.category === "sro");
export const SCO_SCHEMAS = STIX_SCHEMAS.filter(s => s.category === "sco");
