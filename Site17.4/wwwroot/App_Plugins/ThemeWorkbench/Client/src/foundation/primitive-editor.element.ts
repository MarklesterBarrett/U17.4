import { css, html, LitElement } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import "@umbraco-cms/backoffice/external/uui";
import type { BorderValueModel, PrimitiveType, ShadowValueModel, StructuredValueWithUnit, TokenEditorModel, TokenRelationshipModel, TypographyValueModel } from "../shared/token-types";
import {
  buildPrimitivePath,
  getAliasPreview,
  getPrimitiveDisplayLabel,
  validatePrimitiveLabel
} from "../shared/primitive-alias";
import { primitiveFieldStyles, renderField } from "./primitive-field";
import { renderPrimitiveNameField, primitiveNameFieldStyles } from "./primitive-name-field";
import { primitiveEditorShellStyles, renderPrimitiveEditorPanel, renderPrimitiveEditorShell } from "./primitive-editor-shell";
import { primitivePreviewStyles } from "./primitive-preview/primitive-preview.shared";
import { createDefaultBorderValue, createDefaultShadowValue, createDefaultTypographyValue, createEmptyPrimitive, getDefaultPrimitiveUnit, getDefaultPrimitiveValue } from "../shared/token-document";
import {
  colorPrimitiveEditorStyles,
  getColorValueError,
  isHexColour,
  renderColorPrimitiveValueField
} from "./primitive-types/color-primitive-editor";
import {
  fontWeightPrimitiveEditorStyles,
  getFontWeightValueError,
  isValidFontWeight,
  renderFontWeightPrimitiveValueField
} from "./primitive-types/font-weight-primitive-editor";
import {
  fontFamilyPrimitiveEditorStyles,
  getFontFamilyValueError,
  isValidFontFamily,
  renderFontFamilyPrimitiveValueField
} from "./primitive-types/font-family-primitive-editor";
import {
  numberPrimitiveEditorStyles,
  getNumberValueError,
  isValidNumber,
  renderNumberPrimitiveValueField,
  shouldAllowNumberPaste
} from "./primitive-types/number-primitive-editor";
import {
  durationPrimitiveEditorStyles,
  getDurationValueError,
  isValidDuration,
  renderDurationPrimitiveValueField,
  shouldAllowDurationPaste
} from "./primitive-types/duration-primitive-editor";
import {
  dimensionPrimitiveEditorStyles,
  getDimensionValueError,
  isValidDimension,
  renderDimensionPrimitiveValueField,
  shouldAllowDimensionPaste
} from "./primitive-types/dimension-primitive-editor";
import {
  getShadowValueError,
  isValidShadow,
  renderShadowPrimitiveValueField,
  shadowPrimitiveEditorStyles
} from "./primitive-types/shadow-primitive-editor";
import {
  borderPrimitiveEditorStyles,
  getBorderValueError,
  isValidBorder,
  renderBorderPrimitiveValueField
} from "./primitive-types/border-primitive-editor";
import {
  getTypographyValueError,
  isValidTypography,
  renderTypographyPrimitiveValueField,
  typographyPrimitiveEditorStyles
} from "./primitive-types/typography-primitive-editor";
import "./token-relationships.element";

