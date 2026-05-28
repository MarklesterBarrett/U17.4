import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { TypographyValueModel } from "../../shared/token-types";
import { buildTypographyPreviewStyle } from "../primitive-types/typography-primitive-editor";

export function renderTypographyPreview(value?: TypographyValueModel, resolvedShorthand?: string): TemplateResult {
  return html`
    <span class="primitive-preview primitive-preview--typography" aria-hidden="true">
      <span class="primitive-preview__typography-sample" style=${buildTypographyPreviewStyle(value, resolvedShorthand)}>Ag</span>
    </span>
  `;
}
