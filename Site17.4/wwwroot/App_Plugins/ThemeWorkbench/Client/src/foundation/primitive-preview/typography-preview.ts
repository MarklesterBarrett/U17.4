import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { TypographyValueModel } from "../../shared/token-types";
import { buildTypographyPreviewStyle } from "../primitive-types/typography-primitive-editor";
import { renderPrimitivePreview } from "./primitive-preview.shared";

interface RenderTypographyPreviewOptions {
  sampleText?: string;
  size?: "default" | "large" | "compact";
}

export function renderTypographyPreview(
  value?: TypographyValueModel,
  resolvedShorthand?: string,
  options: RenderTypographyPreviewOptions = {},
): TemplateResult {
  return renderPrimitivePreview(
    html`<span class="primitive-preview__typography-sample" style=${buildTypographyPreviewStyle(value, resolvedShorthand)}>${options.sampleText ?? "Ty"}</span>`,
    {
      className: "primitive-preview--typography",
      size: options.size
    }
  );
}
