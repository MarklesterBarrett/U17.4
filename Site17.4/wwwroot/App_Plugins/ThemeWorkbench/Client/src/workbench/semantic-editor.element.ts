import { css, html, LitElement } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import "@umbraco-cms/backoffice/external/uui";
import type { SemanticTokenEditorModel, TokenRelationshipModel, UnifiedTokenListItem } from "../shared/token-types";
import { buildSemanticPath, getSemanticAliasPreview, validateSemanticLabel } from "../shared/semantic-alias";
import { primitiveEditorShellStyles, renderPrimitiveEditorPanel, renderPrimitiveEditorShell } from "../foundation/primitive-editor-shell";
import { primitiveFieldStyles, renderField } from "../foundation/primitive-field";
import { primitiveNameFieldStyles, renderPrimitiveNameField } from "../foundation/primitive-name-field";
import { primitivePreviewStyles } from "../foundation/primitive-preview/primitive-preview.shared";
import { getTokenValueSummary, renderTokenPreview } from "../shared/token-preview-presenter";
import { renderColorPreview } from "../foundation/primitive-preview/color-preview";
import { renderBorderPreview } from "../foundation/primitive-preview/border-preview";
import { renderDimensionPreview } from "../foundation/primitive-preview/dimension-preview";
import { renderFontFamilyPreview } from "../foundation/primitive-preview/font-family-preview";
import { renderFontWeightPreview } from "../foundation/primitive-preview/font-weight-preview";
import { renderNumberPreview } from "../foundation/primitive-preview/number-preview";
import { renderShadowPreview } from "../foundation/primitive-preview/shadow-preview";
import { buildFontFamilyPreviewStyle } from "../foundation/primitive-types/font-family-primitive-editor";
import { buildTypographyPreviewStyle } from "../foundation/primitive-types/typography-primitive-editor";
import "../foundation/token-relationships.element";