export class PrimitiveEditorElement extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    title: { type: String },
    model: { attribute: false },
    existingPaths: { attribute: false },
    errorMessage: { type: String },
    isSaving: { type: Boolean },
    embedded: { type: Boolean },
    relationshipModel: { attribute: false },
    focusRelationships: { type: Boolean },
    labelError: { state: true },
    valueError: { state: true },
    hasSubmitted: { state: true },
    touchedFields: { state: true }
  };

  static styles = [
    primitiveEditorShellStyles,
    primitiveFieldStyles,
    primitiveNameFieldStyles,
    primitivePreviewStyles,
    colorPrimitiveEditorStyles,
    fontWeightPrimitiveEditorStyles,
    fontFamilyPrimitiveEditorStyles,
    numberPrimitiveEditorStyles,
    durationPrimitiveEditorStyles,
    dimensionPrimitiveEditorStyles,
    shadowPrimitiveEditorStyles,
    borderPrimitiveEditorStyles,
    typographyPrimitiveEditorStyles,
    css`
      .relationship-stack {
        display: grid;
        gap: 1rem;
        padding-top: 1rem;
        border-top: 1px solid #eceef2;
      }

      .relationship-summary {
        display: grid;
        gap: 0.35rem;
      }

      .relationship-summary__title {
        margin: 0;
        font-size: 0.88rem;
        font-weight: 700;
        color: #172033;
      }

      .relationship-summary__value {
        margin: 0;
        color: #435066;
        line-height: 1.5;
        overflow-wrap: anywhere;
      }
    `
  ];

  declare open: boolean;
  declare title: string;
  declare model: TokenEditorModel;
  declare errorMessage: string;
  declare isSaving: boolean;
  declare embedded: boolean;
  declare existingPaths: string[];
  declare relationshipModel?: TokenRelationshipModel;
  declare focusRelationships: boolean;
  declare labelError: string;
  declare valueError: string;
  declare hasSubmitted: boolean;
  declare touchedFields: Record<"label" | "value", boolean>;

  constructor() {
    super();
    this.open = false;
    this.title = "Edit Primitive";
    this.errorMessage = "";
    this.isSaving = false;
    this.embedded = false;
    this.existingPaths = [];
    this.relationshipModel = undefined;
    this.focusRelationships = false;
    this.labelError = "";
    this.valueError = "";
    this.hasSubmitted = false;
    this.touchedFields = createEmptyTouchedFields();
    this.model = createEmptyPrimitive("color");
  }

  override updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has("open") && this.open) {
      this.labelError = "";
      this.valueError = "";
      this.hasSubmitted = false;
      this.touchedFields = createEmptyTouchedFields();
    }
  }

  private onLabelInput(event: Event) {
    if (event.composedPath().some((node) => node instanceof HTMLElement && node.tagName === "UUI-INPUT-LOCK")) {
      return;
    }

    const element = event.currentTarget as HTMLInputElement | HTMLTextAreaElement;
    const nextModel = { ...this.model, label: element.value };
    nextModel.path = buildPrimitivePath(nextModel.label, nextModel.type);
    this.model = nextModel;
    this.updateFieldValidation("label");
  }

  private onTypeChange(event: UUISelectEvent) {
    if (this.isEditMode) {
      return;
    }

    const nextType = event.target.value as PrimitiveType;
    const nextModel = {
      ...this.model,
      type: nextType,
      path: buildPrimitivePath(this.model.label, nextType),
      value: getTypeDefaultValue(nextType, this.model),
      unit: getTypeDefaultUnit(nextType, this.model),
      shadow: getTypeDefaultShadow(nextType, this.model),
      border: getTypeDefaultBorder(nextType, this.model),
      typography: getTypeDefaultTypography(nextType, this.model)
    };

    this.model = nextModel;
    this.updateFieldValidation("label");
    this.updateFieldValidation("value");
  }

  private onInput(event: Event, field: keyof TokenEditorModel) {
    const element = event.target as HTMLInputElement | HTMLTextAreaElement;
    const nextValue = field === "value" && this.model.type === "fontWeight"
      ? sanitiseFontWeightInput(element.value)
      : element.value;
    const nextModel = { ...this.model, [field]: nextValue };

    this.model = nextModel;
    this.updateFieldValidation(field);
  }

  private onPickerInput(event: Event) {
    const element = event.target as HTMLInputElement;
    this.model = { ...this.model, value: element.value };
    this.updateFieldValidation("value");
  }

  private onFieldBlur(field: "label" | "value") {
    this.touchedFields = {
      ...this.touchedFields,
      [field]: true
    };
    this.validateField(field);
  }

  private validateField(field: keyof TokenEditorModel) {
    if (field === "label") {
      const validation = validatePrimitiveLabel(this.model.label, this.model.type);
      if (validation.errorMessage) {
        this.labelError = validation.errorMessage;
        return;
      }

      if (this.pathExists(validation.path)) {
        this.labelError = "A primitive with this alias already exists.";
        return;
      }

      this.labelError = "";
    }

    if (field === "value") {
      this.valueError = getPrimitiveValueError(this.model);
    }
  }

  private validateForm() {
    this.hasSubmitted = true;
    this.validateField("label");
    this.validateField("value");

    const firstInvalidId = this.labelError
      ? "primitive-label"
      : this.valueError
        ? "primitive-value"
        : "";

    if (firstInvalidId) {
      const element = this.renderRoot.querySelector<HTMLElement>(`#${firstInvalidId}`);
      element?.focus();
      return false;
    }

    return true;
  }

  private close() {
    if (this.isSaving) {
      return;
    }

    this.dispatchEvent(new CustomEvent("close-editor"));
  }

  private save() {
    const nextModel = {
      ...this.model,
      label: this.model.label.trim(),
      path: buildPrimitivePath(this.model.label, this.model.type),
      value: this.model.value.trim(),
      unit: this.model.unit?.trim(),
      shadow: this.model.shadow ? trimShadowValue(this.model.shadow) : undefined,
      border: this.model.border ? trimBorderValue(this.model.border) : undefined,
      typography: this.model.typography ? trimTypographyValue(this.model.typography) : undefined
    };

    this.model = nextModel;

    if (!this.validateForm()) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent<TokenEditorModel>("save-primitive", {
        detail: this.model
      }),
    );
  }

  private get isEditMode(): boolean {
    return !!this.model.originalPath?.trim();
  }

  private get typeOptions() {
    return [
      {
        name: "Color",
        value: "color",
        selected: this.model.type === "color"
      },
      {
        name: "Font Weight",
        value: "fontWeight",
        selected: this.model.type === "fontWeight"
      },
      {
        name: "Font Family",
        value: "fontFamily",
        selected: this.model.type === "fontFamily"
      },
      {
        name: "Number",
        value: "number",
        selected: this.model.type === "number"
      },
      {
        name: "Duration",
        value: "duration",
        selected: this.model.type === "duration"
      },
      {
        name: "Dimension",
        value: "dimension",
        selected: this.model.type === "dimension"
      },
      {
        name: "Shadow",
        value: "shadow",
        selected: this.model.type === "shadow"
      },
      {
        name: "Border",
        value: "border",
        selected: this.model.type === "border"
      },
      {
        name: "Typography",
        value: "typography",
        selected: this.model.type === "typography"
      }
    ];
  }

  private get fontWeightPresetValue(): string {
    return this.model.value.trim();
  }

  private onFontWeightPresetChange(event: UUISelectEvent) {
    const nextValue = event.target.value as string;
    if (!nextValue || nextValue === "__custom__") {
      return;
    }

    this.model = { ...this.model, value: nextValue };
    this.updateFieldValidation("value");
  }

  private onFontWeightBeforeInput(event: InputEvent) {
    if (!event.data) {
      return;
    }

    if (!/^\d+$/.test(event.data)) {
      event.preventDefault();
    }
  }

  private onFontWeightPaste(event: ClipboardEvent) {
    const pastedText = event.clipboardData?.getData("text") ?? "";
    if (pastedText && !/^\d+$/.test(pastedText.trim())) {
      event.preventDefault();
    }
  }

  private onNumberBeforeInput(event: InputEvent) {
    if (!event.data) {
      return;
    }

    if (!/^[0-9.\-]+$/.test(event.data)) {
      event.preventDefault();
    }
  }

  private onNumberPaste(event: ClipboardEvent) {
    const pastedText = event.clipboardData?.getData("text") ?? "";
    if (pastedText && !shouldAllowNumberPaste(pastedText)) {
      event.preventDefault();
    }
  }

  private onDurationBeforeInput(event: InputEvent) {
    if (!event.data) {
      return;
    }

    if (!/^[0-9.]+$/.test(event.data)) {
      event.preventDefault();
    }
  }

  private onDurationPaste(event: ClipboardEvent) {
    const pastedText = event.clipboardData?.getData("text") ?? "";
    if (pastedText && !shouldAllowDurationPaste(pastedText)) {
      event.preventDefault();
    }
  }

  private onDurationUnitChange(event: UUISelectEvent) {
    this.model = { ...this.model, unit: event.target.value as string };
    this.updateFieldValidation("value");
  }

  private onDimensionBeforeInput(event: InputEvent) {
    if (!event.data) {
      return;
    }

    if (!/^[0-9.]+$/.test(event.data)) {
      event.preventDefault();
    }
  }

  private onDimensionPaste(event: ClipboardEvent) {
    const pastedText = event.clipboardData?.getData("text") ?? "";
    if (pastedText && !shouldAllowDimensionPaste(pastedText)) {
      event.preventDefault();
    }
  }

  private onDimensionUnitChange(event: UUISelectEvent) {
    this.model = { ...this.model, unit: event.target.value as string };
    this.updateFieldValidation("value");
  }

  private onShadowNumberInput(key: keyof ShadowValueModel, event: Event) {
    const element = event.target as HTMLInputElement;
    this.model = {
      ...this.model,
      shadow: updateShadowPartValue(this.model.shadow, key, element.value)
    };
    this.updateFieldValidation("value");
  }

  private onShadowUnitChange(key: keyof ShadowValueModel, event: UUISelectEvent) {
    this.model = {
      ...this.model,
      shadow: updateShadowPartUnit(this.model.shadow, key, event.target.value as string)
    };
    this.updateFieldValidation("value");
  }

  private onShadowColorInput(event: Event) {
    const element = event.target as HTMLInputElement;
    this.model = {
      ...this.model,
      shadow: {
        ...(this.model.shadow ?? createDefaultShadowValue()),
        color: element.value
      }
    };
    this.updateFieldValidation("value");
  }

  private onBorderWidthInput(event: Event) {
    const element = event.target as HTMLInputElement;
    this.model = {
      ...this.model,
      border: {
        ...(this.model.border ?? createDefaultBorderValue()),
        width: {
          ...(this.model.border?.width ?? createDefaultBorderValue().width),
          value: element.value
        }
      }
    };
    this.updateFieldValidation("value");
  }

  private onBorderWidthUnitChange(event: UUISelectEvent) {
    this.model = {
      ...this.model,
      border: {
        ...(this.model.border ?? createDefaultBorderValue()),
        width: {
          ...(this.model.border?.width ?? createDefaultBorderValue().width),
          unit: event.target.value as string
        }
      }
    };
    this.updateFieldValidation("value");
  }

  private onBorderStyleChange(event: UUISelectEvent) {
    this.model = {
      ...this.model,
      border: {
        ...(this.model.border ?? createDefaultBorderValue()),
        style: event.target.value as BorderValueModel["style"]
      }
    };
    this.updateFieldValidation("value");
  }

  private onBorderColorInput(event: Event) {
    const element = event.target as HTMLInputElement;
    this.model = {
      ...this.model,
      border: {
        ...(this.model.border ?? createDefaultBorderValue()),
        color: element.value
      }
    };
    this.updateFieldValidation("value");
  }

  private onTypographyInput<K extends keyof TypographyValueModel>(key: K, value: TypographyValueModel[K]) {
    this.model = {
      ...this.model,
      typography: {
        ...(this.model.typography ?? createDefaultTypographyValue()),
        [key]: value
      }
    };
    this.updateFieldValidation("value");
  }

  private renderTypeField() {
    if (this.isEditMode) {
      return renderField({
        label: "Type",
        forId: "primitive-type",
        required: true,
        content: html`<uui-input id="primitive-type" .value=${getPrimitiveDisplayLabel(this.model.type)} disabled></uui-input>`
      });
    }

    return renderField({
      label: "Type",
      forId: "primitive-type",
      required: true,
      content: html`
        <uui-select
          id="primitive-type"
          label="Primitive type"
          .options=${this.typeOptions}
          @change=${(event: UUISelectEvent) => this.onTypeChange(event)}>
        </uui-select>
      `
    });
  }

  private renderColorValueField() {
    return renderColorPrimitiveValueField({
      value: this.model.value,
      error: this.valueError,
      onInput: (event: Event) => this.onInput(event, "value"),
      onPickerInput: (event: Event) => this.onPickerInput(event),
      onBlur: () => this.onFieldBlur("value")
    });
  }

  private renderFontWeightValueField() {
    return renderFontWeightPrimitiveValueField({
      value: this.model.value,
      error: this.valueError,
      onInput: (event: Event) => this.onInput(event, "value"),
      onPresetChange: (event: UUISelectEvent) => this.onFontWeightPresetChange(event),
      onBlur: () => this.onFieldBlur("value"),
      onBeforeInput: (event: InputEvent) => this.onFontWeightBeforeInput(event),
      onPaste: (event: ClipboardEvent) => this.onFontWeightPaste(event)
    });
  }

  private renderFontFamilyValueField() {
    return renderFontFamilyPrimitiveValueField({
      value: this.model.value,
      error: this.valueError,
      onInput: (event: Event) => this.onInput(event, "value"),
      onBlur: () => this.onFieldBlur("value")
    });
  }

  private renderNumberValueField() {
    return renderNumberPrimitiveValueField({
      value: this.model.value,
      error: this.valueError,
      onInput: (event: Event) => this.onInput(event, "value"),
      onBlur: () => this.onFieldBlur("value"),
      onBeforeInput: (event: InputEvent) => this.onNumberBeforeInput(event),
      onPaste: (event: ClipboardEvent) => this.onNumberPaste(event)
    });
  }

  private renderDurationValueField() {
    return renderDurationPrimitiveValueField({
      value: this.model.value,
      unit: this.model.unit ?? "ms",
      error: this.valueError,
      onInput: (event: Event) => this.onInput(event, "value"),
      onUnitChange: (event: UUISelectEvent) => this.onDurationUnitChange(event),
      onBlur: () => this.onFieldBlur("value"),
      onBeforeInput: (event: InputEvent) => this.onDurationBeforeInput(event),
      onPaste: (event: ClipboardEvent) => this.onDurationPaste(event)
    });
  }

  private renderDimensionValueField() {
    return renderDimensionPrimitiveValueField({
      value: this.model.value,
      unit: this.model.unit ?? "px",
      error: this.valueError,
      onInput: (event: Event) => this.onInput(event, "value"),
      onUnitChange: (event: UUISelectEvent) => this.onDimensionUnitChange(event),
      onBlur: () => this.onFieldBlur("value"),
      onBeforeInput: (event: InputEvent) => this.onDimensionBeforeInput(event),
      onPaste: (event: ClipboardEvent) => this.onDimensionPaste(event)
    });
  }

  private renderShadowValueField() {
    return renderShadowPrimitiveValueField({
      value: this.model.shadow ?? createDefaultShadowValue(),
      error: this.valueError,
      onNumberInput: (key, event) => this.onShadowNumberInput(key, event),
      onUnitChange: (key, event) => this.onShadowUnitChange(key, event),
      onColorInput: (event: Event) => this.onShadowColorInput(event),
      onColorPickerInput: (event: Event) => this.onShadowColorInput(event),
      onBlur: () => this.onFieldBlur("value")
    });
  }

  private renderBorderValueField() {
    return renderBorderPrimitiveValueField({
      value: this.model.border ?? createDefaultBorderValue(),
      error: this.valueError,
      onWidthInput: (event: Event) => this.onBorderWidthInput(event),
      onWidthUnitChange: (event: UUISelectEvent) => this.onBorderWidthUnitChange(event),
      onStyleChange: (event: UUISelectEvent) => this.onBorderStyleChange(event),
      onColorInput: (event: Event) => this.onBorderColorInput(event),
      onBlur: () => this.onFieldBlur("value")
    });
  }

  private renderTypographyValueField() {
    return renderTypographyPrimitiveValueField({
      value: this.model.typography ?? createDefaultTypographyValue(),
      error: this.valueError,
      onFontFamilyInput: (event: Event) => this.onTypographyInput("fontFamily", (event.target as HTMLInputElement).value),
      onFontSizeInput: (event: Event) => this.onTypographyInput("fontSize", {
        ...(this.model.typography?.fontSize ?? createDefaultTypographyValue().fontSize),
        value: (event.target as HTMLInputElement).value
      }),
      onFontSizeUnitChange: (event: UUISelectEvent) => this.onTypographyInput("fontSize", {
        ...(this.model.typography?.fontSize ?? createDefaultTypographyValue().fontSize),
        unit: event.target.value as string
      }),
      onFontStyleChange: (event: UUISelectEvent) => this.onTypographyInput("fontStyle", event.target.value as TypographyValueModel["fontStyle"]),
      onFontWeightInput: (event: Event) => this.onTypographyInput("fontWeight", (event.target as HTMLInputElement).value),
      onLetterSpacingInput: (event: Event) => this.onTypographyInput("letterSpacing", {
        ...(this.model.typography?.letterSpacing ?? createDefaultTypographyValue().letterSpacing),
        value: (event.target as HTMLInputElement).value
      }),
      onLetterSpacingUnitChange: (event: UUISelectEvent) => this.onTypographyInput("letterSpacing", {
        ...(this.model.typography?.letterSpacing ?? createDefaultTypographyValue().letterSpacing),
        unit: event.target.value as string
      }),
      onLineHeightInput: (event: Event) => this.onTypographyInput("lineHeight", (event.target as HTMLInputElement).value),
      onTextTransformChange: (event: UUISelectEvent) => this.onTypographyInput("textTransform", event.target.value as TypographyValueModel["textTransform"]),
      onBlur: () => this.onFieldBlur("value")
    });
  }

  private renderRelationshipSummary() {
    return html`
      <div class="relationship-stack">
        <div class="relationship-summary">
          <p class="relationship-summary__title">Value</p>
          <p class="relationship-summary__value">${this.getRelationshipValue()}</p>
        </div>
        <theme-token-relationships
          heading="Used by"
          .model=${this.relationshipModel}
          .interactive=${true}
          .autofocusSection=${this.focusRelationships}
          emptyMessage="No other tokens">
        </theme-token-relationships>
      </div>
    `;
  }

  render() {
    if (!this.open) {
      return html``;
    }

    const shellOptions = {
      title: this.title,
      errorMessage: this.errorMessage,
      isSaving: this.isSaving,
      onClose: () => this.close(),
      onSave: () => this.save(),
      body: html`
        ${this.renderTypeField()}
        ${renderPrimitiveNameField({
        label: "Alias",
        value: this.model.label,
        alias: getAliasPreview(this.model.path),
        error: this.labelError,
        onInput: (event: Event) => this.onLabelInput(event),
        onBlur: () => this.onFieldBlur("label")
      })}
        ${this.model.type === "fontWeight"
          ? this.renderFontWeightValueField()
          : this.model.type === "fontFamily"
            ? this.renderFontFamilyValueField()
            : this.model.type === "number"
              ? this.renderNumberValueField()
              : this.model.type === "duration"
                ? this.renderDurationValueField()
                : this.model.type === "dimension"
                  ? this.renderDimensionValueField()
                  : this.model.type === "shadow"
                    ? this.renderShadowValueField()
                    : this.model.type === "border"
                      ? this.renderBorderValueField()
                      : this.model.type === "typography"
                        ? this.renderTypographyValueField()
                        : this.renderColorValueField()}
        ${this.isEditMode
          ? this.renderRelationshipSummary()
          : html``}
      `
    };

    return this.embedded
      ? renderPrimitiveEditorPanel(shellOptions, true)
      : renderPrimitiveEditorShell(shellOptions);
  }

  private pathExists(path: string): boolean {
    if (!path) {
      return false;
    }

    const originalPath = this.model.originalPath?.trim().toLowerCase() ?? "";
    return this.existingPaths.some((existingPath) => {
      const normalisedPath = existingPath.trim().toLowerCase();
      return normalisedPath === path.toLowerCase() && normalisedPath !== originalPath;
    });
  }

  private updateFieldValidation(field: keyof TokenEditorModel) {
    if (!this.shouldShowFieldError(field)) {
      this.clearFieldError(field);
      return;
    }

    this.validateField(field);
  }

  private shouldShowFieldError(field: keyof TokenEditorModel): field is "label" | "value" {
    return (field === "label" || field === "value")
      && (this.hasSubmitted || this.touchedFields[field]);
  }

  private clearFieldError(field: keyof TokenEditorModel) {
    if (field === "label") {
      this.labelError = "";
    }

    if (field === "value") {
      this.valueError = "";
    }
  }

  private getRelationshipValue(): string {
    if (this.model.type === "shadow" && this.model.shadow) {
      return `${this.model.shadow.offsetX.value}${this.model.shadow.offsetX.unit} ${this.model.shadow.offsetY.value}${this.model.shadow.offsetY.unit} ${this.model.shadow.blur.value}${this.model.shadow.blur.unit} ${this.model.shadow.spread.value}${this.model.shadow.spread.unit} ${this.model.shadow.color}`.trim();
    }

    if (this.model.type === "border" && this.model.border) {
      return `${this.model.border.width.value}${this.model.border.width.unit} ${this.model.border.style} ${this.model.border.color}`.trim();
    }

    if (this.model.type === "typography" && this.model.typography) {
      return `${this.model.typography.fontFamily} · ${this.model.typography.fontSize.value}${this.model.typography.fontSize.unit} / ${this.model.typography.lineHeight} · ${this.model.typography.fontWeight}`.trim();
    }

    if ((this.model.type === "duration" || this.model.type === "dimension") && this.model.unit) {
      return `${this.model.value}${this.model.unit}`;
    }

    return this.model.value;
  }
}

