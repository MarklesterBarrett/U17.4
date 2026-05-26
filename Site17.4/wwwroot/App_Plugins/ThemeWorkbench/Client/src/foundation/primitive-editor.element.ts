import { css, html, LitElement } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import "@umbraco-cms/backoffice/external/uui";
import type { PrimitiveType, TokenEditorModel } from "../shared/token-types";
import {
  buildPrimitivePath,
  getAliasPreview,
  getPrimitiveDisplayLabel,
  validatePrimitiveLabel
} from "../shared/primitive-alias";
import { primitiveFieldStyles, renderField } from "./primitive-field";
import { renderPrimitiveNameField, primitiveNameFieldStyles } from "./primitive-name-field";
import { primitiveEditorShellStyles, renderPrimitiveEditorShell } from "./primitive-editor-shell";
import { createEmptyPrimitive, getDefaultPrimitiveUnit, getDefaultPrimitiveValue } from "../shared/token-document";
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
import "./token-relationships.element";
import type { TokenRelationshipModel } from "../shared/token-types";

export class PrimitiveEditorElement extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    title: { type: String },
    model: { attribute: false },
    existingPaths: { attribute: false },
    errorMessage: { type: String },
    isSaving: { type: Boolean },
    relationshipModel: { attribute: false },
    labelError: { state: true },
    valueError: { state: true },
    hasSubmitted: { state: true },
    touchedFields: { state: true }
  };

  static styles = [
    primitiveEditorShellStyles,
    primitiveFieldStyles,
    primitiveNameFieldStyles,
    colorPrimitiveEditorStyles,
    fontWeightPrimitiveEditorStyles,
    fontFamilyPrimitiveEditorStyles,
    numberPrimitiveEditorStyles,
    durationPrimitiveEditorStyles,
    dimensionPrimitiveEditorStyles,
    css``
  ];

  declare open: boolean;
  declare title: string;
  declare model: TokenEditorModel;
  declare errorMessage: string;
  declare isSaving: boolean;
  declare existingPaths: string[];
  declare relationshipModel?: TokenRelationshipModel;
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
    this.existingPaths = [];
    this.relationshipModel = undefined;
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
      unit: getTypeDefaultUnit(nextType, this.model)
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
      unit: this.model.unit?.trim()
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

  render() {
    if (!this.open) {
      return html``;
    }

    return renderPrimitiveEditorShell({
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
                : this.renderColorValueField()}
        ${this.isEditMode
          ? html`
              <theme-token-relationships
                heading="Relationships"
                .model=${this.relationshipModel}
                emptyMessage="No references found.">
              </theme-token-relationships>
            `
          : html``}
      `
    });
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

  return getDefaultPrimitiveValue(type);
}

function getTypeDefaultUnit(type: PrimitiveType, model: TokenEditorModel): string {
  if (model.type === type) {
    return model.unit ?? "";
  }

  return getDefaultPrimitiveUnit(type);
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
