import { css, html, nothing, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";

export const primitiveFieldStyles = css`
  .field {
    display: grid;
    gap: 0.5rem;
  }

  .validation {
    color: #b42318;
    font-size: 0.85rem;
    margin: 0;
  }

  .hint {
    color: #5f6876;
    font-size: 0.85rem;
    margin: 0;
  }
`;

interface PrimitiveEditorFieldOptions {
  label: string;
  forId: string;
  required?: boolean;
  helpText?: string;
  error?: string;
  content: TemplateResult;
}

export function renderField(options: PrimitiveEditorFieldOptions) {
  return html`
    <uui-form-layout-item>
      <div class="field">
        <uui-label for=${options.forId}>${options.label}${options.required ? " *" : ""}</uui-label>
        ${options.content}
        ${options.error
          ? html`<p id=${`${options.forId}-error`} class="validation">${options.error}</p>`
          : nothing}
        ${options.helpText
          ? html`<p class="hint">${options.helpText}</p>`
          : nothing}
      </div>
    </uui-form-layout-item>
  `;
}
