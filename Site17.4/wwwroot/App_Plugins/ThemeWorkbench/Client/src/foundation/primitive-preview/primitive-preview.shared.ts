import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";

export const primitivePreviewStyles = css`
  :host {
    --theme-workbench-preview-size: 42px;
    --theme-workbench-preview-inner-size: 26px;
    --theme-workbench-preview-expanded-size: 26px;
    --theme-workbench-preview-radius: 5px;
    --theme-workbench-preview-border-color: #c9ced8;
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

  .primitive-preview__inner {
    width: var(--theme-workbench-preview-inner-size);
    height: var(--theme-workbench-preview-inner-size);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    box-sizing: border-box;
  }

  .primitive-preview__inner--expanded {
    width: var(--theme-workbench-preview-expanded-size);
    height: var(--theme-workbench-preview-expanded-size);
  }

  .primitive-preview__inner--surface {
    border-radius: var(--theme-workbench-preview-radius);
    background: #ffffff;
  }

  .primitive-preview__swatch,
  .primitive-preview__shadow-tile,
  .primitive-preview__border-tile,
  .primitive-preview__dimension-tile {
    width: 100%;
    height: 100%;
    border-radius: var(--theme-workbench-preview-radius);
    box-sizing: border-box;
  }

  .primitive-preview__swatch {
    border: 1px solid var(--theme-workbench-preview-border-color);
    background: var(--swatch, transparent);
  }

  .primitive-preview__sample {
    color: var(--theme-workbench-preview-foreground);
    font-size: 1rem;
    line-height: 1;
    text-align: center;
  }

  .primitive-preview__shadow-tile {
    background: #ffffff;
    border: 1px solid var(--theme-workbench-preview-surface-border-color);
  }

  .primitive-preview__border-tile {
    background: #ffffff;
  }

  .primitive-preview__typography-sample {
    color: var(--theme-workbench-preview-foreground);
    font-size: 0.95rem;
    line-height: 1;
  }
`;

export function renderPrimitivePreview(
  inner: TemplateResult,
  innerClass = "primitive-preview__inner",
): TemplateResult {
  return html`
    <span class="primitive-preview" aria-hidden="true">
      <span class=${innerClass}>${inner}</span>
    </span>
  `;
}
