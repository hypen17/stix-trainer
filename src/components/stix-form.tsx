"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Plus, X } from "lucide-react";
import type { FieldSchema, StixTypeSchema } from "@/lib/stix-schemas";
import { COMMON_OPTIONAL_FIELDS } from "@/lib/stix-schemas";
import { KILL_CHAIN_PHASES_MITRE, HASH_ALGORITHM_OV } from "@/lib/stix-constants";
import { useStixStore, getDisplayName, type StixObject } from "@/hooks/use-stix-store";

// ── Field Renderers ─────────────────────────────────────────────────

function StringField({ field, value, onChange }: { field: FieldSchema; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label>{field.label}{field.required && <span style={{ color: "var(--critical)" }}> *</span>}</label>
      <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={field.description} />
      <div className="hint">{field.description}</div>
    </div>
  );
}

function TextField({ field, value, onChange }: { field: FieldSchema; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label>{field.label}{field.required && <span style={{ color: "var(--critical)" }}> *</span>}</label>
      <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={field.description} />
      <div className="hint">{field.description}</div>
    </div>
  );
}

function BooleanField({ field, value, onChange }: { field: FieldSchema; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="field">
      <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} style={{ width: "auto" }} />
        {field.label}{field.required && <span style={{ color: "var(--critical)" }}> *</span>}
      </label>
      <div className="hint">{field.description}</div>
    </div>
  );
}

function IntegerField({ field, value, onChange }: { field: FieldSchema; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label>{field.label}{field.required && <span style={{ color: "var(--critical)" }}> *</span>}</label>
      <input type="number" value={value} onChange={e => onChange(e.target.value)} placeholder={field.description} />
      <div className="hint">{field.description}</div>
    </div>
  );
}

function DateTimeField({ field, value, onChange }: { field: FieldSchema; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label>{field.label}{field.required && <span style={{ color: "var(--critical)" }}> *</span>}</label>
      <input type="datetime-local" value={value} onChange={e => onChange(e.target.value)} />
      <div className="hint">{field.description}</div>
    </div>
  );
}

function EnumField({ field, value, onChange }: { field: FieldSchema; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label>{field.label}{field.required && <span style={{ color: "var(--critical)" }}> *</span>}</label>
      <select value={value} onChange={e => onChange(e.target.value)}>
        <option value="">-- Select --</option>
        {field.vocab?.map(v => <option key={v} value={v}>{v}</option>)}
      </select>
      <div className="hint">{field.description}</div>
    </div>
  );
}

function EnumMultiField({ field, value, onChange }: { field: FieldSchema; value: string[]; onChange: (v: string[]) => void }) {
  const toggle = (item: string) => {
    if (value.includes(item)) onChange(value.filter(v => v !== item));
    else onChange([...value, item]);
  };

  return (
    <div className="field">
      <label>{field.label}{field.required && <span style={{ color: "var(--critical)" }}> *</span>}</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "8px 0" }}>
        {field.vocab?.map(v => (
          <button
            key={v}
            type="button"
            onClick={() => toggle(v)}
            style={{
              padding: "4px 10px", borderRadius: 8, fontSize: 12, fontWeight: 600,
              border: value.includes(v) ? "1px solid var(--accent)" : "1px solid rgba(16,24,40,0.12)",
              background: value.includes(v) ? "rgba(37,99,235,0.1)" : "white",
              color: value.includes(v) ? "var(--accent)" : "var(--muted)",
              cursor: "pointer"
            }}
          >{v}</button>
        ))}
      </div>
      <div className="hint">{field.description}</div>
    </div>
  );
}

function StringListField({ field, value, onChange }: { field: FieldSchema; value: string[]; onChange: (v: string[]) => void }) {
  const [input, setInput] = useState("");
  const add = () => {
    const trimmed = input.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
      setInput("");
    }
  };

  return (
    <div className="field">
      <label>{field.label}{field.required && <span style={{ color: "var(--critical)" }}> *</span>}</label>
      <div className="tag-input-list">
        {value.map(v => (
          <span key={v} className="tag">
            {v}
            <button type="button" onClick={() => onChange(value.filter(x => x !== v))}>×</button>
          </span>
        ))}
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Add item..."
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          style={{ flex: 1 }}
        />
        <button type="button" className="button small secondary" onClick={add}><Plus size={14} /></button>
      </div>
      <div className="hint">{field.description}</div>
    </div>
  );
}

