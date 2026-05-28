import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { buildFontFamilyPreviewStyle } from "../primitive-types/font-family-primitive-editor";
import { renderPrimitivePreview } from "./primitive-preview.shared";

export function renderFontFamilyPreview(value: string): TemplateResult {
  return renderPrimitivePreview(
    html`<span class="primitive-preview__sample" style=${buildFontFamilyPreviewStyle(value)}>Ag</span>`,
  );
}
