import { css, html, nothing, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";

export const primitivePreviewStyles = css`
  :host {
    --theme-workbench-preview-size: 42px;
    --theme-workbench-preview-inner-size: 26px;
    --theme-workbench-preview-expanded-size: 26px;
    --theme-workbench-preview-sample-size: 2rem;
    --theme-workbench-preview-radius: 5px;
    --theme-workbench-preview-border-color: #d8d7d9;
    --theme-workbench-preview-surface-border-color: #d8dbe1;
    --theme-workbench-preview-foreground: #172033;
    --theme-workbench-preview-muted: #5f6876;
  }

  .primitive-preview {
    width: var(--theme-workbench-preview-size);
    height: var(--theme-workbench-preview-size);
    display: inline-flex;
    flex: 0 0 var(--theme-workbench-preview-size);
    align-items: center;
    justify-content: center;
    overflow: visible;
  }

  .primitive-preview--large {
    --theme-workbench-preview-size: 72px;
    --theme-workbench-preview-inner-size: 56px;
    --theme-workbench-preview-expanded-size: 56px;
  }

  .primitive-preview--compact {
    --theme-workbench-preview-size: 36px;
    --theme-workbench-preview-inner-size: 22px;
    --theme-workbench-preview-expanded-size: 22px;
    --theme-workbench-preview-sample-size: 1.5rem;
  }

  .primitive-preview__swatch,
  .primitive-preview__tile {
    box-sizing: border-box;
    flex: 0 0 auto;
  }

  .primitive-preview__swatch {
    width: var(--theme-workbench-preview-inner-size);
    height: var(--theme-workbench-preview-inner-size);
    border-radius: var(--theme-workbench-preview-radius);
    border: 1px solid var(--swatch, var(--theme-workbench-preview-border-color));
    background: var(--swatch, transparent);
  }

  .primitive-preview__sample {
    display: inline-block;
    color: var(--theme-workbench-preview-foreground);
    font-size: var(--theme-workbench-preview-sample-size);
    line-height: 1;
    text-align: center;
  }

  .primitive-preview__number {
    display: inline-block;
    color: var(--theme-workbench-preview-foreground);
    font-size: 1.5rem;
    line-height: 1;
    text-align: center;
    font-weight: 400;
  }

  .primitive-preview--large .primitive-preview__number {
    font-size: 1.75rem;
  }

  .primitive-preview__tile {
    width: var(--theme-workbench-preview-tile-size, var(--theme-workbench-preview-expanded-size));
    height: var(--theme-workbench-preview-tile-size, var(--theme-workbench-preview-expanded-size));
    border-radius: var(--theme-workbench-preview-radius);
    background: #ffffff;
  }

  .primitive-preview__tile--fill {
    width: 100%;
    height: 100%;
  }

  .primitive-preview__shadow-tile {
    border: 1px solid var(--theme-workbench-preview-surface-border-color);
  }

  .primitive-preview__typography-sample {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--theme-workbench-preview-inner-size);
    height: var(--theme-workbench-preview-inner-size);
    color: var(--theme-workbench-preview-foreground);
    font-size: 0.8rem;
    line-height: 1;
    overflow: hidden;
    text-align: center;
  }

  .primitive-preview--typography {
    --theme-workbench-preview-inner-size: 20px;
  }

  .primitive-preview--large.primitive-preview--typography {
    --theme-workbench-preview-inner-size: 56px;
  }

  .primitive-preview--large .primitive-preview__typography-sample {
    font-size: 1.4rem;
  }

  .primitive-preview--dimension {
    --dimension-preview-width: var(--theme-workbench-preview-expanded-size);
    color: var(--theme-workbench-preview-foreground);
  }

  .primitive-preview--dimension-full {
    width: 100%;
    flex: 1 1 auto;
    justify-content: flex-start;
  }

  .primitive-preview--dimension-hidden .dimension-preview__line {
    visibility: hidden;
  }

  .primitive-preview--dimension-small .dimension-preview__line::before,
  .primitive-preview--dimension-small .dimension-preview__line::after {
    display: none;
  }

  .dimension-preview__line {
    position: relative;
    display: block;
    width: min(var(--dimension-preview-width), 100%);
    max-width: 100%;
    height: 2px;
    flex: 0 0 auto;
    background: currentColor;
  }

  .dimension-preview__line::before,
  .dimension-preview__line::after {
    content: "";
    position: absolute;
    top: 50%;
    width: 8px;
    height: 8px;
    box-sizing: border-box;
    border-top: 2px solid currentColor;
    border-left: 2px solid currentColor;
  }

  .dimension-preview__line::before {
    left: 0;
    transform: translateY(-50%) rotate(-45deg);
  }

  .dimension-preview__line::after {
    right: 0;
    transform: translateY(-50%) rotate(135deg);
  }
`;

interface RenderPrimitivePreviewOptions {
  className?: string;
  size?: "default" | "large" | "compact";
  style?: string;
  tagName?: "div" | "span";
}

export function renderPrimitivePreview(content: TemplateResult, options: RenderPrimitivePreviewOptions = {}): TemplateResult {
  const className = buildPreviewClassName(options);
  const style = options.style ?? nothing;

  if (options.tagName === "div") {
    return html`
      <div class=${className} style=${style} aria-hidden="true">
        ${content}
      </div>
    `;
  }

  return html`
    <span class=${className} style=${style} aria-hidden="true">
      ${content}
    </span>
  `;
}

function buildPreviewClassName(options: RenderPrimitivePreviewOptions): string {
  const classes = ["primitive-preview"];

  if (options.size === "large") {
    classes.push("primitive-preview--large");
  }

  if (options.size === "compact") {
    classes.push("primitive-preview--compact");
  }

  if (options.className) {
    classes.push(options.className);
  }

  return classes.join(" ");
}