function RefField({ field, value, onChange }: { field: FieldSchema; value: string; onChange: (v: string) => void }) {
  const { caseObjects } = useStixStore();
  const candidates = field.refTypes
    ? caseObjects.filter(o => field.refTypes!.includes(o.type))
    : caseObjects;

  return (
    <div className="field">
      <label>{field.label}{field.required && <span style={{ color: "var(--critical)" }}> *</span>}</label>
      <select value={value} onChange={e => onChange(e.target.value)}>
        <option value="">-- Select Object --</option>
        {candidates.map(o => (
          <option key={o.id} value={o.id}>
            {getDisplayName(o)} ({o.type})
          </option>
        ))}
      </select>
      <div className="hint">{field.description}</div>
    </div>
  );
}

function RefListField({ field, value, onChange }: { field: FieldSchema; value: string[]; onChange: (v: string[]) => void }) {
  const { caseObjects, getObjectLabel } = useStixStore();
  const candidates = field.refTypes
    ? caseObjects.filter(o => field.refTypes!.includes(o.type))
    : caseObjects;

  const add = (id: string) => {
    if (id && !value.includes(id)) onChange([...value, id]);
  };

  return (
    <div className="field">
      <label>{field.label}{field.required && <span style={{ color: "var(--critical)" }}> *</span>}</label>
      <div className="tag-input-list">
        {value.map(id => (
          <span key={id} className="tag">
            {getObjectLabel(id)}
            <button type="button" onClick={() => onChange(value.filter(x => x !== id))}>×</button>
          </span>
        ))}
      </div>
      <select onChange={e => { add(e.target.value); e.target.value = ""; }}>
        <option value="">-- Add Object Reference --</option>
        {candidates.filter(o => !value.includes(o.id)).map(o => (
          <option key={o.id} value={o.id}>
            {getDisplayName(o)} ({o.type})
          </option>
        ))}
      </select>
      <div className="hint">{field.description}</div>
    </div>
  );
}

function ExternalRefsField({ field, value, onChange }: { field: FieldSchema; value: Array<{ source_name: string; description?: string; url?: string; external_id?: string }>; onChange: (v: Array<{ source_name: string; description?: string; url?: string; external_id?: string }>) => void }) {
  const [draft, setDraft] = useState({ source_name: "", description: "", url: "", external_id: "" });

  const add = () => {
    if (!draft.source_name.trim()) return;
    const entry: { source_name: string; description?: string; url?: string; external_id?: string } = { source_name: draft.source_name.trim() };
    if (draft.description.trim()) entry.description = draft.description.trim();
    if (draft.url.trim()) entry.url = draft.url.trim();
    if (draft.external_id.trim()) entry.external_id = draft.external_id.trim();
    onChange([...value, entry]);
    setDraft({ source_name: "", description: "", url: "", external_id: "" });
  };

  return (
    <div className="field">
      <label>{field.label}</label>
      {value.map((ref, i) => (
        <div key={i} className="panel-soft" style={{ padding: 10, display: "flex", justifyContent: "space-between", alignItems: "start" }}>
          <div style={{ fontSize: 13 }}>
            <strong>{ref.source_name}</strong>
            {ref.external_id && <span style={{ color: "var(--muted)" }}> ({ref.external_id})</span>}
            {ref.url && <div style={{ fontSize: 12, color: "var(--accent)" }}>{ref.url}</div>}
          </div>
          <button type="button" style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)" }} onClick={() => onChange(value.filter((_, j) => j !== i))}><X size={14} /></button>
        </div>
      ))}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
        <input placeholder="Source Name *" value={draft.source_name} onChange={e => setDraft({ ...draft, source_name: e.target.value })} />
        <input placeholder="External ID" value={draft.external_id} onChange={e => setDraft({ ...draft, external_id: e.target.value })} />
        <input placeholder="URL" value={draft.url} onChange={e => setDraft({ ...draft, url: e.target.value })} style={{ gridColumn: "1 / -1" }} />
      </div>
      <button type="button" className="button small secondary" onClick={add} style={{ justifySelf: "start" }}>
        <Plus size={14} /> Add Reference
      </button>
      <div className="hint">{field.description}</div>
    </div>
  );
}

