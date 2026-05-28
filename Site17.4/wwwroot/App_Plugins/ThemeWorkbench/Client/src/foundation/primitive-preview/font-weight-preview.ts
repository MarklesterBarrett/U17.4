import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderPrimitivePreview } from "./primitive-preview.shared";

export function renderFontWeightPreview(value: string): TemplateResult {
  const normalisedValue = normaliseFontWeight(value);

  return renderPrimitivePreview(
    html`<span class="primitive-preview__sample" style=${`font-weight:${normalisedValue}`}>Aa</span>`,
  );
}

function normaliseFontWeight(value: string): string {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 1000 ? String(parsed) : "400";
}
