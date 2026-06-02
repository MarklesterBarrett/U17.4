import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderPrimitivePreview } from "./primitive-preview.shared";

export function renderDurationPreview(value: string, unit?: string): TemplateResult {
  return renderPrimitivePreview(
    html`<span class="primitive-preview__sample" style="--theme-workbench-preview-sample-size:1rem"><i>t</i></span>`,
  );
}
