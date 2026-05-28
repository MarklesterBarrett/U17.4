export interface SemanticAliasValidationResult {
  alias: string;
  path: string;
  errorMessage: string;
}

export function buildSemanticAlias(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .split(".")
    .map((segment) =>
      segment
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, ""))
    .filter((segment) => !!segment)
    .join(".");
}

export function buildSemanticPath(label: string): string {
  const alias = buildSemanticAlias(label);
  return alias ? `semantic.${alias}` : "";
}

export function getSemanticAliasPreview(path: string): string {
  return path.startsWith("semantic.") ? path.slice("semantic.".length) : path;
}

export function validateSemanticAlias(alias: string): string {
  if (alias.length < 2) {
    return "Semantic alias must be at least 2 characters.";
  }

  const segments = alias.split(".");
  if (segments.length === 0) {
    return "Semantic alias is invalid.";
  }

  for (const segment of segments) {
    if (segment.length < 2) {
      return "Each semantic segment must be at least 2 characters.";
    }

    if (!/^[a-z]/.test(segment)) {
      return "Each semantic segment must start with a letter.";
    }

    if (!/^[a-z0-9-]+$/.test(segment)) {
      return "Semantic aliases can only use lowercase letters, numbers, hyphens and dots.";
    }

    if (/--/.test(segment)) {
      return "Semantic aliases cannot contain repeated hyphens.";
    }

    if (!/[a-z0-9]$/.test(segment)) {
      return "Each semantic segment must end with a letter or number.";
    }
  }

  return "";
}

export function validateSemanticLabel(label: string): SemanticAliasValidationResult {
  const alias = buildSemanticAlias(label);
  const path = alias ? `semantic.${alias}` : "";

  if (!label.trim()) {
    return { alias, path, errorMessage: "Semantic name is required." };
  }

  return {
    alias,
    path,
    errorMessage: validateSemanticAlias(alias)
  };
}
