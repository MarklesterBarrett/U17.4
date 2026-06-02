import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import { renderField } from "../primitive-field";

const durationUnits = ["ms", "s"] as const;

export const durationPrimitiveEditorStyles = css`
  .duration-inputs {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
  }

  .duration-value {
    flex: 1 1 auto;
    min-width: 0;
    max-width: 160px;
  }

  .duration-unit {
    flex: 0 0 5rem;
  }
`;

interface RenderDurationPrimitiveValueFieldOptions {
  value: string;
  unit: string;
  error: string;
  onInput: (event: Event) => void;
  onUnitChange: (event: UUISelectEvent) => void;
  onBlur: () => void;
  onBeforeInput: (event: InputEvent) => void;
  onPaste: (event: ClipboardEvent) => void;
}

export function renderDurationPrimitiveValueField(
  options: RenderDurationPrimitiveValueFieldOptions,
): TemplateResult {
  return renderField({
    label: "Value",
    forId: "primitive-value",
    required: true,
    error: options.error,
    content: html`
      <div class="duration-inputs">
        <uui-input
          id="primitive-value"
          class="duration-value"
          type="number"
          step="any"
          min="0"
          placeholder="Enter number"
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
          id="primitive-duration-unit"
          class="duration-unit"
          label="Duration unit"
          .options=${durationUnits.map((unit) => ({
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

export function getDurationValueError(value: string, unit: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return "Please enter a duration value.";
  }

  if (!isValidDurationNumber(trimmedValue)) {
    return "Duration must be a valid number.";
  }

  const parsedValue = Number(trimmedValue);
  if (!Number.isFinite(parsedValue)) {
    return "Duration must be a valid number.";
  }

  if (parsedValue < 0) {
    return "Duration cannot be negative.";
  }

  return isValidDurationUnit(unit) ? "" : "Duration unit must be ms or s.";
}

export function isValidDuration(value: string, unit: string): boolean {
  return getDurationValueError(value, unit) === "";
}

export function isValidDurationUnit(unit: string): boolean {
  return durationUnits.includes(unit as typeof durationUnits[number]);
}

export function shouldAllowDurationPaste(value: string): boolean {
  const trimmedValue = value.trim();
  return !trimmedValue || /^(?:\d*\.?\d*)$/.test(trimmedValue);
}

function isValidDurationNumber(value: string): boolean {
  return /^(?:\d+\.?\d*|\.\d+)$/.test(value);
}