export class SemanticEditorElement extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    title: { type: String },
    model: { attribute: false },
    sourceItems: { attribute: false },
    existingPaths: { attribute: false },
    errorMessage: { type: String },
    isSaving: { type: Boolean },
    embedded: { type: Boolean },
    relationshipModel: { attribute: false },
    focusRelationships: { type: Boolean },
    labelError: { state: true },
    sourceError: { state: true },
    hasSubmitted: { state: true },
    touchedFields: { state: true },
    sourceMenuOpen: { state: true },
    sourceMenuFocusIndex: { state: true }
  };

  static styles = [
    primitiveEditorShellStyles,
    primitiveFieldStyles,
    primitiveNameFieldStyles,
    primitivePreviewStyles,
    css`
      :host {
        --theme-workbench-text-color: var(--theme-workbench-text-color, #1b264f);
        --theme-workbench-text-muted: var(--theme-workbench-text-muted, #5f6876);
        --theme-workbench-border-color: var(--theme-workbench-border-color, #d8d7d9);
        --theme-workbench-border-soft: var(--theme-workbench-border-soft, #eceef2);
        --theme-workbench-border-hover: var(--theme-workbench-border-hover, #c9d2df);
        --theme-workbench-surface-color: var(--theme-workbench-surface-color, #fff);
        --theme-workbench-surface-subtle: var(--theme-workbench-surface-subtle, #f6f7f9);
        --theme-workbench-surface-hover: var(--theme-workbench-surface-hover, #fbfcfd);
        --theme-workbench-shadow-soft: 0 8px 20px rgba(23, 32, 51, 0.08);
      }

      .label-input {
        width: 100%;
      }

      .semantic-source-select {
        position: relative;
        width: 100%;
        min-width: 0;
      }

      .semantic-source-select__button {
        display: inline-flex;
        width: 100%;
        min-width: 0;
        min-height: var(--uui-select-height, var(--uui-size-11, 33px));
        align-items: center;
        gap: 0.75rem;
        padding:
          var(--uui-select-padding-y, var(--uui-size-1, 3px))
          var(--uui-select-padding-x, var(--uui-size-2, 6px));
        border: 1px solid var(--uui-select-border-color, var(--uui-color-border, #d8d7d9));
        border-radius: var(--uui-border-radius, 3px);
        background-color: var(--uui-select-background-color, var(--uui-color-surface, #fff));
        color: var(--uui-select-text-color, var(--uui-color-text, var(--theme-workbench-text-color)));
        font-family: inherit;
        font-size: var(--uui-select-font-size, inherit);
        line-height: 1.2;
        text-align: left;
        cursor: pointer;
        box-sizing: border-box;
        transition: all 150ms ease;
      }

      .semantic-source-select__button[disabled] {
        cursor: default;
        opacity: 0.65;
      }

      .semantic-source-select__button:hover:not([disabled]) {
        border-color: var(--uui-color-border-emphasis, var(--theme-workbench-border-hover));
        background: var(--theme-workbench-surface-hover);
      }

      .semantic-source-select__button:focus-visible,
      .semantic-source-select__option:focus-visible {
        outline: 2px solid var(--uui-color-interactive-emphasis, #2152a3);
        outline-offset: 2px;
      }

      .semantic-source-select__button[aria-expanded="true"] {
        border-color: var(--uui-color-border-emphasis, var(--theme-workbench-border-hover));
      }

      .semantic-source-select__menu {
        position: absolute;
        top: calc(100% + 0.35rem);
        left: 0;
        right: 0;
        z-index: 1000;
        max-width: 100%;
        max-height: 16rem;
        overflow-y: auto;
        padding: 0.35rem;
        border: 1px solid var(--theme-workbench-border-color);
        border-radius: 0.375rem;
        background: #fff;
        box-shadow: var(--uui-shadow-depth-3, var(--theme-workbench-shadow-soft));
        box-sizing: border-box;
      }

      .semantic-source-select__option {
        width: 100%;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.5rem 0.625rem;
        border: 0;
        border-radius: 0.25rem;
        background: transparent;
        color: var(--theme-workbench-text-color);
        font: inherit;
        text-align: left;
        cursor: pointer;
      }

      .semantic-source-select__option:hover,
      .semantic-source-select__option:focus-visible {
        background: var(--theme-workbench-surface-subtle);
      }

      .semantic-source-select__option[aria-selected="true"] {
        background: var(--theme-workbench-surface-subtle);
      }

      .semantic-source-select__preview {
        --theme-workbench-preview-size: 36px;
        --theme-workbench-preview-expanded-size: var(--theme-workbench-preview-inner-size);
        --theme-workbench-preview-sample-size: 1.15rem;
        flex: 0 0 auto;
        width: 42px;
        height: 42px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .semantic-source-select__preview .primitive-preview--dimension {
        width: var(--theme-workbench-preview-expanded-size);
        flex-basis: var(--theme-workbench-preview-expanded-size);
      }

      .semantic-source-select__content {
        min-width: 0;
        flex: 1 1 auto;
        display: grid;
        gap: 0.1rem;
      }

      .semantic-source-select__name,
      .semantic-source-select__value {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .semantic-source-select__name {
        color: var(--theme-workbench-text-color);
        font-size: 0.94rem;
        line-height: 1.3;
      }

      .semantic-source-select__value,
      .semantic-source-select__value {
        color: var(--theme-workbench-text-muted);
        font-size: 0.625rem;
        line-height: 1.2;
      }

      .semantic-source-select__chevron {
        width: 1rem;
        height: 1rem;
        flex: 0 0 auto;
        color: var(--theme-workbench-text-muted);
      }

      .semantic-source-select__chevron svg {
        width: 100%;
        height: 100%;
        display: block;
        transition: transform 120ms ease;
      }

      .semantic-source-select__button[aria-expanded="true"] .semantic-source-select__chevron svg {
        transform: rotate(180deg);
      }

      .relationship-stack {
        display: grid;
        gap: 1rem;
        padding-top: 1rem;
        border-top: 1px solid var(--theme-workbench-border-soft);
      }

      .preview-field {
        display: flex;
        align-items: center;
        min-height: 4.5rem;
      }

      .preview-field--stack {
        display: grid;
        justify-items: start;
        width: 100%;
        min-height: 0;
      }

      .preview-copy {
        margin: 0;
        color: var(--theme-workbench-text-color);
        font-size: 0.95rem;
        line-height: 1.45;
        overflow-wrap: anywhere;
      }

      .preview-copy--font-family {
        font-size: 1.5rem;
        line-height: 1;
      }

      .preview-copy--typography {
        width: 100%;
        max-width: 28rem;
      }

      .relationship-summary {
        display: grid;
        gap: 0.35rem;
      }

      .relationship-summary__title {
        margin: 0;
        font-size: 0.88rem;
        font-weight: 700;
        color: var(--theme-workbench-text-color);
      }

      .relationship-summary__value {
        margin: 0;
        color: var(--theme-workbench-text-muted);
        line-height: 1.5;
        overflow-wrap: anywhere;
      }

      .relationship-summary__arrow {
        color: var(--theme-workbench-text-muted);
      }
    `
  ];

  declare open: boolean;
  declare title: string;
  declare model: SemanticTokenEditorModel;
  declare sourceItems: UnifiedTokenListItem[];
  declare existingPaths: string[];
  declare errorMessage: string;
  declare isSaving: boolean;
  declare embedded: boolean;
  declare relationshipModel?: TokenRelationshipModel;
  declare focusRelationships: boolean;
  declare labelError: string;
  declare sourceError: string;
  declare hasSubmitted: boolean;
  declare touchedFields: Record<"label" | "source", boolean>;
  declare sourceMenuOpen: boolean;
  declare sourceMenuFocusIndex: number;

  constructor() {
    super();
    this.open = false;
    this.title = "Add Semantic Token";
    this.model = createEmptySemanticToken();
    this.sourceItems = [];
    this.existingPaths = [];
    this.errorMessage = "";
    this.isSaving = false;
    this.embedded = false;
    this.relationshipModel = undefined;
    this.focusRelationships = false;
    this.labelError = "";
    this.sourceError = "";
    this.hasSubmitted = false;
    this.touchedFields = createEmptyTouchedFields();
    this.sourceMenuOpen = false;
    this.sourceMenuFocusIndex = -1;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("pointerdown", this.onDocumentPointerDown);
  }

  override disconnectedCallback(): void {
    document.removeEventListener("pointerdown", this.onDocumentPointerDown);
    super.disconnectedCallback();
  }

  override updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has("open") && this.open) {
      this.labelError = "";
      this.sourceError = "";
      this.hasSubmitted = false;
      this.touchedFields = createEmptyTouchedFields();
      this.closeSourceMenu();
    }

    if (changedProperties.has("sourceMenuOpen") && this.sourceMenuOpen) {
      this.updateComplete.then(() => this.focusSourceOption(this.sourceMenuFocusIndex >= 0 ? this.sourceMenuFocusIndex : 0));
    }
  }

  private get isEditMode(): boolean {
    return !!this.model.originalPath?.trim();
  }

  private get availableSources(): UnifiedTokenListItem[] {
    return this.sourceItems
      .filter((item) => item.kind === "primitive")
      .filter((item) => item.tokenType === this.model.type)
      .sort((left, right) => left.path.localeCompare(right.path, undefined, { sensitivity: "base", numeric: true }));
  }

  private get selectedSource(): UnifiedTokenListItem | undefined {
    return this.availableSources.find((item) => item.path === this.model.sourcePath);
  }

  private get typeOptions() {
    return [
      option("Color", "color", this.model.type),
      option("Dimension", "dimension", this.model.type),
      option("Number", "number", this.model.type),
      option("Duration", "duration", this.model.type),
      option("Font Family", "fontFamily", this.model.type),
      option("Font Weight", "fontWeight", this.model.type),
      option("Shadow", "shadow", this.model.type),
      option("Border", "border", this.model.type),
      option("Typography", "typography", this.model.type)
    ];
  }

  private onTypeChange(event: UUISelectEvent) {
    const nextType = event.target.value as SemanticTokenEditorModel["type"];
    const compatibleSources = this.sourceItems
      .filter((item) => item.kind === "primitive")
      .filter((item) => item.tokenType === nextType);
    const nextSourcePath = compatibleSources.some((item) => item.path === this.model.sourcePath)
      ? this.model.sourcePath
      : "";

    this.model = {
      ...this.model,
      type: nextType,
      sourcePath: nextSourcePath
    };

    this.closeSourceMenu();
    this.updateFieldValidation("source");
  }

  private onLabelInput(event: Event) {
    const element = event.currentTarget as HTMLInputElement | HTMLTextAreaElement;
    this.model = {
      ...this.model,
      label: element.value,
      path: buildSemanticPath(element.value)
    };
    this.updateFieldValidation("label");
  }

  private onSourceTriggerClick() {
    if (this.availableSources.length === 0) {
      return;
    }

    if (this.sourceMenuOpen) {
      this.closeSourceMenu();
      return;
    }

    this.openSourceMenu(this.getSelectedSourceIndex());
  }

  private onSourceTriggerKeyDown(event: KeyboardEvent) {
    if (this.availableSources.length === 0) {
      return;
    }

    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.openSourceMenu(this.getSelectedSourceIndex());
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      this.openSourceMenu(this.availableSources.length - 1);
    }
  }

  private onSourceListKeyDown(event: KeyboardEvent) {
    if (!this.sourceMenuOpen) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      this.closeSourceMenu();
      this.focusSourceButton();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      this.moveSourceFocus(1);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      this.moveSourceFocus(-1);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      this.focusSourceOption(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      this.focusSourceOption(this.availableSources.length - 1);
    }
  }

  private onSourceOptionClick(item: UnifiedTokenListItem) {
    this.selectSource(item.path);
  }

  private onSourceFieldFocusOut(event: FocusEvent) {
    const nextTarget = event.relatedTarget;
    if (nextTarget instanceof Node && this.renderRoot.contains(nextTarget)) {
      return;
    }

    this.closeSourceMenu();
    this.onFieldBlur("source");
  }

  private onFieldBlur(field: "label" | "source") {
    this.touchedFields = {
      ...this.touchedFields,
      [field]: true
    };
    this.validateField(field);
  }

  private validateField(field: "label" | "source") {
    if (field === "label") {
      const validation = validateSemanticLabel(this.model.label);
      if (validation.errorMessage) {
        this.labelError = validation.errorMessage;
        return;
      }

      if (this.pathExists(validation.path)) {
        this.labelError = "A semantic token with this alias already exists.";
        return;
      }

      this.labelError = "";
      return;
    }

    if (!this.model.sourcePath) {
      this.sourceError = "Select a value token.";
      return;
    }

    const source = this.availableSources.find((item) => item.path === this.model.sourcePath);
    this.sourceError = source ? "" : "Selected value token does not match the semantic type.";
  }

  private validateForm() {
    this.hasSubmitted = true;
    this.validateField("label");
    this.validateField("source");

    const firstInvalidId = this.labelError
      ? "primitive-label"
      : this.sourceError
        ? "semantic-source"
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

    this.closeSourceMenu();
    this.dispatchEvent(new CustomEvent("close-editor"));
  }

  private save() {
    const nextModel = {
      ...this.model,
      label: this.model.label.trim(),
      path: buildSemanticPath(this.model.label),
      sourcePath: this.model.sourcePath.trim()
    };

    this.model = nextModel;
    if (!this.validateForm()) {
      return;
    }

    this.dispatchEvent(new CustomEvent<SemanticTokenEditorModel>("save-semantic", { detail: this.model }));
  }

  private renderTypeField() {
    return renderField({
      label: "Type",
      forId: "semantic-type",
      required: true,
      content: html`
        <uui-select
          id="semantic-type"
          label="Semantic token type"
          .options=${this.typeOptions}
          ?disabled=${this.isEditMode}
          @change=${(event: UUISelectEvent) => this.onTypeChange(event)}>
        </uui-select>
      `
    });
  }

  private renderSourceField() {
    return renderField({
      label: "Value",
      labelId: "semantic-source-label",
      forId: "semantic-source",
      required: true,
      error: this.sourceError,
      content: html`
        <div class="semantic-source-select" @focusout=${(event: FocusEvent) => this.onSourceFieldFocusOut(event)}>
          <button
            id="semantic-source"
            class="semantic-source-select__button"
            type="button"
            aria-label="Value"
            aria-labelledby=${this.selectedSource ? "semantic-source-label semantic-source-selection" : "semantic-source-label"}
            aria-describedby="semantic-source-error"
            aria-haspopup="listbox"
            aria-expanded=${this.sourceMenuOpen ? "true" : "false"}
            aria-controls="semantic-source-listbox"
            aria-invalid=${this.sourceError ? "true" : "false"}
            ?disabled=${this.availableSources.length === 0}
            @click=${() => this.onSourceTriggerClick()}
            @keydown=${(event: KeyboardEvent) => this.onSourceTriggerKeyDown(event)}>
            ${this.selectedSource
              ? this.renderSourceOptionContent(this.selectedSource, "semantic-source-selection")
              : html`<span id="semantic-source-selection" class="semantic-source-select__content" aria-hidden="true"></span>`}
            <span class="semantic-source-select__chevron" aria-hidden="true">${renderChevronIcon()}</span>
          </button>
          ${this.sourceMenuOpen
            ? html`
                <div
                  id="semantic-source-listbox"
                  class="semantic-source-select__menu"
                  role="listbox"
                  aria-labelledby="semantic-source-label"
                  @keydown=${(event: KeyboardEvent) => this.onSourceListKeyDown(event)}>
                  ${this.availableSources.map((item, index) => html`
                    <button
                      id=${`semantic-source-option-${index}`}
                      class="semantic-source-select__option"
                      type="button"
                      role="option"
                      aria-selected=${this.model.sourcePath === item.path ? "true" : "false"}
                      tabindex=${this.sourceMenuFocusIndex === index ? "0" : "-1"}
                      @click=${() => this.onSourceOptionClick(item)}>
                      ${this.renderSourceOptionContent(item)}
                    </button>
                  `)}
                </div>
              `
            : html``}
        </div>
      `
    });
  }

  private renderSourceOptionContent(item: UnifiedTokenListItem, contentId?: string) {
    return html`
      <span class="semantic-source-select__preview" aria-hidden="true">${renderTokenPreview(item)}</span>
      <span id=${contentId ?? ""} class="semantic-source-select__content">
        <span class="semantic-source-select__name">${item.path}</span>
        <span class="semantic-source-select__value">${getTokenValueSummary(item)}</span>
      </span>
    `;
  }

  private renderNameField() {
    return renderPrimitiveNameField({
      label: "semantic",
      value: this.model.label,
      alias: getSemanticAliasPreview(this.model.path),
      error: this.labelError,
      onInput: (event: Event) => this.onLabelInput(event),
      onBlur: () => this.onFieldBlur("label")
    });
  }

  private renderPreviewField() {
    return renderField({
      label: "Preview",
      forId: "semantic-preview",
      content: html`
        <div id="semantic-preview" class=${this.selectedSource?.tokenType === "fontFamily" || this.selectedSource?.tokenType === "typography"
          ? "preview-field preview-field--stack"
          : "preview-field"}>
          ${this.renderSelectedSourcePreview()}
        </div>
      `
    });
  }

  private renderSelectedSourcePreview() {
    const source = this.selectedSource;
    const primitive = source?.primitive;

    if (!source || !primitive) {
      return html``;
    }

    if (primitive.type === "color") {
      return renderColorPreview(primitive.value, { size: "large" });
    }

    if (primitive.type === "fontWeight") {
      return renderFontWeightPreview(primitive.value, { size: "large" });
    }

    if (primitive.type === "fontFamily") {
      return html`
        <p class="preview-copy preview-copy--font-family" style=${buildFontFamilyPreviewStyle(primitive.value)}>
          A Quick brown fox jumps over the lazy dog
        </p>
      `;
    }

    if (primitive.type === "number") {
      return renderNumberPreview(primitive.value, { size: "large" });
    }

    if (primitive.type === "dimension") {
      return renderDimensionPreview({
        layout: "full",
        value: primitive.value,
        unit: primitive.unit ?? "px"
      });
    }

    if (primitive.type === "shadow") {
      return renderShadowPreview(primitive.shadow, { size: "large" });
    }

    if (primitive.type === "border") {
      return renderBorderPreview(primitive.border, undefined, { fill: true });
    }

    if (primitive.type === "typography") {
      return html`
        <p class="preview-copy preview-copy--typography" style=${buildTypographyPreviewStyle(primitive.typography)}>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis laoreet iaculis sodales.
        </p>
      `;
    }

    return html`
      <span class="semantic-source-select__preview" aria-hidden="true">${renderTokenPreview(source)}</span>
    `;
  }

  private renderRelationshipSummary() {
    return html`
      <div class="relationship-stack">
        <div class="relationship-summary">
          <p class="relationship-summary__title">Value</p>
          <p class="relationship-summary__value">
            <span class="relationship-summary__arrow">→</span>
            ${this.model.sourcePath}
          </p>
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
        ${this.renderNameField()}
        ${this.renderSourceField()}
        ${this.renderPreviewField()}
        ${this.isEditMode ? this.renderRelationshipSummary() : html``}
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
      const normalizedPath = existingPath.trim().toLowerCase();
      return normalizedPath === path.toLowerCase() && normalizedPath !== originalPath;
    });
  }

  private updateFieldValidation(field: "label" | "source") {
    if (!this.shouldShowFieldError(field)) {
      this.clearFieldError(field);
      return;
    }

    this.validateField(field);
  }

  private shouldShowFieldError(field: "label" | "source") {
    return this.hasSubmitted || this.touchedFields[field];
  }

  private clearFieldError(field: "label" | "source") {
    if (field === "label") {
      this.labelError = "";
      return;
    }

    this.sourceError = "";
  }

  private selectSource(path: string) {
    this.model = {
      ...this.model,
      sourcePath: path
    };

    this.closeSourceMenu();
    this.updateFieldValidation("source");
    this.focusSourceButton();
  }

  private openSourceMenu(focusIndex: number) {
    if (this.availableSources.length === 0) {
      return;
    }

    this.sourceMenuOpen = true;
    this.sourceMenuFocusIndex = Math.max(0, Math.min(focusIndex, this.availableSources.length - 1));
  }

  private closeSourceMenu() {
    this.sourceMenuOpen = false;
    this.sourceMenuFocusIndex = -1;
  }

  private moveSourceFocus(delta: number) {
    const itemCount = this.availableSources.length;
    if (itemCount === 0) {
      return;
    }

    const nextIndex = this.sourceMenuFocusIndex < 0
      ? 0
      : (this.sourceMenuFocusIndex + delta + itemCount) % itemCount;
    this.focusSourceOption(nextIndex);
  }

  private focusSourceOption(index: number) {
    this.sourceMenuFocusIndex = index;
    const options = this.getSourceOptionElements();
    options[index]?.focus();
  }

  private focusSourceButton() {
    this.renderRoot.querySelector<HTMLElement>("#semantic-source")?.focus();
  }

  private getSelectedSourceIndex(): number {
    const index = this.availableSources.findIndex((item) => item.path === this.model.sourcePath);
    return index >= 0 ? index : 0;
  }

  private getSourceOptionElements(): HTMLButtonElement[] {
    return Array.from(this.renderRoot.querySelectorAll<HTMLButtonElement>(".semantic-source-select__option[role='option']"));
  }

  private onDocumentPointerDown = (event: PointerEvent) => {
    if (!this.sourceMenuOpen) {
      return;
    }

    const path = event.composedPath();
    const clickedInside = path.some((node) => node === this || (node instanceof Element && !!node.closest?.(".semantic-source-select")));
    if (!clickedInside) {
      this.closeSourceMenu();
    }
  };
}

customElements.define("theme-semantic-editor", SemanticEditorElement);

function option(name: string, value: SemanticTokenEditorModel["type"], selectedType: SemanticTokenEditorModel["type"]) {
  return {
    name,
    value,
    selected: selectedType === value
  };
}

function createEmptySemanticToken(): SemanticTokenEditorModel {
  return {
    type: "color",
    label: "",
    path: "",
    originalPath: "",
    sourcePath: ""
  };
}

function createEmptyTouchedFields(): Record<"label" | "source", boolean> {
  return {
    label: false,
    source: false
  };
}

function renderChevronIcon() {
  return html`
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
      <path d="M3 4.5 6 7.5 9 4.5"></path>
    </svg>
  `;
}
