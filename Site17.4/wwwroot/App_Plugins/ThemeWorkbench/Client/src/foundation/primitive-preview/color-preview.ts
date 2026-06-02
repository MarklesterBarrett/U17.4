import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderPrimitivePreview } from "./primitive-preview.shared";

interface RenderColorPreviewOptions {
  size?: "default" | "large";
}

export function renderColorPreview(value: string, options: RenderColorPreviewOptions = {}): TemplateResult {
  return renderPrimitivePreview(
    html`<span class="primitive-preview__swatch" style=${`--swatch:${value}`}></span>`,
    { size: options.size },
  );
}
