"use client";

import { useState } from "react";
import { Check, Zap, GitBranch } from "lucide-react";
import { SDO_SCHEMAS, SCO_SCHEMAS, SCHEMA_MAP, type StixTypeSchema } from "@/lib/stix-schemas";
import { generateStixId } from "@/lib/stix-id";
import { useStixStore } from "@/hooks/use-stix-store";
import { StixForm } from "./stix-form";
import { STIX_TYPE_COLORS } from "@/lib/stix-constants";

type Category = "sdo" | "sco" | "quick-indicator";

// Pattern templates for quick indicator creation
const INDICATOR_TEMPLATES = [
  { label: "IPv4 Address", scoType: "ipv4-addr", patternFn: (v: string) => `[ipv4-addr:value = '${v}']`, placeholder: "198.51.100.1" },
  { label: "IPv6 Address", scoType: "ipv6-addr", patternFn: (v: string) => `[ipv6-addr:value = '${v}']`, placeholder: "2001:0db8::1" },
  { label: "Domain Name", scoType: "domain-name", patternFn: (v: string) => `[domain-name:value = '${v}']`, placeholder: "evil.example.com" },
  { label: "URL", scoType: "url", patternFn: (v: string) => `[url:value = '${v}']`, placeholder: "http://evil.example.com/payload" },
  { label: "Email Address", scoType: "email-addr", patternFn: (v: string) => `[email-addr:value = '${v}']`, placeholder: "attacker@evil.com" },
  { label: "File SHA-256", scoType: "file", patternFn: (v: string) => `[file:hashes.'SHA-256' = '${v}']`, placeholder: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" },
  { label: "File SHA-1", scoType: "file", patternFn: (v: string) => `[file:hashes.'SHA-1' = '${v}']`, placeholder: "da39a3ee5e6b4b0d3255bfef95601890afd80709" },
  { label: "File MD5", scoType: "file", patternFn: (v: string) => `[file:hashes.MD5 = '${v}']`, placeholder: "d41d8cd98f00b204e9800998ecf8427e" },
  { label: "File Name", scoType: "file", patternFn: (v: string) => `[file:name = '${v}']`, placeholder: "malware.exe" },
] as const;

export function ObjectCreator() {
  const [category, setCategory] = useState<Category>("sdo");
  const [selectedType, setSelectedType] = useState("");
  const [created, setCreated] = useState<{ id: string; type: string } | null>(null);
  const { addObject, setLinkingSource } = useStixStore();

  // Quick indicator state
  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [indicatorValue, setIndicatorValue] = useState("");
  const [indicatorName, setIndicatorName] = useState("");
  const [createSco, setCreateSco] = useState(true);

  const schemas = category === "sdo" ? SDO_SCHEMAS : SCO_SCHEMAS;
  const schema = selectedType ? SCHEMA_MAP.get(selectedType) : null;

  const handleCreate = (values: Record<string, unknown>) => {
    const now = new Date().toISOString();
    const obj = {
      type: selectedType,
      id: generateStixId(selectedType),
      spec_version: "2.1" as const,
      created: now,
      modified: now,
      ...values,
    };
    addObject(obj);
    setCreated({ id: obj.id, type: obj.type });
    setTimeout(() => setCreated(null), 5000);
    const t = selectedType;
    setSelectedType("");
    setTimeout(() => setSelectedType(t), 0);
  };

  const handleQuickIndicator = () => {
    if (!indicatorValue.trim()) return;
    const now = new Date().toISOString();
    const tmpl = INDICATOR_TEMPLATES[selectedTemplate];
    const pattern = tmpl.patternFn(indicatorValue.trim());

    // Create Indicator SDO
    const indicator = {
      type: "indicator",
      id: generateStixId("indicator"),
      spec_version: "2.1" as const,
      created: now,
      modified: now,
      name: indicatorName.trim() || `${tmpl.label}: ${indicatorValue.trim().substring(0, 30)}`,
      pattern,
      pattern_type: "stix",
      valid_from: now,
      indicator_types: ["malicious-activity"],
    };
    addObject(indicator);

    // Optionally create SCO
    if (createSco) {
      const scoId = generateStixId(tmpl.scoType);
      if (tmpl.scoType === "file") {
        const hashKey = tmpl.label.includes("SHA-256") ? "SHA-256" : tmpl.label.includes("SHA-1") ? "SHA-1" : tmpl.label.includes("MD5") ? "MD5" : null;
        const sco: Record<string, unknown> = {
          type: "file",
          id: scoId,
          spec_version: "2.1" as const,
          created: now,
          modified: now,
        };
        if (hashKey) {
          sco.hashes = { [hashKey]: indicatorValue.trim() };
        } else {
          sco.name = indicatorValue.trim();
        }
        addObject(sco as { type: string; id: string; spec_version: "2.1"; created: string; modified: string });
      } else {
        addObject({
          type: tmpl.scoType,
          id: scoId,
          spec_version: "2.1" as const,
          created: now,
          modified: now,
          value: indicatorValue.trim(),
        });
      }
    }

    setCreated({ id: indicator.id, type: "indicator" });
    setIndicatorValue("");
    setIndicatorName("");
    setTimeout(() => setCreated(null), 5000);
  };

  return (
    <div>
      <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800 }}>Create STIX Object</h2>
      <p style={{ margin: "0 0 20px", color: "var(--muted)", fontSize: 14 }}>
        Select a STIX type, fill in the required fields, and create your object.
      </p>

      {created && (
        <div style={{
          padding: 12, borderRadius: 12, marginBottom: 16,
          background: "rgba(21,128,61,0.06)", border: "1px solid rgba(21,128,61,0.15)",
          display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--ok)",
          animation: "fadeIn 200ms ease", justifyContent: "space-between"
        }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Check size={16} /> Created: <code style={{ fontSize: 12 }}>{created.id.substring(0, 36)}...</code>
          </span>
          <button
            type="button" className="button small"
            style={{ background: "var(--accent-2)", fontSize: 11 }}
            onClick={() => { setLinkingSource(created.id); setCreated(null); }}
          ><GitBranch size={12} /> Link this object</button>
        </div>
      )}

      <div className="panel" style={{ padding: 24 }}>
        {/* Category tabs */}
        <div className="tabs" style={{ marginBottom: 16 }}>
          {([
            ["sdo", "SDO (Domain Objects)"],
            ["sco", "SCO (Cyber Observables)"],
            ["quick-indicator", "Quick Indicator"],
          ] as [Category, string][]).map(([cat, label]) => (
            <button
              key={cat}
              type="button"
              className={`tab${category === cat ? " active" : ""}`}
              onClick={() => { setCategory(cat); setSelectedType(""); }}
            >
              {cat === "quick-indicator" && <Zap size={13} style={{ marginRight: 4 }} />}
              {label}
            </button>
          ))}
        </div>

        {/* Quick Indicator Builder */}
        {category === "quick-indicator" && (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(14,165,233,0.06)", fontSize: 13, color: "var(--muted)" }}>
              Quickly create an Indicator with auto-generated STIX pattern. Optionally creates the corresponding SCO object too.
            </div>

            {/* Template selector */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 6 }}>
              {INDICATOR_TEMPLATES.map((tmpl, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedTemplate(i)}
                  style={{
                    padding: "8px 10px", borderRadius: 10, fontSize: 12, fontWeight: 600,
                    cursor: "pointer", textAlign: "left",
                    border: selectedTemplate === i ? "2px solid #0ea5e9" : "1px solid var(--line)",
                    background: selectedTemplate === i ? "rgba(14,165,233,0.08)" : "white",
                    color: selectedTemplate === i ? "#0ea5e9" : "var(--ink)",
                  }}
                >{tmpl.label}</button>
              ))}
            </div>

            <div className="field">
              <label>Observable Value <span style={{ color: "var(--critical)" }}>*</span></label>
              <input
                type="text"
                value={indicatorValue}
                onChange={e => setIndicatorValue(e.target.value)}
                placeholder={INDICATOR_TEMPLATES[selectedTemplate].placeholder}
                style={{ fontFamily: "monospace" }}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleQuickIndicator(); } }}
              />
            </div>

            <div className="field">
              <label>Indicator Name (optional)</label>
              <input
                type="text"
                value={indicatorName}
                onChange={e => setIndicatorName(e.target.value)}
                placeholder="Auto-generated if empty"
              />
            </div>

            {/* Preview */}
            {indicatorValue.trim() && (
              <div style={{ padding: 12, borderRadius: 10, background: "#0f172a", fontFamily: "monospace", fontSize: 12, color: "#0ea5e9" }}>
                {INDICATOR_TEMPLATES[selectedTemplate].patternFn(indicatorValue.trim())}
              </div>
            )}

            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
              <input type="checkbox" checked={createSco} onChange={e => setCreateSco(e.target.checked)} style={{ width: "auto" }} />
              Also create corresponding SCO ({INDICATOR_TEMPLATES[selectedTemplate].scoType})
            </label>

            <button
              type="button" className="button" style={{ justifySelf: "start" }}
              disabled={!indicatorValue.trim()}
              onClick={handleQuickIndicator}
            >Create Indicator</button>
          </div>
        )}

        {/* Standard SDO/SCO Type selector */}
        {category !== "quick-indicator" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(155px, 1fr))", gap: 8, marginBottom: 20 }}>
              {schemas.map((s: StixTypeSchema) => (
                <button
                  key={s.type}
                  type="button"
                  onClick={() => setSelectedType(s.type)}
                  style={{
                    padding: "10px 12px", borderRadius: 12, fontSize: 13, fontWeight: 600,
                    cursor: "pointer", textAlign: "left",
                    border: selectedType === s.type ? `2px solid ${STIX_TYPE_COLORS[s.type] || "var(--accent)"}` : "1px solid var(--line)",
                    background: selectedType === s.type ? `${STIX_TYPE_COLORS[s.type] || "var(--accent)"}10` : "white",
                    color: selectedType === s.type ? STIX_TYPE_COLORS[s.type] || "var(--accent)" : "var(--ink)",
                  }}
                >
                  <div>{s.label}</div>
                  <div style={{ fontSize: 11, fontWeight: 400, color: "var(--muted)", marginTop: 2 }}>{s.type}</div>
                </button>
              ))}
            </div>

            {schema && (
              <div style={{ marginBottom: 16, padding: "10px 14px", borderRadius: 10, background: "rgba(37,99,235,0.04)", fontSize: 13, color: "var(--muted)" }}>
                {schema.description}
              </div>
            )}

            {schema && (
              <StixForm key={selectedType} schema={schema} onSubmit={handleCreate} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
