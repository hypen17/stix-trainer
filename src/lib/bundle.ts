import { generateBundleId } from "./stix-id";
import type { StixObject } from "@/hooks/use-stix-store";

export interface StixBundle {
  type: "bundle";
  id: string;
  spec_version: "2.1";
  objects: StixObject[];
}

export function buildBundle(objects: StixObject[]): StixBundle {
  return {
    type: "bundle",
    id: generateBundleId(),
    spec_version: "2.1",
    objects: objects.map(obj => {
      const clean = { ...obj };
      for (const key of Object.keys(clean)) {
        if (key.startsWith("_")) delete clean[key];
      }
      return clean;
    }),
  };
}

export function serializeBundle(bundle: StixBundle): string {
  return JSON.stringify(bundle, null, 2);
}

export function parseBundle(json: string): StixObject[] | null {
  try {
    const parsed = JSON.parse(json);
    if (parsed.type !== "bundle" || !Array.isArray(parsed.objects)) return null;
    return parsed.objects as StixObject[];
  } catch {
    return null;
  }
}
