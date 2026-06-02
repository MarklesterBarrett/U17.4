import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import { renderField } from "../primitive-field";
import type { ShadowValueModel, StructuredValueWithUnit } from "../../shared/token-types";

const shadowUnits = ["px", "rem"] as const;

export const shadowPrimitiveEditorStyles = css`
  .shadow-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }

  .shadow-split {
    display: grid;
    grid-template-columns: repeat(2, max-content);
    gap: var(--uui-size-space-4);
    align-items: start;
  }

  .shadow-label {
    color: #5f6876;
    font-size: 0.85rem;
    font-weight: 600;
  }

  .shadow-row {
    display: inline-grid;
    grid-template-columns: max-content max-content;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .shadow-field {
    display: grid;
    gap: var(--uui-size-space-2);
  }

  .shadow-input {
    width: 100%;
    max-width: 60px;
  }

  .shadow-color-row {
    position: relative;
  }

  .shadow-color-input {
    width: 100%;
  }

  @media (max-width: 767px) {
    .shadow-split {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .sr-only {
    position: absolute;
    top: 32px;
    left: 1px;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .shadow-picker-label {
    min-width: 0;
    display: inline-flex;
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
  return renderField({
    label: "Value",
    forId: "primitive-value",
    required: true,
    error: options.error,
    content: html`
      <div class="shadow-stack">
        <div class="shadow-split">
          ${renderShadowNumberField("offsetX", "Offset X", options.value.offsetX, options)}
          ${renderShadowNumberField("offsetY", "Offset Y", options.value.offsetY, options)}
        </div>

        <div class="shadow-split">
          ${renderShadowNumberField("blur", "Blur", options.value.blur, options)}
          ${renderShadowNumberField("spread", "Spread", options.value.spread, options)}
        </div>

        <div class="shadow-field">
            <span class="shadow-label">Color</span>
          <div class="shadow-color-row">
            <input
              id="primitive-shadow-picker"
              class="sr-only"
              type="color"
              .value=${normaliseShadowColor(options.value.color)}
              aria-label="Shadow colour picker"
              @input=${options.onColorPickerInput}
              @focusout=${options.onBlur} />
            <uui-input
              id="primitive-shadow-color"
              class="shadow-color-input"
              .value=${options.value.color}
              aria-invalid=${options.error ? "true" : "false"}
              aria-describedby="primitive-value-error"
              @click=${(event: Event) => openShadowColorPicker(event)}
              @focus=${(event: Event) => openShadowColorPicker(event)}
              @input=${options.onColorInput}
              @focusout=${options.onBlur}>
            </uui-input>
          </div>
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

function renderShadowNumberField(
  key: ShadowValueKey,
  label: string,
  value: StructuredValueWithUnit,
  options: RenderShadowPrimitiveValueFieldOptions,
): TemplateResult {
  return html`
    <div class="shadow-field">
      <span class="shadow-label">${label}</span>
      <div class="shadow-row">
        <uui-input
          id=${key === "offsetX" ? "primitive-value" : `primitive-shadow-${key}`}
          class="shadow-input"
          type="number"
          step="any"
          .value=${value.value}
          aria-invalid=${options.error ? "true" : "false"}
          aria-describedby="primitive-value-error"
          @input=${(event: Event) => options.onNumberInput(key, event)}
          @focusout=${options.onBlur}>
        </uui-input>
        <uui-select
          label=${`${label} unit`}
          .options=${shadowUnits.map((unit) => ({
            name: unit,
            value: unit,
            selected: unit === value.unit
          }))}
          @change=${(event: UUISelectEvent) => options.onUnitChange(key, event)}>
        </uui-select>
      </div>
    </div>
  `;
}

function openShadowColorPicker(event: Event) {
  const root = (event.currentTarget as HTMLElement | null)?.getRootNode();
  const picker = root instanceof ShadowRoot
    ? root.querySelector<HTMLInputElement>("#primitive-shadow-picker")
    : null;
  picker?.click();
}
