import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderField } from "../primitive-field";

export const colorPrimitiveEditorStyles = css`
  .value-inputs {
    position: relative;
  }

  .picker {
    position: absolute;
    bottom: 0;
    left: 1px;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    clip-path: inset(100%);
    white-space: nowrap;
  }

  .value-text {
    flex: 1;
    min-width: 0;
  }

  .value-icon {
    color: #5f6876;
    margin-left: 9px;
  }
`;

interface RenderColorPrimitiveValueFieldOptions {
  value: string;
  error: string;
  onInput: (event: Event) => void;
  onPickerInput: (event: Event) => void;
  onValueClick: () => void;
  onBlur: () => void;
}

export function renderColorPrimitiveValueField(options: RenderColorPrimitiveValueFieldOptions): TemplateResult {
  return renderField({
    label: "Value",
    forId: "primitive-value",
    required: true,
    error: options.error,
    content: html`
      <div class="value-inputs">
        <input
          id="primitive-picker"
          class="picker"
          type="color"
          .value=${getPickerValue(options.value)}
          aria-label="Color"
          @input=${options.onPickerInput} />
        <uui-input
          id="primitive-value"
          class="value-text"
          .value=${options.value}
          aria-required="true"
          aria-invalid=${options.error ? "true" : "false"}
          aria-describedby="primitive-value-error"
          @click=${options.onValueClick}
          @input=${options.onInput}
          @focusout=${options.onBlur}>
          <uui-icon slot="prepend" class="value-icon" name="icon-palette" aria-hidden="true"></uui-icon>
        </uui-input>
      </div>
    `
  });
}

export function getColorValueError(value: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return "Value cannot be empty.";
  }

  return isHexColour(trimmedValue)
    ? ""
    : "Enter a valid hex colour, for example #0055ff.";
}

export function isHexColour(value: string): boolean {
  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value.trim());
}

function getPickerValue(value: string): string {
  return isHexColour(value) ? normalisePickerHex(value.trim()) : "#000000";
}

function normalisePickerHex(value: string): string {
  if (value.length === 4) {
    const [, r, g, b] = value;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }

  return value.slice(0, 7).toLowerCase();
}
