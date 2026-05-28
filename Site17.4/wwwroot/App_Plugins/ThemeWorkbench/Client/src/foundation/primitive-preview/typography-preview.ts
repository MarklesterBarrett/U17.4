import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { TypographyValueModel } from "../../shared/token-types";
import { buildTypographyPreviewStyle } from "../primitive-types/typography-primitive-editor";
import { renderPrimitivePreview } from "./primitive-preview.shared";

export function renderTypographyPreview(value?: TypographyValueModel, resolvedShorthand?: string): TemplateResult {
  return renderPrimitivePreview(
    html`<span class="primitive-preview__typography-sample" style=${buildTypographyPreviewStyle(value, resolvedShorthand)}>Ag</span>`,
    "primitive-preview__inner primitive-preview__inner--expanded",
  );
}
