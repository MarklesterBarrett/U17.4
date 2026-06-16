import { css, html, LitElement, nothing } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { UMB_MODAL_MANAGER_CONTEXT, type UmbModalContext } from "@umbraco-cms/backoffice/modal";
import "../foundation/primitive-editor.element";
import "./semantic-editor.element";
import { buildTokenRelationshipModel } from "../shared/token-relationship-model";
import { tokenApiClient } from "../shared/token-api-client";
import type {
  SemanticTokenEditorModel,
  SemanticTokenItem,
  ThemeWorkbenchState,
  TokenEditorModel,
  TokenListItem,
  UnifiedTokenListItem
} from "../shared/token-types";
import { THEME_WORKBENCH_TOKEN_EDITOR_MODAL, type ThemeWorkbenchTokenEditorModalData, type ThemeWorkbenchTokenEditorModalValue } from "./token-editor-modal.token";

export class ThemeWorkbenchTokenEditorModalElement extends UmbLitElement {
  static properties = {
    modalContext: { attribute: false },
    state: { attribute: false },
    isLoading: { type: Boolean },
    loadErrorMessage: { type: String },
    editorErrorMessage: { type: String },
    isSaving: { type: Boolean }
  };

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      height: 100%;
      min-height: 0;
      background: #fff;
    }

    .editor-host {
      display: flex;
      flex: 1 1 auto;
      min-height: 0;
    }

    theme-primitive-editor,
    theme-semantic-editor {
      display: block;
      flex: 1 1 auto;
      min-height: 0;
    }

    .status {
      padding: 1rem;
    }
  `;

  declare modalContext?: UmbModalContext<ThemeWorkbenchTokenEditorModalData, ThemeWorkbenchTokenEditorModalValue>;
  declare state?: ThemeWorkbenchState;
  declare isLoading: boolean;
  declare loadErrorMessage: string;
  declare editorErrorMessage: string;
  declare isSaving: boolean;

  constructor() {
    super();
    this.state = undefined;
    this.isLoading = true;
    this.loadErrorMessage = "";
    this.editorErrorMessage = "";
    this.isSaving = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    void this.loadState();
  }

  private async loadState() {
    this.isLoading = true;
    this.loadErrorMessage = "";

    try {
      this.state = await tokenApiClient.getState(this);
    } catch (error) {
      this.loadErrorMessage = (error as Error).message || "Could not load token.";
      this.state = undefined;
    } finally {
      this.isLoading = false;
    }
  }

  private get currentPath(): string {
    return this.modalContext?.data.path ?? "";
  }

  private get currentItem(): UnifiedTokenListItem | undefined {
    return getUnifiedTokenItems(this.state).find((item) => item.path === this.currentPath);
  }

  private get relationshipModel() {
    if (!this.state || !this.currentPath) {
      return undefined;
    }

    return buildTokenRelationshipModel(
      this.currentPath,
      this.state.foundationPrimitives,
      this.state.dependencyGraph,
      this.state.tokenJson,
    );
  }

  private get primitiveModel(): TokenEditorModel | undefined {
    const item = this.currentItem?.primitive;
    if (!item) {
      return undefined;
    }

    return {
      id: item.id,
      type: item.type,
      label: item.label,
      path: item.path,
      originalPath: item.path,
      value: item.value,
      unit: item.unit,
      shadow: item.shadow,
      border: item.border,
      typography: item.typography,
      description: item.description
    };
  }

  private get semanticModel(): SemanticTokenEditorModel | undefined {
    const item = this.currentItem?.semantic;
    if (!item) {
      return undefined;
    }

    return {
      id: `semantic:${item.path}`,
      type: item.type,
      label: item.label,
      path: item.path,
      originalPath: item.path,
      sourcePath: normalizeSemanticSourcePath(item.value)
    };
  }

  private close() {
    this.modalContext?.reject();
  }

  private async savePrimitive(event: CustomEvent<TokenEditorModel>) {
    this.isSaving = true;
    this.editorErrorMessage = "";

    try {
      this.state = await tokenApiClient.savePrimitive(this, event.detail);
      this.modalContext?.setValue({
        didSave: true,
        message: "Primitive saved."
      });
      this.modalContext?.submit();
    } catch (error) {
      this.editorErrorMessage = (error as Error).message;
    } finally {
      this.isSaving = false;
    }
  }

  private async saveSemantic(event: CustomEvent<SemanticTokenEditorModel>) {
    this.isSaving = true;
    this.editorErrorMessage = "";

    try {
      this.state = await tokenApiClient.saveSemantic(this, event.detail);
      this.modalContext?.setValue({
        didSave: true,
        message: "Semantic token saved."
      });
      this.modalContext?.submit();
    } catch (error) {
      this.editorErrorMessage = (error as Error).message;
    } finally {
      this.isSaving = false;
    }
  }

  private async openRelatedToken(path: string) {
    const modalManager = await this.getContext(UMB_MODAL_MANAGER_CONTEXT);
    if (!modalManager || !path) {
      return;
    }

    modalManager
      .open(this, THEME_WORKBENCH_TOKEN_EDITOR_MODAL, {
        data: { path }
      })
      .onSubmit()
      .then(async (result) => {
        if (result?.didSave) {
          await this.loadState();
        }
      })
      .catch(() => undefined);
  }

  render() {
    if (this.isLoading) {
      return html`<div class="status"><uui-loader-bar></uui-loader-bar></div>`;
    }

    if (this.loadErrorMessage) {
      return html`<div class="status"><uui-alert color="danger">${this.loadErrorMessage}</uui-alert></div>`;
    }

    if (!this.currentItem) {
      return html`<div class="status"><uui-alert color="danger">Token not found.</uui-alert></div>`;
    }

    return html`
      ${this.currentItem.kind === "primitive" && this.primitiveModel
        ? html`
            <div class="editor-host">
              <theme-primitive-editor
                .open=${true}
                .embedded=${true}
                .title=${"Edit Primitive"}
                .model=${this.primitiveModel}
                .existingPaths=${(this.state?.foundationPrimitives ?? []).map((item) => item.path)}
                .errorMessage=${this.editorErrorMessage}
                .isSaving=${this.isSaving}
                .relationshipModel=${this.relationshipModel}
                .focusRelationships=${false}
                @close-editor=${() => this.close()}
                @save-primitive=${(event: CustomEvent<TokenEditorModel>) => void this.savePrimitive(event)}
                @open-related-token=${(event: CustomEvent<{ path: string }>) => void this.openRelatedToken(event.detail.path)}>
              </theme-primitive-editor>
            </div>
          `
        : nothing}
      ${this.currentItem.kind === "semantic" && this.semanticModel
        ? html`
            <div class="editor-host">
              <theme-semantic-editor
                .open=${true}
                .embedded=${true}
                .title=${"Edit Semantic Token"}
                .model=${this.semanticModel}
                .sourceItems=${getUnifiedTokenItems(this.state)}
                .existingPaths=${(this.state?.semanticTokens ?? []).map((item) => item.path)}
                .errorMessage=${this.editorErrorMessage}
                .isSaving=${this.isSaving}
                .relationshipModel=${this.relationshipModel}
                .focusRelationships=${false}
                @close-editor=${() => this.close()}
                @save-semantic=${(event: CustomEvent<SemanticTokenEditorModel>) => void this.saveSemantic(event)}
                @open-related-token=${(event: CustomEvent<{ path: string }>) => void this.openRelatedToken(event.detail.path)}>
              </theme-semantic-editor>
            </div>
          `
        : nothing}
    `;
  }
}

customElements.define("theme-workbench-token-editor-modal", ThemeWorkbenchTokenEditorModalElement);

function getUnifiedTokenItems(state?: ThemeWorkbenchState): UnifiedTokenListItem[] {
  const primitiveItems = (state?.foundationPrimitives ?? []).map((item) => ({
    id: item.id,
    kind: "primitive" as const,
    tokenType: item.type,
    tokenTypeLabel: item.type,
    label: item.label,
    path: item.path,
    value: item.value,
    resolvedValue: item.resolvedValue,
    usageCount: item.usageCount,
    dependencies: item.dependencies,
    primitive: item
  }));

  const semanticItems = (state?.semanticTokens ?? []).map((item) => mapSemanticToken(item));
  const itemMap = new Map<string, UnifiedTokenListItem>();

  for (const item of [...primitiveItems, ...semanticItems]) {
    itemMap.set(item.path, item);
  }

  const orderedItems: UnifiedTokenListItem[] = [];
  for (const path of state?.tokenOrder ?? []) {
    const item = itemMap.get(path);
    if (!item) {
      continue;
    }

    orderedItems.push(item);
    itemMap.delete(path);
  }

  return [...orderedItems, ...itemMap.values()];
}

function mapSemanticToken(item: SemanticTokenItem): UnifiedTokenListItem {
  return {
    id: `semantic:${item.path}`,
    kind: "semantic",
    tokenType: item.type,
    tokenTypeLabel: item.type,
    label: item.label,
    path: item.path,
    value: item.value,
    resolvedValue: item.resolvedValue,
    usageCount: item.usageCount,
    dependencies: item.dependencies,
    semantic: item
  };
}

function normalizeSemanticSourcePath(value: string): string {
  const trimmed = value.trim();
  return trimmed.startsWith("{") && trimmed.endsWith("}")
    ? trimmed.slice(1, -1)
    : trimmed;
}

declare global {
  interface HTMLElementTagNameMap {
    "theme-workbench-token-editor-modal": ThemeWorkbenchTokenEditorModalElement;
  }
}
