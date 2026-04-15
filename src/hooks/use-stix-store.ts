"use client";

import { createContext, useContext, useReducer, useEffect, useCallback, type ReactNode } from "react";
import React from "react";
import { v4 as uuidv4 } from "uuid";

// ── Types ───────────────────────────────────────────────────────────

export interface StixObject {
  type: string;
  id: string;
  spec_version: "2.1";
  created: string;
  modified: string;
  _caseId: string;
  [key: string]: unknown;
}

export interface Case {
  id: string;
  name: string;
  description: string;
  created: string;
}

export type ViewId = "create" | "list" | "relationships" | "graph" | "export";

interface StixState {
  cases: Case[];
  activeCaseId: string;
  objects: StixObject[];
  view: ViewId;
  editingId: string | null;
  linkingSourceId: string | null; // for quick-link from object list
}

type StixAction =
  | { type: "ADD_OBJECT"; payload: StixObject }
  | { type: "UPDATE_OBJECT"; payload: StixObject }
  | { type: "DELETE_OBJECT"; payload: string }
  | { type: "SET_VIEW"; payload: ViewId }
  | { type: "SET_EDITING"; payload: string | null }
  | { type: "SET_LINKING_SOURCE"; payload: string | null }
  | { type: "CLEAR_CASE" }
  | { type: "IMPORT_BUNDLE"; payload: StixObject[] }
  | { type: "ADD_CASE"; payload: Case }
  | { type: "UPDATE_CASE"; payload: Case }
  | { type: "DELETE_CASE"; payload: string }
  | { type: "SET_ACTIVE_CASE"; payload: string }
  | { type: "HYDRATE"; payload: { cases: Case[]; objects: StixObject[]; activeCaseId: string } };

interface StixContextValue {
  state: StixState;
  // Case-scoped accessors (filtered by activeCaseId)
  activeCase: Case | undefined;
  caseObjects: StixObject[];
  // Object actions
  addObject: (obj: Omit<StixObject, "_caseId">) => void;
  updateObject: (obj: StixObject) => void;
  deleteObject: (id: string) => void;
  // Case actions
  addCase: (name: string, description?: string) => string;
  updateCase: (c: Case) => void;
  deleteCase: (id: string) => void;
  setActiveCase: (id: string) => void;
  // View actions
  setView: (view: ViewId) => void;
  setEditing: (id: string | null) => void;
  setLinkingSource: (id: string | null) => void;
  clearCase: () => void;
  importBundle: (objects: StixObject[]) => void;
  // Helpers
  getObjectById: (id: string) => StixObject | undefined;
  getObjectsByType: (type: string) => StixObject[];
  getObjectLabel: (id: string) => string;
}

/** Extract a human-readable short name from any STIX object. */
export function getDisplayName(obj: StixObject): string {
  if (obj.name) return obj.name as string;
  if (obj.value) return obj.value as string;
  // File: show first hash value (truncated)
  if (obj.type === "file" && obj.hashes && typeof obj.hashes === "object") {
    const h = obj.hashes as Record<string, string>;
    const entries = Object.entries(h);
    if (entries.length > 0) {
      const [algo, val] = entries[0];
      return `${algo}:${val.substring(0, 12)}...`;
    }
  }
  if (obj.relationship_type) return obj.relationship_type as string;
  return obj.type;
}

// ── Reducer ─────────────────────────────────────────────────────────

const STORAGE_KEY = "stix-trainer-v2";
const DEFAULT_CASE_ID = "default";

function createDefaultCase(): Case {
  return { id: DEFAULT_CASE_ID, name: "Default Case", description: "", created: new Date().toISOString() };
}

function reducer(state: StixState, action: StixAction): StixState {
  switch (action.type) {
    case "ADD_OBJECT":
      return { ...state, objects: [...state.objects, action.payload] };
    case "UPDATE_OBJECT":
      return { ...state, objects: state.objects.map(o => o.id === action.payload.id ? action.payload : o) };
    case "DELETE_OBJECT":
      return {
        ...state,
        objects: state.objects.filter(o => o.id !== action.payload),
        editingId: state.editingId === action.payload ? null : state.editingId,
        linkingSourceId: state.linkingSourceId === action.payload ? null : state.linkingSourceId,
      };
    case "SET_VIEW":
      return { ...state, view: action.payload };
    case "SET_EDITING":
      return { ...state, editingId: action.payload };
    case "SET_LINKING_SOURCE":
      return { ...state, linkingSourceId: action.payload, view: "relationships" };
    case "CLEAR_CASE":
      return { ...state, objects: state.objects.filter(o => o._caseId !== state.activeCaseId), editingId: null, linkingSourceId: null };
    case "IMPORT_BUNDLE":
      return { ...state, objects: [...state.objects, ...action.payload] };
    case "ADD_CASE":
      return { ...state, cases: [...state.cases, action.payload], activeCaseId: action.payload.id };
    case "UPDATE_CASE":
      return { ...state, cases: state.cases.map(c => c.id === action.payload.id ? action.payload : c) };
    case "DELETE_CASE": {
      const remaining = state.cases.filter(c => c.id !== action.payload);
      const nextActive = remaining.length > 0 ? remaining[0].id : DEFAULT_CASE_ID;
      return {
        ...state,
        cases: remaining.length === 0 ? [createDefaultCase()] : remaining,
        activeCaseId: state.activeCaseId === action.payload ? nextActive : state.activeCaseId,
        objects: state.objects.filter(o => o._caseId !== action.payload),
        editingId: null, linkingSourceId: null,
      };
    }
    case "SET_ACTIVE_CASE":
      return { ...state, activeCaseId: action.payload, editingId: null, linkingSourceId: null };
    case "HYDRATE":
      return { ...state, cases: action.payload.cases, objects: action.payload.objects, activeCaseId: action.payload.activeCaseId };
    default:
      return state;
  }
}

