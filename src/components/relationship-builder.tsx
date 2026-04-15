"use client";

import { useState, useEffect } from "react";
import { Check, GitBranch, Eye, Trash2 } from "lucide-react";
import { useStixStore, getDisplayName } from "@/hooks/use-stix-store";
import { RELATIONSHIP_TYPES, STIX_TYPE_COLORS } from "@/lib/stix-constants";
import { generateStixId } from "@/lib/stix-id";

// Suggest relationship types based on source/target types
function suggestRelTypes(sourceType: string, targetType: string): string[] {
  const suggestions: string[] = [];
  const s = sourceType, t = targetType;

  if (["threat-actor", "intrusion-set"].includes(s) && ["malware", "tool"].includes(t)) suggestions.push("uses");
  if (["threat-actor", "intrusion-set", "campaign"].includes(s) && ["identity", "location", "vulnerability"].includes(t)) suggestions.push("targets");
  if (["campaign", "intrusion-set"].includes(s) && ["threat-actor"].includes(t)) suggestions.push("attributed-to");
  if (s === "indicator") suggestions.push("indicates");
  if (s === "course-of-action" && ["malware", "attack-pattern", "vulnerability"].includes(t)) suggestions.push("mitigates");
  if (s === "malware" && t === "malware") suggestions.push("variant-of");
  if (["malware", "tool"].includes(s) && t === "vulnerability") suggestions.push("exploits");
  if (["threat-actor", "intrusion-set"].includes(s) && t === "infrastructure") suggestions.push("hosts", "owns");
  if (s === "malware" && ["ipv4-addr", "ipv6-addr", "domain-name", "url"].includes(t)) suggestions.push("communicates-with", "beacons-to");
  if (["threat-actor", "malware", "campaign"].includes(s) && t === "attack-pattern") suggestions.push("uses");
  if (s === "infrastructure" && ["ipv4-addr", "ipv6-addr", "domain-name"].includes(t)) suggestions.push("consists-of");
  if (s === "identity" && t === "location") suggestions.push("located-at");

  if (!suggestions.includes("related-to")) suggestions.push("related-to");
  return suggestions;
}

type Tab = "relationship" | "sighting";

