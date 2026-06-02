import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderPrimitivePreview } from "./primitive-preview.shared";

interface RenderDimensionPreviewOptions {
  layout?: "shared" | "full";
  size?: "default" | "large";
  value?: string;
  unit?: string;
}

export function renderDimensionPreview(options: RenderDimensionPreviewOptions = {}): TemplateResult {
  const previewWidth = getDimensionPreviewWidth(options.value, options.unit);
  const hasValue = previewWidth > 0;
  const isSmall = hasValue && previewWidth < 10;

  if (options.layout === "full") {
    return renderPrimitivePreview(
      html`<span class="dimension-preview__line"></span>`,
      {
        tagName: "div",
        className: [
          "primitive-preview--dimension",
          "primitive-preview--dimension-full",
          isSmall ? "primitive-preview--dimension-small" : "",
          !hasValue ? "primitive-preview--dimension-hidden" : ""
        ].filter(Boolean).join(" "),
        style: `--dimension-preview-width:${previewWidth}px;`
      },
    );
  }

  return renderPrimitivePreview(
    html`<span class="primitive-preview__sample" style="--theme-workbench-preview-sample-size:1.1rem">↔</span>`,
    {
      size: options.size,
      className: "",
      style: undefined
    },
  );
}

function getDimensionPreviewWidth(value?: string, unit?: string): number {
  const trimmedValue = value?.trim() ?? "";
  if (!trimmedValue) {
    return 0;
  }

  const parsed = Number(trimmedValue);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }

  const factor = unit === "rem" ? 16 : 1;
  return Math.min(180, parsed * factor);
}
