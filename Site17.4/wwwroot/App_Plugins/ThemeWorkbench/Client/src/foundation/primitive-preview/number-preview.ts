import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";

export function renderNumberPreview(value: string): TemplateResult {
  return html`
    <span class="primitive-preview primitive-preview--stack" aria-hidden="true">
      <span class="primitive-preview__sample primitive-preview__sample--number">_</span>
    </span>
  `;
}