const initialState: StixState = {
  cases: [createDefaultCase()],
  activeCaseId: DEFAULT_CASE_ID,
  objects: [],
  view: "create",
  editingId: null,
  linkingSourceId: null,
};

// ── Context ─────────────────────────────────────────────────────────

const StixContext = createContext<StixContextValue | null>(null);

export function StixProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.cases && parsed.objects) {
          dispatch({ type: "HYDRATE", payload: parsed });
          return;
        }
      }
      // Migrate from v1 format
      const v1 = localStorage.getItem("stix-trainer-objects");
      if (v1) {
        const objects = JSON.parse(v1);
        if (Array.isArray(objects) && objects.length > 0) {
          const migrated = objects.map((o: StixObject) => ({ ...o, _caseId: DEFAULT_CASE_ID }));
          dispatch({ type: "HYDRATE", payload: { cases: [createDefaultCase()], objects: migrated, activeCaseId: DEFAULT_CASE_ID } });
          localStorage.removeItem("stix-trainer-objects");
        }
      }
    } catch { /* ignore */ }
  }, []);

  // Persist
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        cases: state.cases,
        objects: state.objects,
        activeCaseId: state.activeCaseId,
      }));
    } catch { /* ignore */ }
  }, [state.cases, state.objects, state.activeCaseId]);

  // Case-scoped data
  const activeCase = state.cases.find(c => c.id === state.activeCaseId);
  const caseObjects = state.objects.filter(o => o._caseId === state.activeCaseId);

  const addObject = useCallback((obj: Omit<StixObject, "_caseId">) => {
    dispatch({ type: "ADD_OBJECT", payload: { ...obj, _caseId: state.activeCaseId } as StixObject });
  }, [state.activeCaseId]);

  const updateObject = useCallback((obj: StixObject) => dispatch({ type: "UPDATE_OBJECT", payload: obj }), []);
  const deleteObject = useCallback((id: string) => dispatch({ type: "DELETE_OBJECT", payload: id }), []);
  const setView = useCallback((view: ViewId) => dispatch({ type: "SET_VIEW", payload: view }), []);
  const setEditing = useCallback((id: string | null) => dispatch({ type: "SET_EDITING", payload: id }), []);
  const setLinkingSource = useCallback((id: string | null) => dispatch({ type: "SET_LINKING_SOURCE", payload: id }), []);
  const clearCase = useCallback(() => dispatch({ type: "CLEAR_CASE" }), []);
  const importBundle = useCallback((objects: StixObject[]) => {
    const tagged = objects.map(o => ({ ...o, _caseId: state.activeCaseId }));
    dispatch({ type: "IMPORT_BUNDLE", payload: tagged });
  }, [state.activeCaseId]);

  const addCase = useCallback((name: string, description = "") => {
    const id = uuidv4();
    dispatch({ type: "ADD_CASE", payload: { id, name, description, created: new Date().toISOString() } });
    return id;
  }, []);
  const updateCase = useCallback((c: Case) => dispatch({ type: "UPDATE_CASE", payload: c }), []);
  const deleteCase = useCallback((id: string) => dispatch({ type: "DELETE_CASE", payload: id }), []);
  const setActiveCase = useCallback((id: string) => dispatch({ type: "SET_ACTIVE_CASE", payload: id }), []);

  const getObjectById = useCallback((id: string) => caseObjects.find(o => o.id === id), [caseObjects]);
  const getObjectsByType = useCallback((type: string) => caseObjects.filter(o => o.type === type), [caseObjects]);
  const getObjectLabel = useCallback((id: string) => {
    const obj = caseObjects.find(o => o.id === id);
    if (!obj) return id.substring(0, 20) + "...";
    return `${getDisplayName(obj)} (${obj.type})`;
  }, [caseObjects]);

  const value: StixContextValue = {
    state, activeCase, caseObjects,
    addObject, updateObject, deleteObject,
    addCase, updateCase, deleteCase, setActiveCase,
    setView, setEditing, setLinkingSource, clearCase, importBundle,
    getObjectById, getObjectsByType, getObjectLabel,
  };

  return React.createElement(StixContext.Provider, { value }, children);
}

export function useStixStore(): StixContextValue {
  const ctx = useContext(StixContext);
  if (!ctx) throw new Error("useStixStore must be used within StixProvider");
  return ctx;
}
