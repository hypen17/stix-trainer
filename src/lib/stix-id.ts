import { v4 as uuidv4 } from "uuid";

export function generateStixId(type: string): string {
  return `${type}--${uuidv4()}`;
}

export function generateBundleId(): string {
  return `bundle--${uuidv4()}`;
}
