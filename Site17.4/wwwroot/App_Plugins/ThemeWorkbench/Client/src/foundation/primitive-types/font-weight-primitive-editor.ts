import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import { renderField } from "../primitive-field";

const fontWeightOptions = [
  { name: "100 Thin", value: "100", label: "Thin" },
  { name: "200 Extra Light", value: "200", label: "Extra Light" },
  { name: "300 Light", value: "300", label: "Light" },
  { name: "400 Regular", value: "400", label: "Regular" },
  { name: "500 Medium", value: "500", label: "Medium" },
  { name: "600 Semi Bold", value: "600", label: "Semi Bold" },
  { name: "700 Bold", value: "700", label: "Bold" },
  { name: "800 Extra Bold", value: "800", label: "Extra Bold" },
  { name: "900 Black", value: "900", label: "Black" }
] as const;

export const fontWeightPrimitiveEditorStyles = css`
  .value-inputs {
    display: flex;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .value-inputs--single {
    display: block;
  }

  .value-text {
    flex: 1;
    min-width: 0;
  }
`;

interface RenderFontWeightPrimitiveValueFieldOptions {
  value: string;
  error: string;
  selectedPreset: string;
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
      selected: option.value === options.selectedPreset
    })),
    {
      name: "Custom",
      value: "__custom__",
      selected: options.selectedPreset === "__custom__"
    }
  ];

  return renderField({
    label: "Value",
    forId: "primitive-value",
    required: true,
    error: options.error,
    content: html`
      <div class=${options.selectedPreset === "__custom__" ? "value-inputs" : "value-inputs value-inputs--single"}>
        <uui-select
          id="primitive-font-weight-preset"
          label="Font weight preset"
          .options=${weightOptions}
          @change=${options.onPresetChange}>
        </uui-select>
        ${options.selectedPreset === "__custom__"
          ? html`
              <uui-input
                id="primitive-value"
                class="value-text"
                type="number"
                min="1"
                max="1000"
                step="1"
                inputmode="numeric"
                pattern="[0-9]*"
                placeholder="A number between 1 - 1000"
                .value=${options.value}
                aria-required="true"
                aria-invalid=${options.error ? "true" : "false"}
                aria-describedby="primitive-value-error"
                @beforeinput=${options.onBeforeInput}
                @paste=${options.onPaste}
                @input=${options.onInput}
                @focusout=${options.onBlur}>
              </uui-input>
            `
          : html``}
      </div>
    `
  });
}

export function getFontWeightValueError(value: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return "Please enter a font weight by entering a number between 1 and 1000.";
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
