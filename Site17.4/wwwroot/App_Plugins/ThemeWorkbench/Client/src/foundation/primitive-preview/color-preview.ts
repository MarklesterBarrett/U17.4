import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderPrimitivePreview } from "./primitive-preview.shared";

export function renderColorPreview(value: string): TemplateResult {
  return renderPrimitivePreview(
    html`<span class="primitive-preview__swatch" style=${`--swatch:${value}`}></span>`,
  );
}
