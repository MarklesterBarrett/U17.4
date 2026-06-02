import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { BorderValueModel } from "../../shared/token-types";
import { renderPrimitivePreview } from "./primitive-preview.shared";

interface RenderBorderPreviewOptions {
  fill?: boolean;
}

export function renderBorderPreview(
  value?: BorderValueModel,
  resolvedValue?: string,
  options: RenderBorderPreviewOptions = {},
): TemplateResult {
  const borderValue = resolvedValue?.trim() || buildBorderPreviewValue(value);

  return renderPrimitivePreview(
    html`
      <span
        class=${options.fill
          ? "primitive-preview__tile primitive-preview__tile--fill primitive-preview__border-tile"
          : "primitive-preview__tile primitive-preview__border-tile"}
        style=${borderValue ? `border:${borderValue};` : ""}></span>
    `,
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
