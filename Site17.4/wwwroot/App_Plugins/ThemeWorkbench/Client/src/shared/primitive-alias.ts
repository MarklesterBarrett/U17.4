import type { PrimitiveType } from "./token-types";

export interface PrimitiveAliasValidationResult {
  alias: string;
  path: string;
  errorMessage: string;
}

const primitiveConfigs: Record<PrimitiveType, { label: string; pathPrefix: string }> = {
  color: {
    label: "Color",
    pathPrefix: "color"
  },
  fontWeight: {
    label: "Font Weight",
    pathPrefix: "font-weight"
  },
  fontFamily: {
    label: "Font Family",
    pathPrefix: "font-family"
  },
  number: {
    label: "Number",
    pathPrefix: "number"
  },
  duration: {
    label: "Duration",
    pathPrefix: "duration"
  },
  dimension: {
    label: "Dimension",
    pathPrefix: "dimension"
  },
  shadow: {
    label: "Shadow",
    pathPrefix: "shadow"
  },
  border: {
    label: "Border",
    pathPrefix: "border"
  },
  typography: {
    label: "Typography",
    pathPrefix: "typography"
  }
};

export function buildPrimitiveAlias(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function buildPrimitivePath(label: string, type: PrimitiveType = "color"): string {
  const alias = buildPrimitiveAlias(label);
  return alias ? `${getPrimitivePathPrefix(type)}.${alias}` : "";
}

export function getAliasPreview(path: string): string {
  const separatorIndex = path.indexOf(".");
  return separatorIndex >= 0 ? path.slice(separatorIndex + 1) : path;
}

export function getPrimitiveDisplayLabel(type: PrimitiveType): string {
  return primitiveConfigs[type].label;
}

export function getPrimitivePathPrefix(type: PrimitiveType): string {
  return primitiveConfigs[type].pathPrefix;
}

export function validatePrimitiveAlias(alias: string): string {
  if (alias.length < 2) {
    return "Alias must be at least 2 characters.";
  }

  if (!/^[a-z]/.test(alias)) {
    return "Alias must start with a letter.";
  }

  if (!/^[a-z0-9-]+$/.test(alias)) {
    return "Alias can only use lowercase letters, numbers and hyphens.";
  }

  if (/--/.test(alias)) {
    return "Alias cannot contain repeated hyphens.";
  }

  if (!/[a-z0-9]$/.test(alias)) {
    return "Alias must end with a letter or number.";
  }

  return "";
}

export function validatePrimitiveLabel(
  label: string,
  type: PrimitiveType = "color",
): PrimitiveAliasValidationResult {
  const alias = buildPrimitiveAlias(label);
  const path = alias ? `${getPrimitivePathPrefix(type)}.${alias}` : "";

  if (!label.trim()) {
    return { alias, path, errorMessage: "Name is required." };
  }

  return {
    alias,
    path,
    errorMessage: validatePrimitiveAlias(alias)
  };
}
