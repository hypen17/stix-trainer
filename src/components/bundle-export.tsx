"use client";

import { useState, useMemo } from "react";
import { Download, Copy, Upload, Check, AlertTriangle, XCircle } from "lucide-react";
import { useStixStore } from "@/hooks/use-stix-store";
import { buildBundle, serializeBundle, parseBundle } from "@/lib/bundle";
import { validateBundle } from "@/lib/stix-validation";
import type { StixObject } from "@/hooks/use-stix-store";

export function BundleExport() {
  const { caseObjects, activeCase, importBundle, clearCase } = useStixStore();
  const [copied, setCopied] = useState(false);
  const [importMode, setImportMode] = useState(false);
  const [importJson, setImportJson] = useState("");
  const [importError, setImportError] = useState("");

  // Strip _caseId from exported objects
  const exportObjects = useMemo(() =>
    caseObjects.map(o => {
      const { _caseId, ...rest } = o;
      void _caseId;
      return rest as StixObject;
    }),
  [caseObjects]);

  const bundle = useMemo(() => buildBundle(exportObjects), [exportObjects]);
  const json = useMemo(() => serializeBundle(bundle), [bundle]);
  const validation = useMemo(() => validateBundle(exportObjects), [exportObjects]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const caseName = (activeCase?.name || "bundle").replace(/[^a-zA-Z0-9-_]/g, "_");
    a.download = `stix-${caseName}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const objects = parseBundle(importJson);
    if (!objects) {
      setImportError("Invalid STIX bundle JSON. Expected { type: \"bundle\", objects: [...] }");
      return;
    }
    importBundle(objects);
    setImportJson("");
    setImportMode(false);
    setImportError("");
  };

  return (
    <div>
      <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800 }}>Export Bundle</h2>
      <p style={{ margin: "0 0 20px", color: "var(--muted)", fontSize: 14 }}>
        Export &quot;{activeCase?.name}&quot; as a STIX 2.1 Bundle JSON.
      </p>

      {/* Validation */}
      <div className="panel" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
          {validation.valid ? (
            <><Check size={16} style={{ color: "var(--ok)" }} /> Validation Passed</>
          ) : (
            <><XCircle size={16} style={{ color: "var(--critical)" }} /> Validation Issues</>
          )}
        </h3>

        {validation.errors.length > 0 && (
          <div style={{ marginBottom: 10 }}>
            {validation.errors.map((e, i) => (
              <div key={i} style={{ fontSize: 12, color: "var(--critical)", padding: "3px 0", display: "flex", alignItems: "start", gap: 6 }}>
                <XCircle size={12} style={{ marginTop: 2, flexShrink: 0 }} /> {e}
              </div>
            ))}
          </div>
        )}

        {validation.warnings.length > 0 && (
          <div>
            {validation.warnings.map((w, i) => (
              <div key={i} style={{ fontSize: 12, color: "var(--warning)", padding: "3px 0", display: "flex", alignItems: "start", gap: 6 }}>
                <AlertTriangle size={12} style={{ marginTop: 2, flexShrink: 0 }} /> {w}
              </div>
            ))}
          </div>
        )}

        {validation.errors.length === 0 && validation.warnings.length === 0 && (
          <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>
            {caseObjects.length} objects ready for export. No issues found.
          </p>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <button type="button" className="button" onClick={handleDownload} disabled={caseObjects.length === 0}>
          <Download size={16} /> Download .json
        </button>
        <button type="button" className="button secondary" onClick={handleCopy} disabled={caseObjects.length === 0}>
          {copied ? <><Check size={16} /> Copied!</> : <><Copy size={16} /> Copy to Clipboard</>}
        </button>
        <button type="button" className="button secondary" onClick={() => setImportMode(!importMode)}>
          <Upload size={16} /> Import Bundle
        </button>
        <button
          type="button" className="button danger"
          onClick={() => { if (confirm(`Clear all objects in "${activeCase?.name}"?`)) clearCase(); }}
          disabled={caseObjects.length === 0}
        >Clear Case</button>
      </div>

      {/* Import */}
      {importMode && (
        <div className="panel" style={{ padding: 20, marginBottom: 16 }}>
          <h3 style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 700 }}>Import STIX Bundle</h3>
          <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--muted)" }}>
            Paste a STIX 2.1 bundle JSON below. Objects will be added to &quot;{activeCase?.name}&quot;.
          </p>
          <textarea
            value={importJson}
            onChange={e => { setImportJson(e.target.value); setImportError(""); }}
            placeholder='{"type": "bundle", "id": "bundle--...", "spec_version": "2.1", "objects": [...]}'
            style={{ width: "100%", minHeight: 120, fontFamily: "monospace", fontSize: 12, padding: 12, borderRadius: 10, border: "1px solid rgba(16,24,40,0.14)" }}
          />
          {importError && (
            <div style={{ fontSize: 12, color: "var(--critical)", marginTop: 6 }}>{importError}</div>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button type="button" className="button small" onClick={handleImport} disabled={!importJson.trim()}>Import</button>
            <button type="button" className="button small secondary" onClick={() => { setImportMode(false); setImportJson(""); setImportError(""); }}>Cancel</button>
          </div>
        </div>
      )}

      {/* JSON Preview */}
      <div className="panel" style={{ padding: 20 }}>
        <h3 style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 700 }}>
          Bundle Preview
          <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: 12, marginLeft: 8 }}>
            {caseObjects.length} objects, {(json.length / 1024).toFixed(1)} KB
          </span>
        </h3>
        <pre style={{
          background: "#0f172a", color: "#e2e8f0", padding: 16, borderRadius: 12,
          overflow: "auto", maxHeight: 400, fontSize: 12, lineHeight: 1.6, margin: 0
        }}>
          {json}
        </pre>
      </div>
    </div>
  );
}
