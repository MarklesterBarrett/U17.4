import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderField } from "./primitive-field";

export const primitiveNameFieldStyles = css`
  .label-input {
    width: 100%;
  }
`;

interface PrimitiveNameFieldOptions {
  label: string;
  value: string;
  alias: string;
  error?: string;
  onInput: (event: Event) => void;
  onBlur: () => void;
}

export function renderPrimitiveNameField(options: PrimitiveNameFieldOptions): TemplateResult {
  return renderField({
    label: "Name",
    forId: "primitive-label",
    required: true,
    error: options.error,
    content: html`
      <uui-input
        class="label-input"
        id="primitive-label"
        .value=${options.value}
        aria-required="true"
        aria-invalid=${options.error ? "true" : "false"}
        aria-describedby="primitive-label-error"
        @input=${options.onInput}
        @focusout=${options.onBlur}>
        <uui-input-lock
          slot="append"
          name="alias"
          .label=${options.label}
          placeholder=${options.label}
          .value=${options.alias}
          auto-width
          locked
          readonly>
        </uui-input-lock>
      </uui-input>
    `
  });
}