export function RelationshipBuilder() {
  const { state, caseObjects, addObject, getObjectLabel, deleteObject } = useStixStore();
  const [tab, setTab] = useState<Tab>("relationship");
  const [created, setCreated] = useState<string | null>(null);

  // Relationship state
  const [sourceRef, setSourceRef] = useState("");
  const [targetRef, setTargetRef] = useState("");
  const [relType, setRelType] = useState("");
  const [relDesc, setRelDesc] = useState("");

  // Sighting state
  const [sightingOfRef, setSightingOfRef] = useState("");
  const [sightingCount, setSightingCount] = useState("");
  const [sightingDesc, setSightingDesc] = useState("");

  // Pre-fill from linkingSource
  useEffect(() => {
    if (state.linkingSourceId) {
      setSourceRef(state.linkingSourceId);
      setTab("relationship");
    }
  }, [state.linkingSourceId]);

  const nonSroObjects = caseObjects.filter(o => o.type !== "relationship" && o.type !== "sighting");

  const existingRelationships = caseObjects.filter(o => o.type === "relationship");
  const existingSightings = caseObjects.filter(o => o.type === "sighting");

  // Compute suggestions
  const sourceObj = nonSroObjects.find(o => o.id === sourceRef);
  const targetObj = nonSroObjects.find(o => o.id === targetRef);
  const suggestions = sourceObj && targetObj ? suggestRelTypes(sourceObj.type, targetObj.type) : [];

  const handleCreateRelationship = () => {
    if (!sourceRef || !targetRef || !relType) return;
    const now = new Date().toISOString();
    const obj = {
      type: "relationship",
      id: generateStixId("relationship"),
      spec_version: "2.1" as const,
      created: now,
      modified: now,
      relationship_type: relType,
      source_ref: sourceRef,
      target_ref: targetRef,
      ...(relDesc.trim() ? { description: relDesc.trim() } : {}),
    };
    addObject(obj);
    setCreated(obj.id);
    setTargetRef(""); setRelType(""); setRelDesc("");
    // Keep sourceRef for chaining multiple relationships
    setTimeout(() => setCreated(null), 3000);
  };

  const handleCreateSighting = () => {
    if (!sightingOfRef) return;
    const now = new Date().toISOString();
    const obj = {
      type: "sighting",
      id: generateStixId("sighting"),
      spec_version: "2.1" as const,
      created: now,
      modified: now,
      sighting_of_ref: sightingOfRef,
      ...(sightingCount ? { count: parseInt(sightingCount, 10) } : {}),
      ...(sightingDesc.trim() ? { description: sightingDesc.trim() } : {}),
    };
    addObject(obj);
    setCreated(obj.id);
    setSightingOfRef(""); setSightingCount(""); setSightingDesc("");
    setTimeout(() => setCreated(null), 3000);
  };

  return (
    <div>
      <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800 }}>Relationships</h2>
      <p style={{ margin: "0 0 20px", color: "var(--muted)", fontSize: 14 }}>
        Create relationships (SROs) between your STIX objects.
      </p>

      {created && (
        <div style={{
          padding: 12, borderRadius: 12, marginBottom: 16,
          background: "rgba(21,128,61,0.06)", border: "1px solid rgba(21,128,61,0.15)",
          display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--ok)",
          animation: "fadeIn 200ms ease"
        }}>
          <Check size={16} /> SRO created
        </div>
      )}

      <div className="panel" style={{ padding: 24 }}>
        <div className="tabs" style={{ marginBottom: 20 }}>
          <button type="button" className={`tab${tab === "relationship" ? " active" : ""}`} onClick={() => setTab("relationship")}>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}><GitBranch size={14} /> Relationship</span>
          </button>
          <button type="button" className={`tab${tab === "sighting" ? " active" : ""}`} onClick={() => setTab("sighting")}>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}><Eye size={14} /> Sighting</span>
          </button>
        </div>

        {nonSroObjects.length < 2 && tab === "relationship" && (
          <div style={{ padding: 30, textAlign: "center", color: "var(--muted)", fontSize: 14 }}>
            You need at least 2 objects to create a relationship. Go to Create Object first.
          </div>
        )}

        {nonSroObjects.length < 1 && tab === "sighting" && (
          <div style={{ padding: 30, textAlign: "center", color: "var(--muted)", fontSize: 14 }}>
            You need at least 1 object to create a sighting. Go to Create Object first.
          </div>
        )}

        {/* Relationship Builder */}
        {tab === "relationship" && nonSroObjects.length >= 2 && (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 12, alignItems: "end" }}>
              <div className="field">
                <label>Source <span style={{ color: "var(--critical)" }}>*</span></label>
                <select value={sourceRef} onChange={e => { setSourceRef(e.target.value); setRelType(""); }}>
                  <option value="">-- Select Source --</option>
                  {nonSroObjects.map(o => (
                    <option key={o.id} value={o.id}>{getDisplayName(o)} ({o.type})</option>
                  ))}
                </select>
              </div>

              <div style={{ fontSize: 20, color: "var(--muted)", paddingBottom: 8 }}>&rarr;</div>

              <div className="field">
                <label>Target <span style={{ color: "var(--critical)" }}>*</span></label>
                <select value={targetRef} onChange={e => { setTargetRef(e.target.value); setRelType(""); }}>
                  <option value="">-- Select Target --</option>
                  {nonSroObjects.map(o => (
                    <option key={o.id} value={o.id}>{getDisplayName(o)} ({o.type})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Suggested relationship types */}
            {suggestions.length > 0 && sourceRef && targetRef && (
              <div className="field">
                <label>Relationship Type <span style={{ color: "var(--critical)" }}>*</span>
                  <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: 11, marginLeft: 6 }}>Suggested for {sourceObj?.type} &rarr; {targetObj?.type}</span>
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {suggestions.map(r => (
                    <button
                      key={r} type="button"
                      onClick={() => setRelType(r)}
                      style={{
                        padding: "6px 14px", borderRadius: 10, fontSize: 13, fontWeight: 600,
                        cursor: "pointer",
                        border: relType === r ? "2px solid var(--accent)" : "1px solid var(--line)",
                        background: relType === r ? "rgba(37,99,235,0.1)" : "white",
                        color: relType === r ? "var(--accent)" : "var(--ink)",
                      }}
                    >{r}</button>
                  ))}
                </div>
                <select value={relType} onChange={e => setRelType(e.target.value)} style={{ marginTop: 6 }}>
                  <option value="">-- Or select from all types --</option>
                  {RELATIONSHIP_TYPES.filter(r => !suggestions.includes(r)).map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            )}

            {/* Fallback if no suggestions (source/target not both selected) */}
            {(!sourceRef || !targetRef) && (
              <div className="field">
                <label>Relationship Type <span style={{ color: "var(--critical)" }}>*</span></label>
                <select value={relType} onChange={e => setRelType(e.target.value)}>
                  <option value="">-- Select type --</option>
                  {RELATIONSHIP_TYPES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            )}

            <div className="field">
              <label>Description (optional)</label>
              <textarea value={relDesc} onChange={e => setRelDesc(e.target.value)} placeholder="Describe this relationship..." style={{ minHeight: 50 }} />
            </div>

            {/* Visual preview */}
            {sourceRef && targetRef && relType && (
              <div style={{ padding: 14, borderRadius: 12, background: "rgba(37,99,235,0.04)", textAlign: "center", fontSize: 14 }}>
                <span style={{ fontWeight: 700, color: STIX_TYPE_COLORS[sourceObj?.type || ""] || "var(--ink)" }}>
                  {getObjectLabel(sourceRef)}
                </span>
                <span style={{ margin: "0 10px", padding: "3px 12px", borderRadius: 8, background: "rgba(37,99,235,0.1)", color: "var(--accent)", fontWeight: 700, fontSize: 13 }}>{relType}</span>
                <span style={{ fontWeight: 700, color: STIX_TYPE_COLORS[targetObj?.type || ""] || "var(--ink)" }}>
                  {getObjectLabel(targetRef)}
                </span>
              </div>
            )}

            <button
              type="button" className="button" style={{ justifySelf: "start" }}
              disabled={!sourceRef || !targetRef || !relType}
              onClick={handleCreateRelationship}
            >Create Relationship</button>
          </div>
        )}

        {/* Sighting Builder */}
        {tab === "sighting" && nonSroObjects.length >= 1 && (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
              <div className="field">
                <label>Sighting Of <span style={{ color: "var(--critical)" }}>*</span></label>
                <select value={sightingOfRef} onChange={e => setSightingOfRef(e.target.value)}>
                  <option value="">-- Select Object --</option>
                  {nonSroObjects.map(o => (
                    <option key={o.id} value={o.id}>{getDisplayName(o)} ({o.type})</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Count</label>
                <input type="number" value={sightingCount} onChange={e => setSightingCount(e.target.value)} placeholder="1" min={1} />
              </div>
            </div>

            <div className="field">
              <label>Description (optional)</label>
              <textarea value={sightingDesc} onChange={e => setSightingDesc(e.target.value)} placeholder="Describe this sighting..." style={{ minHeight: 50 }} />
            </div>

            <button
              type="button" className="button" style={{ justifySelf: "start" }}
              disabled={!sightingOfRef}
              onClick={handleCreateSighting}
            >Create Sighting</button>
          </div>
        )}
      </div>

      {/* Existing SROs */}
      {(existingRelationships.length > 0 || existingSightings.length > 0) && (
        <div className="panel" style={{ padding: 24, marginTop: 20 }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 16, fontWeight: 700 }}>Existing SROs ({existingRelationships.length + existingSightings.length})</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Detail</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {existingRelationships.map(r => (
                <tr key={r.id}>
                  <td><span className="pill" style={{ background: "rgba(99,102,241,0.1)", color: "#6366f1" }}>relationship</span></td>
                  <td style={{ fontSize: 13 }}>
                    <span style={{ fontWeight: 600 }}>{getObjectLabel(r.source_ref as string)}</span>
                    <span style={{ margin: "0 6px", padding: "2px 8px", borderRadius: 6, background: "rgba(99,102,241,0.08)", color: "#6366f1", fontSize: 12, fontWeight: 600 }}>
                      {r.relationship_type as string}
                    </span>
                    <span style={{ fontWeight: 600 }}>{getObjectLabel(r.target_ref as string)}</span>
                  </td>
                  <td>
                    <button type="button" className="button small danger" style={{ padding: "4px 6px" }}
                      onClick={() => { if (confirm("Delete this relationship?")) deleteObject(r.id); }}
                    ><Trash2 size={12} /></button>
                  </td>
                </tr>
              ))}
              {existingSightings.map(s => (
                <tr key={s.id}>
                  <td><span className="pill" style={{ background: "rgba(14,165,233,0.1)", color: "#0ea5e9" }}>sighting</span></td>
                  <td style={{ fontSize: 13 }}>
                    Sighting of <span style={{ fontWeight: 600 }}>{getObjectLabel(s.sighting_of_ref as string)}</span>
                    {s.count ? ` (x${s.count})` : ""}
                  </td>
                  <td>
                    <button type="button" className="button small danger" style={{ padding: "4px 6px" }}
                      onClick={() => { if (confirm("Delete this sighting?")) deleteObject(s.id); }}
                    ><Trash2 size={12} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
