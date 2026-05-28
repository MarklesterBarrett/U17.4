import type { BorderValueModel, PrimitiveType, ShadowValueModel, TokenEditorModel, TypographyValueModel } from "./token-types";

export function createEmptyPrimitive(type: PrimitiveType = "color"): TokenEditorModel {
  return {
    type,
    label: "",
    path: "",
    originalPath: "",
    value: getDefaultPrimitiveValue(type),
    unit: getDefaultPrimitiveUnit(type),
    shadow: type === "shadow" ? createDefaultShadowValue() : undefined,
    border: type === "border" ? createDefaultBorderValue() : undefined,
    typography: type === "typography" ? createDefaultTypographyValue() : undefined,
    description: ""
  };
}

export function getDefaultPrimitiveValue(type: PrimitiveType): string {
  switch (type) {
    case "dimension":
    case "duration":
    case "number":
    case "fontFamily":
    case "shadow":
    case "border":
    case "typography":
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

export function createDefaultShadowValue(): ShadowValueModel {
  return {
    offsetX: { value: "0", unit: "px" },
    offsetY: { value: "4", unit: "px" },
    blur: { value: "12", unit: "px" },
    spread: { value: "0", unit: "px" },
    color: "#00000033"
  };
}

export function createDefaultBorderValue(): BorderValueModel {
  return {
    width: { value: "1", unit: "px" },
    style: "solid",
    color: "#d0d5dd"
  };
}

export function createDefaultTypographyValue(): TypographyValueModel {
  return {
    fontFamily: "Arial, sans-serif",
    fontSize: { value: "1", unit: "rem" },
    fontStyle: "normal",
    fontWeight: "400",
    letterSpacing: { value: "0", unit: "px" },
    lineHeight: "1.5",
    textTransform: "none"
  };
}