customElements.define("theme-primitive-editor", PrimitiveEditorElement);

function getPrimitiveValueError(model: TokenEditorModel): string {
  if (model.type === "fontWeight") {
    return getFontWeightValueError(model.value);
  }

  if (model.type === "fontFamily") {
    return getFontFamilyValueError(model.value);
  }

  if (model.type === "number") {
    return getNumberValueError(model.value);
  }

  if (model.type === "duration") {
    return getDurationValueError(model.value, model.unit ?? "");
  }

  if (model.type === "dimension") {
    return getDimensionValueError(model.value, model.unit ?? "");
  }

  if (model.type === "shadow") {
    return getShadowValueError(model.shadow);
  }

  if (model.type === "border") {
    return getBorderValueError(model.border);
  }

  if (model.type === "typography") {
    return getTypographyValueError(model.typography);
  }

  return getColorValueError(model.value);
}

function getTypeDefaultValue(type: PrimitiveType, model: TokenEditorModel): string {
  const currentValue = model.value.trim();
  if (!currentValue) {
    return getDefaultPrimitiveValue(type);
  }

  if (model.type === type) {
    return model.value;
  }

  if (model.type === "color" && !isHexColour(currentValue)) {
    return getDefaultPrimitiveValue(type);
  }

  if (model.type === "fontWeight" && !isValidFontWeight(currentValue)) {
    return getDefaultPrimitiveValue(type);
  }

  if (model.type === "fontFamily" && !isValidFontFamily(currentValue)) {
    return getDefaultPrimitiveValue(type);
  }

  if (model.type === "number" && !isValidNumber(currentValue)) {
    return getDefaultPrimitiveValue(type);
  }

  if (model.type === "duration" && !isValidDuration(currentValue, model.unit ?? "")) {
    return getDefaultPrimitiveValue(type);
  }

  if (model.type === "dimension" && !isValidDimension(currentValue, model.unit ?? "")) {
    return getDefaultPrimitiveValue(type);
  }

  if (model.type === "shadow" && !isValidShadow(model.shadow)) {
    return getDefaultPrimitiveValue(type);
  }

  if (model.type === "border" && !isValidBorder(model.border)) {
    return getDefaultPrimitiveValue(type);
  }

  if (model.type === "typography" && !isValidTypography(model.typography)) {
    return getDefaultPrimitiveValue(type);
  }

  return getDefaultPrimitiveValue(type);
}

