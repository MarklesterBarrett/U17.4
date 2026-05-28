import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";

export function renderDimensionPreview(): TemplateResult {
  return html`
    <span class="primitive-preview primitive-preview--stack" style="font-size:24px" aria-hidden="true">
    ↔
    </span>
  `;
}


