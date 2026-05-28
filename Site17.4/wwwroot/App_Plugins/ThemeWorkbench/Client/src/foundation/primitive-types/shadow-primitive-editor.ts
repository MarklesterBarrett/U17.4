import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import { renderField } from "../primitive-field";
import { renderShadowPreview } from "../primitive-preview/shadow-preview";
import type { ShadowValueModel, StructuredValueWithUnit } from "../../shared/token-types";

const shadowUnits = ["px", "rem"] as const;

export const shadowPrimitiveEditorStyles = css`
  .shadow-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }

  .shadow-row {
    display: grid;
    grid-template-columns: minmax(4.5rem, auto) minmax(0, 1fr) 5rem;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .shadow-label {
    color: #5f6876;
    font-size: 0.85rem;
    font-weight: 600;
  }

  .shadow-preview-row {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
    min-width: 0;
  }

  .shadow-preview-copy {
    min-width: 0;
    color: #5f6876;
    font-size: 0.85rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

interface RenderShadowPrimitiveValueFieldOptions {
  value: ShadowValueModel;
  error: string;
  onNumberInput: (key: ShadowValueKey, event: Event) => void;
  onUnitChange: (key: ShadowValueKey, event: UUISelectEvent) => void;
  onColorInput: (event: Event) => void;
  onColorPickerInput: (event: Event) => void;
  onBlur: () => void;
}

type ShadowValueKey = "offsetX" | "offsetY" | "blur" | "spread";

export function renderShadowPrimitiveValueField(
  options: RenderShadowPrimitiveValueFieldOptions,
): TemplateResult {
  const rows: Array<{ key: ShadowValueKey; label: string; value: StructuredValueWithUnit }> = [
    { key: "offsetX", label: "Offset X", value: options.value.offsetX },
    { key: "offsetY", label: "Offset Y", value: options.value.offsetY },
    { key: "blur", label: "Blur", value: options.value.blur },
    { key: "spread", label: "Spread", value: options.value.spread }
  ];

  return renderField({
    label: "Value",
    forId: "primitive-value",
    required: true,
    error: options.error,
    content: html`
      <div class="shadow-stack">
        ${rows.map((row) => html`
          <div class="shadow-row">
            <span class="shadow-label">${row.label}</span>
            <uui-input
              id=${row.key === "offsetX" ? "primitive-value" : `primitive-shadow-${row.key}`}
              type="number"
              step="any"
              .value=${row.value.value}
              aria-invalid=${options.error ? "true" : "false"}
              aria-describedby="primitive-value-error"
              @input=${(event: Event) => options.onNumberInput(row.key, event)}
              @focusout=${options.onBlur}>
            </uui-input>
            <uui-select
              label=${`${row.label} unit`}
              .options=${shadowUnits.map((unit) => ({
                name: unit,
                value: unit,
                selected: unit === row.value.unit
              }))}
              @change=${(event: UUISelectEvent) => options.onUnitChange(row.key, event)}>
            </uui-select>
          </div>
        `)}

        <div class="shadow-row">
          <span class="shadow-label">Color</span>
          <uui-input
            id="primitive-shadow-color"
            .value=${options.value.color}
            aria-invalid=${options.error ? "true" : "false"}
            aria-describedby="primitive-value-error"
            @input=${options.onColorInput}
            @focusout=${options.onBlur}>
          </uui-input>
          <input
            type="color"
            .value=${normaliseShadowColor(options.value.color)}
            aria-label="Shadow colour picker"
            @input=${options.onColorPickerInput}
            @focusout=${options.onBlur} />
        </div>

        <div class="shadow-preview-row">
          ${renderShadowPreview(options.value)}
          <span class="shadow-preview-copy">${formatShadowDisplayValue(options.value)}</span>
        </div>
      </div>
    `
  });
}

export function getShadowValueError(value?: ShadowValueModel): string {
  if (!value) {
    return "Offset X must be a valid number.";
  }

  const offsetXError = getShadowNumberError(value.offsetX.value, true, "Offset X must be a valid number.");
  if (offsetXError) {
    return offsetXError;
  }

  const offsetYError = getShadowNumberError(value.offsetY.value, true, "Offset Y must be a valid number.");
  if (offsetYError) {
    return offsetYError;
  }

  const blurError = getShadowNumberError(value.blur.value, false, "Blur must be zero or greater.");
  if (blurError) {
    return blurError;
  }

  const spreadError = getShadowNumberError(value.spread.value, true, "Spread must be a valid number.");
  if (spreadError) {
    return spreadError;
  }

  if (![value.offsetX.unit, value.offsetY.unit, value.blur.unit, value.spread.unit].every(isValidShadowUnit)) {
    return "Shadow unit must be px or rem.";
  }

  const color = value.color.trim();
  if (!color || !/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(color)) {
    return "Shadow colour is required.";
  }

  return "";
}

export function isValidShadow(value?: ShadowValueModel): boolean {
  return getShadowValueError(value) === "";
}

export function formatShadowDisplayValue(value?: ShadowValueModel): string {
  if (!value) {
    return "";
  }

  return [
    formatShadowPart(value.offsetX),
    formatShadowPart(value.offsetY),
    formatShadowPart(value.blur),
    formatShadowPart(value.spread),
    value.color.trim()
  ].filter(Boolean).join(" ");
}

function getShadowNumberError(value: string, allowNegative: boolean, message: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return message;
  }

  const parsedValue = Number(trimmedValue);
  if (!Number.isFinite(parsedValue)) {
    return message;
  }

  if (!allowNegative && parsedValue < 0) {
    return message;
  }

  return "";
}

function isValidShadowUnit(unit: string): boolean {
  return shadowUnits.includes(unit as typeof shadowUnits[number]);
}

function formatShadowPart(value: StructuredValueWithUnit): string {
  const numericValue = Number(value.value.trim());
  if (!Number.isFinite(numericValue)) {
    return "";
  }

  return numericValue === 0 ? "0" : `${stripTrailingZeroes(value.value)}${value.unit}`;
}

function stripTrailingZeroes(value: string): string {
  const numericValue = Number(value.trim());
  return Number.isFinite(numericValue) ? String(numericValue) : value.trim();
}

function normaliseShadowColor(value: string): string {
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim())
    ? value.trim()
    : "#000000";
}
