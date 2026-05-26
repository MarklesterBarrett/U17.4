import type { DeleteCheck } from "./token-types";

export function buildDeleteMessage(result: DeleteCheck): string {
  if (!result.message) {
    return "";
  }

  if (result.dependents.length === 0) {
    return result.message;
  }

  return `${result.message}\n\nThis primitive is used by:\n- ${result.dependents.join("\n- ")}\n\nReassign these tokens before deleting.`;
}
