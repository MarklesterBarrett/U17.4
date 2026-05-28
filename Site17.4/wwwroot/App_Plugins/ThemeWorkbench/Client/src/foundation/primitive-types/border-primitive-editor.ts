import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import { renderField } from "../primitive-field";
import { renderBorderPreview } from "../primitive-preview/border-preview";
import type { BorderValueModel } from "../../shared/token-types";

const borderUnits = ["px", "rem"] as const;
const borderStyles = ["solid", "dashed", "dotted", "double", "none"] as const;

export const borderPrimitiveEditorStyles = css`
  .border-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }

  .border-row {
    display: grid;
    grid-template-columns: minmax(4.5rem, auto) minmax(0, 1fr) 5rem;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .border-label {
    color: #5f6876;
    font-size: 0.85rem;
    font-weight: 600;
  }

  .border-preview-row {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
    min-width: 0;
  }

  .border-preview-copy {
    min-width: 0;
    color: #5f6876;
    font-size: 0.85rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

interface RenderBorderPrimitiveValueFieldOptions {
  value: BorderValueModel;
  error: string;
  onWidthInput: (event: Event) => void;
  onWidthUnitChange: (event: UUISelectEvent) => void;
  onStyleChange: (event: UUISelectEvent) => void;
  onColorInput: (event: Event) => void;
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
        <div class="border-row">
          <span class="border-label">Width</span>
          <uui-input
            id="primitive-value"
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

        <div class="border-row">
          <span class="border-label">Style</span>
          <uui-select
            style="grid-column: 2 / span 2;"
            label="Border style"
            .options=${borderStyles.map((style) => ({
              name: style,
              value: style,
              selected: style === options.value.style
            }))}
            @change=${options.onStyleChange}>
          </uui-select>
        </div>

        <div class="border-row">
          <span class="border-label">Color</span>
          <uui-input
            id="primitive-border-color"
            style="grid-column: 2 / span 2;"
            .value=${options.value.color}
            aria-invalid=${options.error ? "true" : "false"}
            aria-describedby="primitive-value-error"
            @input=${options.onColorInput}
            @focusout=${options.onBlur}>
          </uui-input>
        </div>

        <div class="border-preview-row">
          ${renderBorderPreview(options.value)}
          <span class="border-preview-copy">${formatBorderDisplayValue(options.value)}</span>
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
