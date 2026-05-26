import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";

export function renderDimensionPreview(): TemplateResult {
  return html`
    <span class="primitive-preview primitive-preview--dimension" aria-hidden="true">
      <span class="primitive-preview__glyph">↔</span>
    </span>
  `;
}
