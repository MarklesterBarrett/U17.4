import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { ShadowValueModel } from "../../shared/token-types";
import { formatShadowDisplayValue } from "../primitive-types/shadow-primitive-editor";
import { renderPrimitivePreview } from "./primitive-preview.shared";

export function renderShadowPreview(value?: ShadowValueModel): TemplateResult {
  const shadowValue = formatShadowDisplayValue(value);

  return renderPrimitivePreview(
    html`<span class="primitive-preview__shadow-tile" style=${shadowValue ? `box-shadow:${shadowValue};` : ""}></span>`,
    "primitive-preview__inner primitive-preview__inner--expanded primitive-preview__inner--surface",
  );
}
