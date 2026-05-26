import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderField } from "../primitive-field";

export const colorPrimitiveEditorStyles = css`
  .value-inputs {
    display: flex;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .picker {
    width: 3rem;
    height: 3rem;
    padding: 0;
    border: 1px solid #d8dbe1;
    border-radius: 0.5rem;
    background: none;
    cursor: pointer;
  }

  .picker::-webkit-color-swatch-wrapper {
    padding: 0;
  }

  .picker::-webkit-color-swatch {
    border: 0;
    border-radius: 0.4rem;
  }

  .picker--empty {
    background-image:
      linear-gradient(45deg, #e3e7ec 25%, transparent 25%),
      linear-gradient(-45deg, #e3e7ec 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #e3e7ec 75%),
      linear-gradient(-45deg, transparent 75%, #e3e7ec 75%);
    background-size: 0.75rem 0.75rem;
    background-position: 0 0, 0 0.375rem, 0.375rem -0.375rem, -0.375rem 0;
    background-color: #fff;
  }

  .picker--empty::-webkit-color-swatch {
    opacity: 0;
  }

  .value-text {
    flex: 1;
    min-width: 0;
  }
`;

interface RenderColorPrimitiveValueFieldOptions {
  value: string;
  error: string;
  onInput: (event: Event) => void;
  onPickerInput: (event: Event) => void;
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
          class=${options.value.trim() && isHexColour(options.value) ? "picker" : "picker picker--empty"}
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
          @input=${options.onInput}
          @focusout=${options.onBlur}></uui-input>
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
