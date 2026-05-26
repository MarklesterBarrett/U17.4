import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";

export function renderFontWeightPreview(value: string): TemplateResult {
  const normalisedValue = normaliseFontWeight(value);

  return html`
    <span class="primitive-preview primitive-preview--stack" aria-hidden="true">
      <span class="primitive-preview__sample primitive-preview__sample--weight" style=${`font-weight:${normalisedValue}`}>Aa</span>
    </span>
  `;
}

function normaliseFontWeight(value: string): string {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 1000 ? String(parsed) : "400";
}
