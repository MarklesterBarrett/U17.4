import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { BorderValueModel } from "../../shared/token-types";
import { formatBorderDisplayValue } from "../primitive-types/border-primitive-editor";
import { renderPrimitivePreview } from "./primitive-preview.shared";

export function renderBorderPreview(value?: BorderValueModel, resolvedValue?: string): TemplateResult {
  const borderValue = resolvedValue?.trim() || buildBorderPreviewValue(value);

  return renderPrimitivePreview(
    html`<span class="primitive-preview__border-tile" style=${borderValue ? `border:${borderValue};` : ""}></span>`,
    "primitive-preview__inner primitive-preview__inner--expanded primitive-preview__inner--surface",
  );
}

function buildBorderPreviewValue(value?: BorderValueModel): string {
  if (!value) {
    return "";
  }

  return `${Number(value.width.value.trim())}${value.width.unit} ${value.style} ${toPreviewColor(value.color)}`.trim();
}

function toPreviewColor(color: string): string {
  const trimmedColor = color.trim();
  const referenceMatch = trimmedColor.match(/^\{([^}]+)\}$/);
  return referenceMatch
    ? `var(--${referenceMatch[1].replaceAll(".", "-")})`
    : trimmedColor;
}
