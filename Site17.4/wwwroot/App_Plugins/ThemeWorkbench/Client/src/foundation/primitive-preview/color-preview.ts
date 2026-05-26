import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";

export function renderColorPreview(value: string): TemplateResult {
  return html`<span class="primitive-preview primitive-preview--color" aria-hidden="true" style=${`--swatch:${value}`}></span>`;
}
