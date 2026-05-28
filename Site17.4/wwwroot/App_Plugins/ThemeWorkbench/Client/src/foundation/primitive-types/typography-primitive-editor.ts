import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import { renderField } from "../primitive-field";
import { renderTypographyPreview } from "../primitive-preview/typography-preview";
import type { TypographyValueModel } from "../../shared/token-types";

const dimensionUnits = ["px", "rem"] as const;
const fontStyles = ["normal", "italic"] as const;
const textTransforms = ["none", "uppercase", "lowercase", "capitalize"] as const;

export const typographyPrimitiveEditorStyles = css`
  .typography-stack {
    display: grid;
    gap: var(--uui-size-space-5);
  }

  .typography-group {
    display: grid;
    gap: var(--uui-size-space-4);
  }

  .typography-row {
    display: grid;
    grid-template-columns: minmax(5rem, auto) minmax(0, 1fr) 5rem;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .typography-row--wide {
    grid-template-columns: minmax(5rem, auto) minmax(0, 1fr);
  }

  .typography-label {
    color: #5f6876;
    font-size: 0.85rem;
    font-weight: 600;
  }

  .typography-split {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--uui-size-space-4);
  }

  .typography-preview-row {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
    min-width: 0;
  }

  .typography-preview-copy {
    min-width: 0;
    color: #5f6876;
    font-size: 0.85rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

interface RenderTypographyPrimitiveValueFieldOptions {
  value: TypographyValueModel;
  error: string;
  onFontFamilyInput: (event: Event) => void;
  onFontSizeInput: (event: Event) => void;
  onFontSizeUnitChange: (event: UUISelectEvent) => void;
  onFontStyleChange: (event: UUISelectEvent) => void;
  onFontWeightInput: (event: Event) => void;
  onLetterSpacingInput: (event: Event) => void;
  onLetterSpacingUnitChange: (event: UUISelectEvent) => void;
  onLineHeightInput: (event: Event) => void;
  onTextTransformChange: (event: UUISelectEvent) => void;
  onBlur: () => void;
}

export function renderTypographyPrimitiveValueField(
  options: RenderTypographyPrimitiveValueFieldOptions,
): TemplateResult {
  return renderField({
    label: "Value",
    forId: "primitive-value",
    required: true,
    error: options.error,
    content: html`
      <div class="typography-stack">
        <div class="typography-group">
          <div class="typography-row typography-row--wide">
            <span class="typography-label">Family</span>
            <uui-input
              id="primitive-value"
              .value=${options.value.fontFamily}
              aria-invalid=${options.error ? "true" : "false"}
              aria-describedby="primitive-value-error"
              @input=${options.onFontFamilyInput}
              @focusout=${options.onBlur}>
            </uui-input>
          </div>

          <div class="typography-row">
            <span class="typography-label">Size</span>
            <uui-input
              id="primitive-typography-font-size"
              type="number"
              step="any"
              .value=${options.value.fontSize.value}
              aria-invalid=${options.error ? "true" : "false"}
              aria-describedby="primitive-value-error"
              @input=${options.onFontSizeInput}
              @focusout=${options.onBlur}>
            </uui-input>
            <uui-select
              label="Font size unit"
              .options=${dimensionUnits.map((unit) => ({
                name: unit,
                value: unit,
                selected: unit === options.value.fontSize.unit
              }))}
              @change=${options.onFontSizeUnitChange}>
            </uui-select>
          </div>
        </div>

        <div class="typography-group typography-split">
          <div class="typography-row typography-row--wide">
            <span class="typography-label">Style</span>
            <uui-select
              label="Font style"
              .options=${fontStyles.map((style) => ({
                name: style,
                value: style,
                selected: style === options.value.fontStyle
              }))}
              @change=${options.onFontStyleChange}>
            </uui-select>
          </div>

          <div class="typography-row typography-row--wide">
            <span class="typography-label">Weight</span>
            <uui-input
              id="primitive-typography-font-weight"
              .value=${options.value.fontWeight}
              aria-invalid=${options.error ? "true" : "false"}
              aria-describedby="primitive-value-error"
              @input=${options.onFontWeightInput}
              @focusout=${options.onBlur}>
            </uui-input>
          </div>
        </div>

        <div class="typography-group typography-split">
          <div class="typography-row">
            <span class="typography-label">Spacing</span>
            <uui-input
              id="primitive-typography-letter-spacing"
              type="number"
              step="any"
              .value=${options.value.letterSpacing.value}
              aria-invalid=${options.error ? "true" : "false"}
              aria-describedby="primitive-value-error"
              @input=${options.onLetterSpacingInput}
              @focusout=${options.onBlur}>
            </uui-input>
            <uui-select
              label="Letter spacing unit"
              .options=${dimensionUnits.map((unit) => ({
                name: unit,
                value: unit,
                selected: unit === options.value.letterSpacing.unit
              }))}
              @change=${options.onLetterSpacingUnitChange}>
            </uui-select>
          </div>

          <div class="typography-row typography-row--wide">
            <span class="typography-label">Line height</span>
            <uui-input
              id="primitive-typography-line-height"
              type="number"
              step="any"
              .value=${options.value.lineHeight}
              aria-invalid=${options.error ? "true" : "false"}
              aria-describedby="primitive-value-error"
              @input=${options.onLineHeightInput}
              @focusout=${options.onBlur}>
            </uui-input>
          </div>
        </div>

        <div class="typography-group">
          <div class="typography-row typography-row--wide">
            <span class="typography-label">Transform</span>
            <uui-select
              label="Text transform"
              .options=${textTransforms.map((transform) => ({
                name: transform,
                value: transform,
                selected: transform === options.value.textTransform
              }))}
              @change=${options.onTextTransformChange}>
            </uui-select>
          </div>
        </div>

        <div class="typography-preview-row">
          ${renderTypographyPreview(options.value)}
          <span class="typography-preview-copy">${formatTypographyDisplayValue(options.value)}</span>
        </div>
      </div>
    `
  });
}

export function getTypographyValueError(value?: TypographyValueModel): string {
  if (!value) {
    return "Font family is required.";
  }

  if (!value.fontFamily.trim()) {
    return "Font family is required.";
  }

  const parsedFontSize = Number(value.fontSize.value.trim());
  if (!Number.isFinite(parsedFontSize) || parsedFontSize <= 0) {
    return "Font size must be a valid positive number.";
  }

  if (!dimensionUnits.includes(value.fontSize.unit as typeof dimensionUnits[number])) {
    return "Font size unit must be px or rem.";
  }

  if (!fontStyles.includes(value.fontStyle as typeof fontStyles[number])) {
    return "Font style is invalid.";
  }

  if (!isReference(value.fontWeight)) {
    const parsedFontWeight = Number.parseInt(value.fontWeight.trim(), 10);
    if (!Number.isInteger(parsedFontWeight) || parsedFontWeight < 1 || parsedFontWeight > 1000) {
      return "Font weight must be a number between 1 and 1000 or a token reference.";
    }
  }

  const parsedLetterSpacing = Number(value.letterSpacing.value.trim());
  if (!Number.isFinite(parsedLetterSpacing)) {
    return "Letter spacing must be a valid number.";
  }

  if (!dimensionUnits.includes(value.letterSpacing.unit as typeof dimensionUnits[number])) {
    return "Letter spacing unit must be px or rem.";
  }

  const parsedLineHeight = Number(value.lineHeight.trim());
  if (!Number.isFinite(parsedLineHeight) || parsedLineHeight <= 0) {
    return "Line height must be a valid unitless number.";
  }

  if (!textTransforms.includes(value.textTransform as typeof textTransforms[number])) {
    return "Text transform is invalid.";
  }

  return "";
}

export function isValidTypography(value?: TypographyValueModel): boolean {
  return getTypographyValueError(value) === "";
}

export function formatTypographyDisplayValue(value?: TypographyValueModel): string {
  if (!value) {
    return "";
  }

  return `${formatTypographyFamily(value.fontFamily)} · ${Number(value.fontSize.value)}${value.fontSize.unit} / ${value.lineHeight.trim()} · ${value.fontWeight.trim()}`;
}

export function buildTypographyPreviewStyle(value?: TypographyValueModel, resolvedShorthand?: string): string {
  if (!value) {
    return "";
  }

  if (resolvedShorthand?.trim()) {
    return `font:${resolvedShorthand.trim()}; letter-spacing:${Number(value.letterSpacing.value)}${value.letterSpacing.unit}; text-transform:${value.textTransform};`;
  }

  const family = isReference(value.fontFamily) ? "" : buildFontFamilyCssValue(value.fontFamily);
  const fontWeight = isReference(value.fontWeight) ? "" : value.fontWeight.trim();

  return [
    family ? `font-family:${family};` : "",
    `font-size:${Number(value.fontSize.value)}${value.fontSize.unit};`,
    `font-style:${value.fontStyle};`,
    fontWeight ? `font-weight:${fontWeight};` : "",
    `letter-spacing:${Number(value.letterSpacing.value)}${value.letterSpacing.unit};`,
    `line-height:${value.lineHeight.trim()};`,
    `text-transform:${value.textTransform};`
  ].join(" ");
}

function formatTypographyFamily(value: string): string {
  const trimmedValue = value.trim();
  if (isReference(trimmedValue)) {
    const reference = trimmedValue.slice(1, -1);
    const alias = reference.split(".").at(-1) ?? reference;
    return alias.replace(/-/g, " ");
  }

  return buildFontFamilyLabel(trimmedValue);
}

function buildFontFamilyCssValue(value: string): string {
  return value
    .split(",")
    .map((segment) => segment.trim())
    .filter(Boolean)
    .join(", ");
}

function buildFontFamilyLabel(value: string): string {
  const firstSegment = value.split(",")[0]?.trim().replace(/^['"]+|['"]+$/g, "");
  return firstSegment || "Font";
}

function isReference(value: string): boolean {
  return /^\{[^}]+\}$/.test(value.trim());
}