function KillChainField({ field, value, onChange }: { field: FieldSchema; value: Array<{ kill_chain_name: string; phase_name: string }>; onChange: (v: Array<{ kill_chain_name: string; phase_name: string }>) => void }) {
  const add = (phase: string) => {
    if (!value.find(v => v.phase_name === phase)) {
      onChange([...value, { kill_chain_name: "mitre-attack", phase_name: phase }]);
    }
  };

  return (
    <div className="field">
      <label>{field.label}{field.required && <span style={{ color: "var(--critical)" }}> *</span>}</label>
      <div className="tag-input-list">
        {value.map(v => (
          <span key={v.phase_name} className="tag">
            {v.phase_name}
            <button type="button" onClick={() => onChange(value.filter(x => x.phase_name !== v.phase_name))}>×</button>
          </span>
        ))}
      </div>
      <select onChange={e => { if (e.target.value) { add(e.target.value); e.target.value = ""; } }}>
        <option value="">-- Add Kill Chain Phase --</option>
        {KILL_CHAIN_PHASES_MITRE.filter(p => !value.find(v => v.phase_name === p)).map(p => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>
      <div className="hint">{field.description}</div>
    </div>
  );
}

function HashesField({ field, value, onChange }: { field: FieldSchema; value: Record<string, string>; onChange: (v: Record<string, string>) => void }) {
  const [algo, setAlgo] = useState("");
  const [hash, setHash] = useState("");

  const add = () => {
    if (algo && hash.trim()) {
      onChange({ ...value, [algo]: hash.trim() });
      setAlgo("");
      setHash("");
    }
  };

  return (
    <div className="field">
      <label>{field.label}{field.required && <span style={{ color: "var(--critical)" }}> *</span>}</label>
      {Object.entries(value).map(([k, v]) => (
        <div key={k} className="tag-input-list">
          <span className="tag">
            {k}: {v.substring(0, 16)}...
            <button type="button" onClick={() => {
              const next = { ...value };
              delete next[k];
              onChange(next);
            }}>×</button>
          </span>
        </div>
      ))}
      <div style={{ display: "flex", gap: 6 }}>
        <select value={algo} onChange={e => setAlgo(e.target.value)} style={{ width: 120 }}>
          <option value="">Algorithm</option>
          {HASH_ALGORITHM_OV.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        <input type="text" value={hash} onChange={e => setHash(e.target.value)} placeholder="Hash value" style={{ flex: 1 }}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
        />
        <button type="button" className="button small secondary" onClick={add}><Plus size={14} /></button>
      </div>
      <div className="hint">{field.description}</div>
    </div>
  );
}

// ── Generic Field Renderer ──────────────────────────────────────────

function FieldRenderer({ field, value, onChange }: { field: FieldSchema; value: unknown; onChange: (v: unknown) => void }) {
  switch (field.type) {
    case "string": return <StringField field={field} value={(value as string) ?? ""} onChange={onChange} />;
    case "text": return <TextField field={field} value={(value as string) ?? ""} onChange={onChange} />;
    case "boolean": return <BooleanField field={field} value={(value as boolean) ?? false} onChange={onChange} />;
    case "integer": return <IntegerField field={field} value={value != null ? String(value) : ""} onChange={onChange} />;
    case "datetime": return <DateTimeField field={field} value={(value as string) ?? ""} onChange={onChange} />;
    case "enum": return <EnumField field={field} value={(value as string) ?? ""} onChange={onChange} />;
    case "enum-multi": return <EnumMultiField field={field} value={(value as string[]) ?? []} onChange={onChange} />;
    case "string-list": return <StringListField field={field} value={(value as string[]) ?? []} onChange={onChange} />;
    case "ref": return <RefField field={field} value={(value as string) ?? ""} onChange={onChange} />;
    case "ref-list": return <RefListField field={field} value={(value as string[]) ?? []} onChange={onChange} />;
    case "external-refs": return <ExternalRefsField field={field} value={(value as Array<{ source_name: string }>) ?? []} onChange={onChange} />;
    case "kill-chain": return <KillChainField field={field} value={(value as Array<{ kill_chain_name: string; phase_name: string }>) ?? []} onChange={onChange} />;
    case "hashes": return <HashesField field={field} value={(value as Record<string, string>) ?? {}} onChange={onChange} />;
  }
}

// ── Collapsible Section ─────────────────────────────────────────────

function CollapsibleSection({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button type="button" className="collapsible-header" onClick={() => setOpen(!open)}>
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        {title}
      </button>
      {open && <div style={{ display: "grid", gap: 14, paddingBottom: 8 }}>{children}</div>}
    </div>
  );
}

// ── Main Form Component ─────────────────────────────────────────────

interface StixFormProps {
  schema: StixTypeSchema;
  initialValues?: Record<string, unknown>;
  onSubmit: (values: Record<string, unknown>) => void;
  submitLabel?: string;
}

export function StixForm({ schema, initialValues, onSubmit, submitLabel = "Create Object" }: StixFormProps) {
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const defaults: Record<string, unknown> = {};
    for (const field of [...schema.fields, ...COMMON_OPTIONAL_FIELDS]) {
      if (initialValues && field.key in initialValues) {
        defaults[field.key] = initialValues[field.key];
      } else if (field.default !== undefined) {
        defaults[field.key] = field.default;
      }
    }
    return defaults;
  });

  const [errors, setErrors] = useState<string[]>([]);

  const setValue = (key: string, val: unknown) => {
    setValues(prev => ({ ...prev, [key]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: string[] = [];
    for (const field of schema.fields) {
      if (!field.required) continue;
      const val = values[field.key];
      if (val === undefined || val === null || val === "") errs.push(`${field.label} is required`);
      if (field.type === "ref-list" && Array.isArray(val) && val.length === 0) errs.push(`${field.label} requires at least one reference`);
    }
    if (errs.length > 0) {
      setErrors(errs);
      return;
    }
    setErrors([]);

    // Build clean values (strip empty)
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(values)) {
      if (val === "" || val === undefined || val === null) continue;
      if (Array.isArray(val) && val.length === 0) continue;
      if (typeof val === "object" && val !== null && !Array.isArray(val) && Object.keys(val).length === 0) continue;
      // Convert datetime-local to ISO
      if (typeof val === "string" && val.includes("T") && val.length === 16) {
        clean[key] = new Date(val).toISOString();
        continue;
      }
      // Convert integer strings
      const fieldSchema = [...schema.fields, ...COMMON_OPTIONAL_FIELDS].find(f => f.key === key);
      if (fieldSchema?.type === "integer" && typeof val === "string") {
        clean[key] = parseInt(val, 10);
        continue;
      }
      clean[key] = val;
    }
    onSubmit(clean);
  };

  const requiredFields = schema.fields.filter(f => f.required);
  const optionalFields = schema.fields.filter(f => !f.required);

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
      {errors.length > 0 && (
        <div style={{ padding: 12, borderRadius: 10, background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.15)", fontSize: 13, color: "var(--critical)" }}>
          {errors.map((e, i) => <div key={i}>{e}</div>)}
        </div>
      )}

      {/* Required fields - always shown */}
      {requiredFields.length > 0 && (
        <div style={{ display: "grid", gap: 14 }}>
          {requiredFields.map(field => (
            <FieldRenderer key={field.key} field={field} value={values[field.key]} onChange={v => setValue(field.key, v)} />
          ))}
        </div>
      )}

      {/* Optional type-specific fields */}
      {optionalFields.length > 0 && (
        <CollapsibleSection title={`Optional Fields (${optionalFields.length})`}>
          {optionalFields.map(field => (
            <FieldRenderer key={field.key} field={field} value={values[field.key]} onChange={v => setValue(field.key, v)} />
          ))}
        </CollapsibleSection>
      )}

      {/* Common properties */}
      <CollapsibleSection title="Common Properties">
        {COMMON_OPTIONAL_FIELDS.map(field => (
          <FieldRenderer key={field.key} field={field} value={values[field.key]} onChange={v => setValue(field.key, v)} />
        ))}
      </CollapsibleSection>

      <button type="submit" className="button" style={{ justifySelf: "start" }}>
        {submitLabel}
      </button>
    </form>
  );
}
