import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderField } from "../primitive-field";

const numberUnitPattern = /(px|rem|em|%|vh|vw|ms|s)\s*$/i;
const numberValuePattern = /^-?(?:\d+\.?\d*|\.\d+)$/;

export const numberPrimitiveEditorStyles = css`
  .number-inputs {
    display: block;
  }

  .number-value {
    width: 100%;
  }
`;

interface RenderNumberPrimitiveValueFieldOptions {
  value: string;
  error: string;
  onInput: (event: Event) => void;
  onBlur: () => void;
  onBeforeInput: (event: InputEvent) => void;
  onPaste: (event: ClipboardEvent) => void;
}

export function renderNumberPrimitiveValueField(
  options: RenderNumberPrimitiveValueFieldOptions,
): TemplateResult {
  return renderField({
    label: "Value",
    forId: "primitive-value",
    required: true,
    error: options.error,
    content: html`
      <div class="number-inputs">
        <uui-input
          id="primitive-value"
          class="number-value"
          type="number"
          step="any"
          placeholder="Enter a number"
          .value=${options.value}
          aria-required="true"
          aria-invalid=${options.error ? "true" : "false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${options.onBeforeInput}
          @paste=${options.onPaste}
          @input=${options.onInput}
          @focusout=${options.onBlur}>
        </uui-input>
      </div>
    `
  });
}

export function getNumberValueError(value: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return "Please enter a number.";
  }

  if (containsCssUnit(trimmedValue)) {
    return "Number primitives cannot contain CSS units.";
  }

  return isValidNumber(trimmedValue)
    ? ""
    : "Value must be a valid number.";
}

export function isValidNumber(value: string): boolean {
  const trimmedValue = value.trim();
  if (!trimmedValue || containsCssUnit(trimmedValue) || !numberValuePattern.test(trimmedValue)) {
    return false;
  }

  const parsedValue = Number(trimmedValue);
  return Number.isFinite(parsedValue);
}

export function getNumberPreviewValue(value: string): string {
  return isValidNumber(value) ? value.trim() : "0";
}

export function shouldAllowNumberPaste(value: string): boolean {
  const trimmedValue = value.trim();
  return !trimmedValue || (!containsCssUnit(trimmedValue) && /^-?(?:\d*\.?\d*)$/.test(trimmedValue));
}

function containsCssUnit(value: string): boolean {
  return numberUnitPattern.test(value);
}
