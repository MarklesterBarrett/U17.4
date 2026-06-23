import { nothing, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UnifiedTokenListItem } from "./token-types";
import { renderBorderPreview } from "../foundation/primitive-preview/border-preview";
import { renderColorPreview } from "../foundation/primitive-preview/color-preview";
import { renderDimensionPreview } from "../foundation/primitive-preview/dimension-preview";
import { renderDurationPreview } from "../foundation/primitive-preview/duration-preview";
import { renderFontFamilyPreview } from "../foundation/primitive-preview/font-family-preview";
import { renderFontWeightPreview } from "../foundation/primitive-preview/font-weight-preview";
import { renderNumberPreview } from "../foundation/primitive-preview/number-preview";
import { renderShadowPreview } from "../foundation/primitive-preview/shadow-preview";
import { renderTypographyPreview } from "../foundation/primitive-preview/typography-preview";

export function renderTokenPreview(item: UnifiedTokenListItem): TemplateResult | typeof nothing {
  if (item.kind === "semantic") {
    return renderSemanticTokenPreview(item);
  }

  const primitive = item.primitive;
  if (!primitive) {
    return nothing;
  }

  const previewValue = isTokenReference(primitive.value) && primitive.resolvedValue
    ? primitive.resolvedValue
    : primitive.value;

  if (primitive.type === "fontWeight") {
    return renderFontWeightPreview(previewValue);
  }

  if (primitive.type === "fontFamily") {
    return renderFontFamilyPreview(previewValue);
  }

  if (primitive.type === "number") {
    return renderNumberPreview(previewValue);
  }

  if (primitive.type === "duration") {
    if (isTokenReference(primitive.value)) {
      const { value, unit } = splitMeasuredValue(primitive.resolvedValue, primitive.unit || "ms");
      return renderDurationPreview(value, unit);
    }

    return renderDurationPreview(primitive.value, primitive.unit);
  }

  if (primitive.type === "dimension") {
    return renderDimensionPreview();
  }

  if (primitive.type === "shadow") {
    return renderShadowPreview(primitive.shadow);
  }

  if (primitive.type === "border") {
    return renderBorderPreview(primitive.border, primitive.resolvedValue);
  }

  if (primitive.type === "typography") {
    return renderTypographyPreview(primitive.typography, primitive.resolvedValue);
  }

  return renderColorPreview(previewValue);
}

export function getTokenValueSummary(item: UnifiedTokenListItem): string {
  if (item.kind === "semantic") {
    return formatTokenReference(item.value);
  }

  const primitive = item.primitive;
  if (!primitive) {
    return item.value;
  }

  if (primitive.type === "shadow") {
    return primitive.value;
  }

  if (primitive.type === "border") {
    return primitive.resolvedValue || primitive.value;
  }

  if (primitive.type === "typography") {
    return primitive.value;
  }

  return (primitive.type === "duration" || primitive.type === "dimension") && primitive.unit
    ? `${primitive.value}${primitive.unit}`
    : primitive.value;
}

export function formatTokenReference(value: string): string {
  const match = value.match(/^\{([^}]+)\}$/);
  return match ? match[1] : value;
}

function renderSemanticTokenPreview(item: UnifiedTokenListItem): TemplateResult {
  switch (item.tokenType) {
    case "fontWeight":
      return renderFontWeightPreview(item.resolvedValue);
    case "fontFamily":
      return renderFontFamilyPreview(item.resolvedValue);
    case "number":
      return renderNumberPreview(item.resolvedValue);
    case "duration": {
      const { value, unit } = splitMeasuredValue(item.resolvedValue, "ms");
      return renderDurationPreview(value, unit);
    }
    case "dimension":
      return renderDimensionPreview();
    case "shadow":
      return renderShadowPreview();
    case "border":
      return renderBorderPreview(undefined, item.resolvedValue);
    case "typography":
      return renderTypographyPreview(undefined, item.resolvedValue);
    case "color":
    default:
      return renderColorPreview(item.resolvedValue || item.value);
  }
}

function splitMeasuredValue(rawValue: string, fallbackUnit: string): { value: string; unit: string } {
  const trimmedValue = rawValue.trim();
  const match = trimmedValue.match(/^(-?\d*\.?\d+)\s*([a-z%]+)$/i);

  if (!match) {
    return { value: trimmedValue || "0", unit: fallbackUnit };
  }

  return {
    value: match[1],
    unit: match[2]
  };
}

function isTokenReference(value: string): boolean {
  return /^\{[^}]+\}$/.test(value.trim());
}
