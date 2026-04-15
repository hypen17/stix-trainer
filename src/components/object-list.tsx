"use client";

import { useState } from "react";
import { Trash2, Edit3, Search, GitBranch } from "lucide-react";
import { useStixStore, getDisplayName } from "@/hooks/use-stix-store";
import { SCHEMA_MAP } from "@/lib/stix-schemas";
import { STIX_TYPE_COLORS } from "@/lib/stix-constants";
import { StixForm } from "./stix-form";

type Filter = "all" | "sdo" | "sro" | "sco";

const SCO_TYPES = new Set(["artifact", "autonomous-system", "domain-name", "email-addr", "file", "ipv4-addr", "ipv6-addr", "network-traffic", "process", "url"]);
const SRO_TYPES = new Set(["relationship", "sighting"]);

function getCategory(type: string): "sdo" | "sro" | "sco" {
  if (SRO_TYPES.has(type)) return "sro";
  if (SCO_TYPES.has(type)) return "sco";
  return "sdo";
}

export function ObjectList() {
  const { state, caseObjects, deleteObject, updateObject, setEditing, setLinkingSource, getObjectLabel } = useStixStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const filtered = caseObjects.filter(o => {
    if (filter !== "all" && getCategory(o.type) !== filter) return false;
    if (search) {
      const s = search.toLowerCase();
      const name = getDisplayName(o).toLowerCase();
      return name.includes(s) || o.type.includes(s) || o.id.toLowerCase().includes(s);
    }
    return true;
  });

  const editingObj = state.editingId ? caseObjects.find(o => o.id === state.editingId) : null;
  const editingSchema = editingObj ? SCHEMA_MAP.get(editingObj.type) : null;

  return (
    <div>
      <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800 }}>Objects</h2>
      <p style={{ margin: "0 0 20px", color: "var(--muted)", fontSize: 14 }}>
        {caseObjects.length} object{caseObjects.length !== 1 ? "s" : ""} in this case
      </p>

      <div className="panel" style={{ padding: 24 }}>
        <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center", flexWrap: "wrap" }}>
          <div className="tabs">
            {(["all", "sdo", "sro", "sco"] as Filter[]).map(f => (
              <button key={f} type="button" className={`tab${filter === f ? " active" : ""}`} onClick={() => setFilter(f)}>
                {f.toUpperCase()}
              </button>
            ))}
          </div>
          <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
            <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, type, or ID..."
              style={{ width: "100%", padding: "10px 12px 10px 32px", borderRadius: 10, border: "1px solid rgba(16,24,40,0.14)", background: "white", fontSize: 14 }}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "var(--muted)", fontSize: 14 }}>
            {caseObjects.length === 0 ? "No objects yet. Go to Create Object to get started." : "No objects match your filter."}
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Name / Value</th>
                <th>ID</th>
                <th>Created</th>
                <th style={{ width: 110 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(obj => {
                const displayName = obj.type === "relationship"
                  ? `${getObjectLabel(obj.source_ref as string)} → ${obj.relationship_type} → ${getObjectLabel(obj.target_ref as string)}`
                  : getDisplayName(obj);
                return (
                  <tr key={obj.id}>
                    <td>
                      <span className="pill" style={{
                        background: `${STIX_TYPE_COLORS[obj.type] || "#667085"}15`,
                        color: STIX_TYPE_COLORS[obj.type] || "#667085",
                        border: `1px solid ${STIX_TYPE_COLORS[obj.type] || "#667085"}30`
                      }}>
                        {obj.type}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600, fontSize: 13, maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {displayName}
                    </td>
                    <td><code style={{ fontSize: 11, color: "var(--muted)" }}>{obj.id.substring(0, 24)}...</code></td>
                    <td style={{ fontSize: 12, color: "var(--muted)" }}>
                      {new Date(obj.created).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 3 }}>
                        {!SRO_TYPES.has(obj.type) && (
                          <button
                            type="button" className="button small" title="Create relationship from this object"
                            style={{ background: "var(--accent-2)", padding: "5px 8px" }}
                            onClick={() => setLinkingSource(obj.id)}
                          ><GitBranch size={12} /></button>
                        )}
                        <button
                          type="button" className="button small secondary"
                          onClick={() => setEditing(obj.id)}
                          title="Edit"
                        ><Edit3 size={13} /></button>
                        <button
                          type="button" className="button small danger"
                          onClick={() => { if (confirm("Delete this object?")) deleteObject(obj.id); }}
                          title="Delete"
                          style={{ padding: "5px 8px" }}
                        ><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit Modal */}
      {editingObj && editingSchema && (
        <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) setEditing(null); }}>
          <div className="modal">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Edit {editingSchema.label}</h3>
              <button type="button" className="button small secondary" onClick={() => setEditing(null)}>Close</button>
            </div>
            <StixForm
              schema={editingSchema}
              initialValues={editingObj}
              submitLabel="Update Object"
              onSubmit={(values) => {
                updateObject({
                  ...editingObj,
                  ...values,
                  modified: new Date().toISOString(),
                });
                setEditing(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
