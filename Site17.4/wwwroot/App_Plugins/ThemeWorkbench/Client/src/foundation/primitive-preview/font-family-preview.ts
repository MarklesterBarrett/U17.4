import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { buildFontFamilyPreviewStyle } from "../primitive-types/font-family-primitive-editor";

export function renderFontFamilyPreview(value: string): TemplateResult {
  return html`
    <span class="primitive-preview primitive-preview--stack" aria-hidden="true">
      <span class="primitive-preview__sample primitive-preview__sample--family" style=${buildFontFamilyPreviewStyle(value)}>Ag</span>
    </span>
  `;
}

function getFontFamilyLabel(value: string): string {
  const firstSegment = value
    .split(",")[0]
    ?.trim()
    .replace(/^['"]+|['"]+$/g, "");

  return firstSegment || "Font";
}
