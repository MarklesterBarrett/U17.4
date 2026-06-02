import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import { renderField } from "../primitive-field";
import type { BorderValueModel } from "../../shared/token-types";

const borderUnits = ["px", "rem"] as const;
const borderStyles = ["solid", "dashed", "dotted", "double", "none"] as const;

export const borderPrimitiveEditorStyles = css`
  .border-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }

  .border-grid {
    display: grid;
    grid-template-columns: max-content max-content minmax(11rem, 1fr);
    gap: var(--uui-size-space-4);
    align-items: start;
  }

  .border-field {
    display: grid;
    gap: var(--uui-size-space-2);
    min-width: 0;
    position: relative;
  }

  .border-width-row {
    display: inline-grid;
    grid-template-columns: max-content max-content;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .border-label {
    color: #5f6876;
    font-size: 0.85rem;
    font-weight: 600;
  }

  .border-width-input {
    width: 100%;
    max-width: 60px;
  }

  .border-style-input,
  .border-color-input {
    width: 100%;
  }

  @media (max-width: 767px) {
    .border-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .sr-only {
    position: absolute;
    top: 58px;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
`;

interface RenderBorderPrimitiveValueFieldOptions {
  value: BorderValueModel;
  error: string;
  onWidthInput: (event: Event) => void;
  onWidthUnitChange: (event: UUISelectEvent) => void;
  onStyleChange: (event: UUISelectEvent) => void;
  onColorInput: (event: Event) => void;
  onColorValueClick: (event: Event) => void;
  onBlur: () => void;
}

export function renderBorderPrimitiveValueField(
  options: RenderBorderPrimitiveValueFieldOptions,
): TemplateResult {
  return renderField({
    label: "Value",
    forId: "primitive-value",
    required: true,
    error: options.error,
    content: html`
      <div class="border-stack">
        <div class="border-grid">
          <div class="border-field">
            <span class="border-label">Width</span>
            <div class="border-width-row">
              <uui-input
                id="primitive-value"
                class="border-width-input"
                type="number"
                step="any"
                .value=${options.value.width.value}
                aria-invalid=${options.error ? "true" : "false"}
                aria-describedby="primitive-value-error"
                @input=${options.onWidthInput}
                @focusout=${options.onBlur}>
              </uui-input>
              <uui-select
                label="Border width unit"
                .options=${borderUnits.map((unit) => ({
                  name: unit,
                  value: unit,
                  selected: unit === options.value.width.unit
                }))}
                @change=${options.onWidthUnitChange}>
              </uui-select>
            </div>
          </div>

          <div class="border-field">
            <span class="border-label">Style</span>
            <uui-select
              class="border-style-input"
              label="Border style"
              .options=${borderStyles.map((style) => ({
                name: style,
                value: style,
                selected: style === options.value.style
              }))}
              @change=${options.onStyleChange}>
            </uui-select>
          </div>

          <div class="border-field">
            <span class="border-label">Color</span>
            <input
              id="primitive-border-picker"
              class="sr-only"
              type="color"
              .value=${normaliseBorderColor(options.value.color)}
              aria-label="Border colour picker"
              @input=${options.onColorInput}
              @focusout=${options.onBlur} />
            <uui-input
              id="primitive-border-color"
              class="border-color-input"
              .value=${options.value.color}
              aria-invalid=${options.error ? "true" : "false"}
              aria-describedby="primitive-value-error"
              @click=${options.onColorValueClick}
              @focus=${options.onColorValueClick}
              @input=${options.onColorInput}
              @focusout=${options.onBlur}>
            </uui-input>
          </div>
        </div>
      </div>
    `
  });
}

export function getBorderValueError(value?: BorderValueModel): string {
  if (!value) {
    return "Border width must be a valid positive number.";
  }

  const widthValue = value.width.value.trim();
  if (!widthValue) {
    return "Border width must be a valid positive number.";
  }

  const parsedWidth = Number(widthValue);
  if (!Number.isFinite(parsedWidth) || parsedWidth <= 0) {
    return "Border width must be a valid positive number.";
  }

  if (!borderUnits.includes(value.width.unit as typeof borderUnits[number])) {
    return "Border width unit must be px or rem.";
  }

  if (!borderStyles.includes(value.style as typeof borderStyles[number])) {
    return "Border style is invalid.";
  }

  const color = value.color.trim();
  if (!color) {
    return "Border colour is required.";
  }

  if (!isValidBorderColor(color)) {
    return "Border colour must be a hex value or token reference.";
  }

  return "";
}

export function isValidBorder(value?: BorderValueModel): boolean {
  return getBorderValueError(value) === "";
}

export function formatBorderDisplayValue(value?: BorderValueModel): string {
  if (!value) {
    return "";
  }

  return `${formatBorderWidth(value.width.value, value.width.unit)} ${value.style} ${value.color.trim()}`.trim();
}

export function isValidBorderColor(value: string): boolean {
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value)
    || /^\{[^}]+\}$/.test(value);
}

function formatBorderWidth(value: string, unit: string): string {
  const parsedValue = Number(value.trim());
  return Number.isFinite(parsedValue) ? `${parsedValue}${unit}` : "";
}

function normaliseBorderColor(value: string): string {
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim())
    ? value.trim()
    : "#000000";
}
