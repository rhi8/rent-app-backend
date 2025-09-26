import { randomUUID } from "crypto";

export function generateAssignedRef(prefix?: string) {
  const id = randomUUID();
  return prefix ? `${prefix}-${id}` : id;
}
