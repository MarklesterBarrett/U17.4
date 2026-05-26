import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import { renderField } from "../primitive-field";

const fontWeightOptions = [
  { name: "100 Thin", value: "100" },
  { name: "200 Extra Light", value: "200" },
  { name: "300 Light", value: "300" },
  { name: "400 Regular", value: "400" },
  { name: "500 Medium", value: "500" },
  { name: "600 Semi Bold", value: "600" },
  { name: "700 Bold", value: "700" },
  { name: "800 Extra Bold", value: "800" },
  { name: "900 Black", value: "900" }
] as const;

export const fontWeightPrimitiveEditorStyles = css`
  .value-inputs {
    display: flex;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .value-text {
    flex: 1;
    min-width: 0;
  }
`;

interface RenderFontWeightPrimitiveValueFieldOptions {
  value: string;
  error: string;
  onInput: (event: Event) => void;
  onPresetChange: (event: UUISelectEvent) => void;
  onBlur: () => void;
  onBeforeInput: (event: InputEvent) => void;
  onPaste: (event: ClipboardEvent) => void;
}

export function renderFontWeightPrimitiveValueField(
  options: RenderFontWeightPrimitiveValueFieldOptions,
): TemplateResult {
  const weightOptions = [
    ...fontWeightOptions.map((option) => ({
      ...option,
      selected: option.value === getFontWeightPresetValue(options.value)
    })),
    {
      name: "Custom",
      value: "__custom__",
      selected: getFontWeightPresetValue(options.value) === "__custom__"
    }
  ];

  return renderField({
    label: "Value",
    forId: "primitive-value",
    required: true,
    error: options.error,
    helpText: "Use a preset weight or enter a custom value between 1 and 1000.",
    content: html`
      <div class="value-inputs">
        <uui-select
          id="primitive-font-weight-preset"
          label="Font weight preset"
          .options=${weightOptions}
          @change=${options.onPresetChange}>
        </uui-select>
        <uui-input
          id="primitive-value"
          class="value-text"
          type="number"
          min="1"
          max="1000"
          step="1"
          inputmode="numeric"
          pattern="[0-9]*"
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

export function getFontWeightValueError(value: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return "Please enter a font weight.";
  }

  if (!/^\d+$/.test(trimmedValue)) {
    return "Font weight must be a number.";
  }

  const parsed = Number.parseInt(trimmedValue, 10);
  return parsed >= 1 && parsed <= 1000
    ? ""
    : "Font weight must be between 1 and 1000.";
}

export function isValidFontWeight(value: string): boolean {
  if (!/^\d+$/.test(value)) {
    return false;
  }

  const parsed = Number.parseInt(value, 10);
  return parsed >= 1 && parsed <= 1000;
}

export function getFontWeightPresetValue(value: string): string {
  return fontWeightOptions.some((option) => option.value === value.trim())
    ? value.trim()
    : "__custom__";
}
