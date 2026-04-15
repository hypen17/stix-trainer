"use client";

import { useState } from "react";
import { useStixStore, type ViewId } from "@/hooks/use-stix-store";
import { PlusCircle, List, GitBranch, Share2, Download, FolderOpen, Plus, Trash2, Edit3, Check, X } from "lucide-react";

const NAV_ITEMS: { id: ViewId; label: string; icon: typeof PlusCircle }[] = [
  { id: "create", label: "Create Object", icon: PlusCircle },
  { id: "list", label: "Objects", icon: List },
  { id: "relationships", label: "Relationships", icon: GitBranch },
  { id: "graph", label: "Graph", icon: Share2 },
  { id: "export", label: "Export Bundle", icon: Download },
];

const SCO_TYPES = new Set(["artifact", "autonomous-system", "domain-name", "email-addr", "file", "ipv4-addr", "ipv6-addr", "network-traffic", "process", "url"]);
const SRO_TYPES = new Set(["relationship", "sighting"]);

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, caseObjects, activeCase, setView, addCase, setActiveCase, deleteCase, updateCase } = useStixStore();
  const [newCaseName, setNewCaseName] = useState("");
  const [showNewCase, setShowNewCase] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");

  const sdoCount = caseObjects.filter(o => !SRO_TYPES.has(o.type) && !SCO_TYPES.has(o.type)).length;
  const sroCount = caseObjects.filter(o => SRO_TYPES.has(o.type)).length;
  const scoCount = caseObjects.filter(o => SCO_TYPES.has(o.type)).length;

  const handleAddCase = () => {
    if (!newCaseName.trim()) return;
    addCase(newCaseName.trim());
    setNewCaseName("");
    setShowNewCase(false);
  };

  const handleRename = (id: string) => {
    if (!renameVal.trim()) return;
    const c = state.cases.find(x => x.id === id);
    if (c) updateCase({ ...c, name: renameVal.trim() });
    setRenamingId(null);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 11, letterSpacing: "0.16em", textTransform: "uppercase", opacity: 0.6 }}>Training Tool</div>
          <h1 style={{ margin: "6px 0 4px", fontSize: 22, lineHeight: 1.1, fontWeight: 800 }}>STIX 2.1<br />Workbench</h1>
        </div>

        {/* Case Switcher */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.5 }}>Cases</span>
            <button
              type="button"
              onClick={() => setShowNewCase(!showNewCase)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.6)", padding: 2 }}
              title="New Case"
            ><Plus size={14} /></button>
          </div>

          {showNewCase && (
            <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
              <input
                type="text" value={newCaseName} onChange={e => setNewCaseName(e.target.value)}
                placeholder="Case name..."
                onKeyDown={e => { if (e.key === "Enter") handleAddCase(); }}
                style={{ flex: 1, padding: "6px 8px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "white", fontSize: 12 }}
              />
              <button type="button" onClick={handleAddCase} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.8)" }}><Check size={14} /></button>
            </div>
          )}

          <div style={{ display: "grid", gap: 2, maxHeight: 200, overflowY: "auto" }}>
            {state.cases.map(c => (
              <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                {renamingId === c.id ? (
                  <div style={{ display: "flex", gap: 2, flex: 1 }}>
                    <input
                      type="text" value={renameVal} onChange={e => setRenameVal(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") handleRename(c.id); if (e.key === "Escape") setRenamingId(null); }}
                      autoFocus
                      style={{ flex: 1, padding: "4px 6px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "white", fontSize: 12 }}
                    />
                    <button type="button" onClick={() => handleRename(c.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.6)" }}><Check size={12} /></button>
                    <button type="button" onClick={() => setRenamingId(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.4)" }}><X size={12} /></button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveCase(c.id)}
                    style={{
                      flex: 1, display: "flex", alignItems: "center", gap: 6, padding: "6px 8px", borderRadius: 8,
                      border: "none", cursor: "pointer", fontSize: 12, textAlign: "left",
                      background: state.activeCaseId === c.id ? "rgba(37,99,235,0.25)" : "rgba(255,255,255,0.04)",
                      color: state.activeCaseId === c.id ? "white" : "rgba(255,255,255,0.6)",
                      fontWeight: state.activeCaseId === c.id ? 700 : 400,
                    }}
                  >
                    <FolderOpen size={12} />
                    <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                    <span style={{ fontSize: 10, opacity: 0.5 }}>
                      {state.objects.filter(o => o._caseId === c.id).length}
                    </span>
                  </button>
                )}
                {renamingId !== c.id && (
                  <div style={{ display: "flex", gap: 1 }}>
                    <button type="button" onClick={() => { setRenamingId(c.id); setRenameVal(c.name); }}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.3)", padding: 2 }}><Edit3 size={11} /></button>
                    {state.cases.length > 1 && (
                      <button type="button" onClick={() => { if (confirm(`Delete case "${c.name}" and all its objects?`)) deleteCase(c.id); }}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.3)", padding: 2 }}><Trash2 size={11} /></button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", margin: "4px 0 12px" }} />

        {/* Quick stats */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 14 }}>
          {[
            { label: "SDO", count: sdoCount },
            { label: "SRO", count: sroCount },
            { label: "SCO", count: scoCount },
          ].map(({ label, count }) => (
            <div key={label} style={{ textAlign: "center", padding: "5px 0", background: "rgba(255,255,255,0.06)", borderRadius: 8 }}>
              <div style={{ fontSize: 15, fontWeight: 800 }}>{count}</div>
              <div style={{ fontSize: 9, opacity: 0.5, textTransform: "uppercase" }}>{label}</div>
            </div>
          ))}
        </div>

        <nav style={{ display: "grid", gap: 3 }}>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-link${state.view === id ? " active" : ""}`}
              onClick={() => setView(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
              {id === "list" && caseObjects.length > 0 && (
                <span style={{
                  marginLeft: "auto", fontSize: 10, fontWeight: 700,
                  padding: "2px 7px", borderRadius: 99,
                  background: "rgba(255,255,255,0.12)"
                }}>{caseObjects.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div style={{ marginTop: "auto", paddingTop: 16, fontSize: 11, opacity: 0.35 }}>
          {activeCase?.name || "STIX 2.1"}
        </div>
      </aside>

      <main className="content">{children}</main>
    </div>
  );
}
