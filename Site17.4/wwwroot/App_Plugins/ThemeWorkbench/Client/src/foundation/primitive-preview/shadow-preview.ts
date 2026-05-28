import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { ShadowValueModel } from "../../shared/token-types";
import { formatShadowDisplayValue } from "../primitive-types/shadow-primitive-editor";

export function renderShadowPreview(value?: ShadowValueModel): TemplateResult {
  const shadowValue = formatShadowDisplayValue(value);

  return html`
    <span class="primitive-preview primitive-preview--shadow" aria-hidden="true">
      <span class="primitive-preview__shadow-tile" style=${shadowValue ? `box-shadow:${shadowValue};` : ""}></span>
    </span>
  `;
}