function getTypeDefaultUnit(type: PrimitiveType, model: TokenEditorModel): string {
  if (model.type === type) {
    return model.unit ?? "";
  }

  return getDefaultPrimitiveUnit(type);
}

function getTypeDefaultShadow(type: PrimitiveType, model: TokenEditorModel): ShadowValueModel | undefined {
  if (type !== "shadow") {
    return undefined;
  }

  return model.type === "shadow" && model.shadow
    ? trimShadowValue(model.shadow)
    : createDefaultShadowValue();
}

function getTypeDefaultBorder(type: PrimitiveType, model: TokenEditorModel): BorderValueModel | undefined {
  if (type !== "border") {
    return undefined;
  }

  return model.type === "border" && model.border
    ? trimBorderValue(model.border)
    : createDefaultBorderValue();
}

function getTypeDefaultTypography(type: PrimitiveType, model: TokenEditorModel): TypographyValueModel | undefined {
  if (type !== "typography") {
    return undefined;
  }

  return model.type === "typography" && model.typography
    ? trimTypographyValue(model.typography)
    : createDefaultTypographyValue();
}

function createEmptyTouchedFields(): Record<"label" | "value", boolean> {
  return {
    label: false,
    value: false
  };
}

function sanitiseFontWeightInput(value: string): string {
  return value.replace(/\D+/g, "");
}

