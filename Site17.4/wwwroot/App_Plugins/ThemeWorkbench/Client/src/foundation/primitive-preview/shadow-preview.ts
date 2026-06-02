import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { ShadowValueModel } from "../../shared/token-types";
import { formatShadowDisplayValue } from "../primitive-types/shadow-primitive-editor";
import { renderPrimitivePreview } from "./primitive-preview.shared";

interface RenderShadowPreviewOptions {
  size?: "default" | "large";
}

export function renderShadowPreview(value?: ShadowValueModel, options: RenderShadowPreviewOptions = {}): TemplateResult {
  const shadowValue = formatShadowDisplayValue(value);
  return renderPrimitivePreview(
    html`
      <span class="primitive-preview__tile primitive-preview__shadow-tile" style=${shadowValue ? `box-shadow:${shadowValue};` : ""}></span>
    `,
    { size: options.size },
  );
}
