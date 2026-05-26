import type { PrimitiveType, TokenEditorModel } from "./token-types";

export function createEmptyPrimitive(type: PrimitiveType = "color"): TokenEditorModel {
  return {
    type,
    label: "",
    path: "",
    originalPath: "",
    value: getDefaultPrimitiveValue(type),
    unit: getDefaultPrimitiveUnit(type),
    description: ""
  };
}

export function getDefaultPrimitiveValue(type: PrimitiveType): string {
  switch (type) {
    case "dimension":
    case "duration":
    case "number":
    case "fontFamily":
      return "";
    case "fontWeight":
      return "400";
    case "color":
    default:
      return "";
  }
}

export function getDefaultPrimitiveUnit(type: PrimitiveType): string {
  if (type === "duration") {
    return "ms";
  }

  if (type === "dimension") {
    return "px";
  }

  return "";
}
