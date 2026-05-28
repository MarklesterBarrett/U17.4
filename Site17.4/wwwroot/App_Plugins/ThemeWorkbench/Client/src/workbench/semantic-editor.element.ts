import { css, html, LitElement } from "@umbraco-cms/backoffice/external/lit";
import type { UUISelectEvent } from "@umbraco-cms/backoffice/external/uui";
import "@umbraco-cms/backoffice/external/uui";
import type { SemanticTokenEditorModel, TokenRelationshipModel, UnifiedTokenListItem } from "../shared/token-types";
import { buildSemanticPath, getSemanticAliasPreview, validateSemanticLabel } from "../shared/semantic-alias";
import { primitiveEditorShellStyles, renderPrimitiveEditorPanel, renderPrimitiveEditorShell } from "../foundation/primitive-editor-shell";
import { primitiveFieldStyles, renderField } from "../foundation/primitive-field";
import { primitiveNameFieldStyles } from "../foundation/primitive-name-field";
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
    touchedFields: { state: true }
  };

  static styles = [
    primitiveEditorShellStyles,
    primitiveFieldStyles,
    primitiveNameFieldStyles,
    css`
      .label-input,
      .source-select {
        width: 100%;
      }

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

      .relationship-summary__arrow {
        color: #5f6876;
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
  }

  override updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has("open") && this.open) {
      this.labelError = "";
      this.sourceError = "";
      this.hasSubmitted = false;
      this.touchedFields = createEmptyTouchedFields();
    }
  }

  private get isEditMode(): boolean {
    return !!this.model.originalPath?.trim();
  }

  private get availableSources(): UnifiedTokenListItem[] {
    const currentPath = this.model.originalPath?.trim();

    return this.sourceItems
      .filter((item) => item.tokenType === this.model.type)
      .filter((item) => !currentPath || item.path !== currentPath)
      .sort((left, right) => {
        if (left.kind !== right.kind) {
          return left.kind === "primitive" ? -1 : 1;
        }

        return left.path.localeCompare(right.path, undefined, { sensitivity: "base", numeric: true });
      });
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

  private get sourceOptions() {
    return [
      { name: "Select a source token", value: "", selected: !this.model.sourcePath },
      ...this.availableSources.map((item) => ({
        name: `${item.kind === "primitive" ? "Primitive" : "Semantic"} · ${item.path}`,
        value: item.path,
        selected: this.model.sourcePath === item.path
      }))
    ];
  }

  private onTypeChange(event: UUISelectEvent) {
    const nextType = event.target.value as SemanticTokenEditorModel["type"];
    const compatibleSources = this.sourceItems.filter((item) => item.tokenType === nextType);
    const nextSourcePath = compatibleSources.some((item) => item.path === this.model.sourcePath)
      ? this.model.sourcePath
      : "";

    this.model = {
      ...this.model,
      type: nextType,
      sourcePath: nextSourcePath
    };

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

  private onSourceChange(event: UUISelectEvent) {
    this.model = {
      ...this.model,
      sourcePath: event.target.value as string
    };
    this.updateFieldValidation("source");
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
      this.sourceError = "Select a source token.";
      return;
    }

    const source = this.availableSources.find((item) => item.path === this.model.sourcePath);
    this.sourceError = source ? "" : "Selected source token does not match the semantic type.";
  }

  private validateForm() {
    this.hasSubmitted = true;
    this.validateField("label");
    this.validateField("source");

    const firstInvalidId = this.labelError
      ? "semantic-label"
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
      label: "Source token",
      forId: "semantic-source",
      required: true,
      helpText: "Choose the token that provides the value. Semantic naming adds the meaning.",
      error: this.sourceError,
      content: html`
        <uui-select
          id="semantic-source"
          class="source-select"
          label="Source token"
          aria-invalid=${this.sourceError ? "true" : "false"}
          aria-describedby="semantic-source-error"
          .options=${this.sourceOptions}
          @change=${(event: UUISelectEvent) => this.onSourceChange(event)}
          @focusout=${() => this.onFieldBlur("source")}>
        </uui-select>
      `
    });
  }

  private renderNameField() {
    return renderField({
      label: "Name",
      forId: "semantic-label",
      required: true,
      helpText: "Use dot-separated semantic meaning, for example surface.brand or text.default.",
      error: this.labelError,
      content: html`
        <uui-input
          class="label-input"
          id="semantic-label"
          .value=${this.model.label}
          aria-required="true"
          aria-invalid=${this.labelError ? "true" : "false"}
          aria-describedby="semantic-label-error"
          @input=${(event: Event) => this.onLabelInput(event)}
          @focusout=${() => this.onFieldBlur("label")}>
          <uui-input-lock
            slot="append"
            name="path"
            label="semantic"
            .value=${getSemanticAliasPreview(this.model.path)}
            auto-width
            locked
            readonly>
          </uui-input-lock>
        </uui-input>
      `
    });
  }

  private renderRelationshipSummary() {
    return html`
      <div class="relationship-stack">
        <div class="relationship-summary">
          <p class="relationship-summary__title">Value</p>
          <p class="relationship-summary__value">
            <span class="relationship-summary__arrow">→</span>
            ${this.model.sourcePath || "No source token selected"}
          </p>
        </div>
        <theme-token-relationships
          heading="Used by"
          .model=${this.relationshipModel}
          .interactive=${true}
          .autofocusSection=${this.focusRelationships}
          emptyMessage="No semantic tokens use this token yet.">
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
        ${this.renderSourceField()}
        ${this.renderNameField()}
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