function updateShadowPartValue(
  shadow: ShadowValueModel | undefined,
  key: keyof ShadowValueModel,
  nextValue: string,
): ShadowValueModel {
  const nextShadow = cloneShadowValue(shadow);
  if (key === "color") {
    nextShadow.color = nextValue;
    return nextShadow;
  }

  nextShadow[key] = {
    ...(nextShadow[key] as StructuredValueWithUnit),
    value: nextValue
  } as ShadowValueModel[typeof key];
  return nextShadow;
}

function updateShadowPartUnit(
  shadow: ShadowValueModel | undefined,
  key: keyof ShadowValueModel,
  nextUnit: string,
): ShadowValueModel {
  const nextShadow = cloneShadowValue(shadow);
  if (key === "color") {
    return nextShadow;
  }

  nextShadow[key] = {
    ...(nextShadow[key] as StructuredValueWithUnit),
    unit: nextUnit
  } as ShadowValueModel[typeof key];
  return nextShadow;
}

function trimShadowValue(shadow: ShadowValueModel): ShadowValueModel {
  return {
    offsetX: trimStructuredValue(shadow.offsetX),
    offsetY: trimStructuredValue(shadow.offsetY),
    blur: trimStructuredValue(shadow.blur),
    spread: trimStructuredValue(shadow.spread),
    color: shadow.color.trim()
  };
}

function trimStructuredValue(value: StructuredValueWithUnit): StructuredValueWithUnit {
  return {
    value: value.value.trim(),
    unit: value.unit.trim()
  };
}

function cloneShadowValue(shadow?: ShadowValueModel): ShadowValueModel {
  return trimShadowValue(shadow ?? createDefaultShadowValue());
}

function trimBorderValue(border: BorderValueModel): BorderValueModel {
  return {
    width: trimStructuredValue(border.width),
    style: border.style,
    color: border.color.trim()
  };
}

function trimTypographyValue(typography: TypographyValueModel): TypographyValueModel {
  return {
    fontFamily: typography.fontFamily.trim(),
    fontSize: trimStructuredValue(typography.fontSize),
    fontStyle: typography.fontStyle,
    fontWeight: typography.fontWeight.trim(),
    letterSpacing: trimStructuredValue(typography.letterSpacing),
    lineHeight: typography.lineHeight.trim(),
    textTransform: typography.textTransform
  };
}
