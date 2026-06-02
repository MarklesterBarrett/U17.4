import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import { renderField } from "../primitive-field";

const dimensionUnits = ["px", "rem"] as const;

export const dimensionPrimitiveEditorStyles = css`
  .dimension-inputs {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
  }

  .dimension-value {
    flex: 1 1 auto;
    min-width: 0;
    max-width: 160px;
  }

  .dimension-unit {
    flex: 0 0 5rem;
  }
`;

interface RenderDimensionPrimitiveValueFieldOptions {
  value: string;
  unit: string;
  error: string;
  onInput: (event: Event) => void;
  onUnitChange: (event: UUISelectEvent) => void;
  onBlur: () => void;
  onBeforeInput: (event: InputEvent) => void;
  onPaste: (event: ClipboardEvent) => void;
}

export function renderDimensionPrimitiveValueField(
  options: RenderDimensionPrimitiveValueFieldOptions,
): TemplateResult {
  return renderField({
    label: "Value",
    forId: "primitive-value",
    required: true,
    error: options.error,
    content: html`
      <div class="dimension-inputs">
        <uui-input
          id="primitive-value"
          class="dimension-value"
          type="number"
          step="any"
          .value=${options.value}
          aria-required="true"
          aria-invalid=${options.error ? "true" : "false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${options.onBeforeInput}
          @paste=${options.onPaste}
          @input=${options.onInput}
          @focusout=${options.onBlur}>
        </uui-input>
        <uui-select
          id="primitive-dimension-unit"
          class="dimension-unit"
          label="Dimension unit"
          .options=${dimensionUnits.map((unit) => ({
      name: unit,
      value: unit,
      selected: unit === options.unit
    }))}
          @change=${options.onUnitChange}>
        </uui-select>
      </div>
    `
  });
}

export function getDimensionValueError(value: string, unit: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return "Please enter a dimension value.";
  }

  if (!isValidDimensionNumber(trimmedValue)) {
    return "Dimension must be a valid number.";
  }

  const parsedValue = Number(trimmedValue);
  if (!Number.isFinite(parsedValue)) {
    return "Dimension must be a valid number.";
  }

  if (parsedValue !== 0 && !unit.trim()) {
    return "Non-zero dimensions require a unit.";
  }

  return isValidDimensionUnit(unit) ? "" : "Dimension unit must be px or rem.";
}

export function isValidDimension(value: string, unit: string): boolean {
  return getDimensionValueError(value, unit) === "";
}

export function isValidDimensionUnit(unit: string): boolean {
  return dimensionUnits.includes(unit as typeof dimensionUnits[number]);
}

export function shouldAllowDimensionPaste(value: string): boolean {
  const trimmedValue = value.trim();
  return !trimmedValue || /^(?:\d*\.?\d*)$/.test(trimmedValue);
}

function isValidDimensionNumber(value: string): boolean {
  return /^(?:\d+\.?\d*|\.\d+)$/.test(value);
}
