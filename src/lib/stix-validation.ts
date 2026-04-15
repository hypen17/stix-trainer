import type { StixObject } from "@/hooks/use-stix-store";
import { SCHEMA_MAP } from "./stix-schemas";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateBundle(objects: StixObject[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const idSet = new Set(objects.map(o => o.id));

  for (const obj of objects) {
    // ID format check
    if (!obj.id.match(/^[a-z0-9-]+--[0-9a-f-]{36}$/)) {
      errors.push(`${obj.id}: Invalid STIX ID format`);
    }

    // spec_version
    if (obj.spec_version !== "2.1") {
      errors.push(`${obj.id}: spec_version must be "2.1"`);
    }

    // Required fields check
    const schema = SCHEMA_MAP.get(obj.type);
    if (schema) {
      for (const field of schema.fields) {
        if (!field.required) continue;
        const val = obj[field.key];
        if (val === undefined || val === null || val === "") {
          errors.push(`${obj.id}: Missing required field "${field.key}"`);
        }
      }
    } else {
      warnings.push(`${obj.id}: Unknown STIX type "${obj.type}"`);
    }

    // Reference validation
    for (const [key, val] of Object.entries(obj)) {
      if (key.endsWith("_ref") && typeof val === "string" && val) {
        if (!idSet.has(val)) {
          warnings.push(`${obj.id}: Reference "${key}" points to ${val} which is not in the bundle`);
        }
      }
      if (key.endsWith("_refs") && Array.isArray(val)) {
        for (const ref of val) {
          if (typeof ref === "string" && !idSet.has(ref)) {
            warnings.push(`${obj.id}: Reference in "${key}" points to ${ref} which is not in the bundle`);
          }
        }
      }
    }

    // Timestamp validation
    if (obj.created && isNaN(Date.parse(obj.created))) {
      errors.push(`${obj.id}: Invalid "created" timestamp`);
    }
    if (obj.modified && isNaN(Date.parse(obj.modified))) {
      errors.push(`${obj.id}: Invalid "modified" timestamp`);
    }
  }

  if (objects.length === 0) {
    warnings.push("Bundle contains no objects");
  }

  return { valid: errors.length === 0, errors, warnings };
}
