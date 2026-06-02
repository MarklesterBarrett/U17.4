import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { getNumberPreviewValue } from "../primitive-types/number-primitive-editor";
import { renderPrimitivePreview } from "./primitive-preview.shared";

interface RenderNumberPreviewOptions {
  size?: "default" | "large";
}

export function renderNumberPreview(value: string, options: RenderNumberPreviewOptions = {}): TemplateResult {
  const outerClass = options.size === "large"
    ? "primitive-preview primitive-preview--large"
    : "primitive-preview";

  return renderPrimitivePreview(
    html`<span>𝑥</span>`,

  );
}
