import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderPrimitivePreview } from "./primitive-preview.shared";

interface RenderFontWeightPreviewOptions {
  size?: "default" | "large";
  sampleText?: string;
}

export function renderFontWeightPreview(value: string, options: RenderFontWeightPreviewOptions = {}): TemplateResult {
  const normalisedValue = normaliseFontWeight(value);
  return renderPrimitivePreview(
    html`<span class="primitive-preview__sample" style=${`font-weight:${normalisedValue}`}>${options.sampleText ?? "Aa"}</span>`,
    { size: options.size, className: "primitive-preview--font-weight" },
  );
}

function normaliseFontWeight(value: string): string {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 1000 ? String(parsed) : "400";
}
