import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderField } from "../primitive-field";

export const fontFamilyPrimitiveEditorStyles = css`
  .font-family-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }
`;

interface RenderFontFamilyPrimitiveValueFieldOptions {
  value: string;
  error: string;
  onInput: (event: Event) => void;
  onBlur: () => void;
}

export function renderFontFamilyPrimitiveValueField(
  options: RenderFontFamilyPrimitiveValueFieldOptions,
): TemplateResult {
  return renderField({
    label: "Value",
    forId: "primitive-value",
    required: true,
    error: options.error,
    content: html`
      <div class="font-family-stack">
        <uui-input
          id="primitive-value"
          placeholder="Inter, Arial, sans-serif"
          .value=${options.value}
          aria-required="true"
          aria-invalid=${options.error ? "true" : "false"}
          aria-describedby="primitive-value-error"
          @input=${options.onInput}
          @focusout=${options.onBlur}>
        </uui-input>
      </div>
    `
  });
}

export function getFontFamilyValueError(value: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return "Please enter a font family.";
  }

  if (trimmedValue.length < 2) {
    return "Font family must be at least 2 characters.";
  }

  return isSafeFontFamilyValue(trimmedValue)
    ? ""
    : "Font family contains unsupported characters.";
}

export function isValidFontFamily(value: string): boolean {
  return getFontFamilyValueError(value) === "";
}

export function buildFontFamilyPreviewStyle(value: string): string {
  const trimmedValue = value.trim();
  return isSafeFontFamilyValue(trimmedValue)
    ? `font-family: ${trimmedValue};`
    : "";
}

function isSafeFontFamilyValue(value: string): boolean {
  if (!value) {
    return false;
  }

  if (/[<>{};]/.test(value)) {
    return false;
  }

  return !/script/i.test(value);
}
