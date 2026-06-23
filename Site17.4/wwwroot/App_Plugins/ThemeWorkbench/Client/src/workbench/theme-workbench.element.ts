import { css, html, nothing } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import "@umbraco-cms/backoffice/external/uui";
import { UMB_MODAL_MANAGER_CONTEXT } from "@umbraco-cms/backoffice/modal";
import "../foundation/primitive-editor.element";
import "../foundation/primitive-delete-dialog.element";
import "../foundation/primitive-rename-dialog.element";
import "../preview/theme-style-preview.element";
import "../json/token-json-import-export.element";
import "./token-list.element";
import "./semantic-editor.element";
import { formatDate, toFriendlyLabel } from "../shared/token-formatters";
import { createEmptyPrimitive } from "../shared/token-document";
import { normalizeLogicalTokenPath } from "../shared/token-paths";
import { buildTokenRelationshipModel } from "../shared/token-relationship-model";
import { tokenApiClient } from "../shared/token-api-client";
import { THEME_WORKBENCH_TOKEN_EDITOR_MODAL } from "./token-editor-modal.token";
import type {
  DeleteCheck,
  DtcgImportPreviewResult,
  DtcgImportResult,
  DtcgImportStrategy,
  SemanticTokenEditorModel,
  SemanticTokenItem,
  ThemeWorkbenchState,
  TokenEditorModel,
  TokenListItem,
  TokenRelationshipModel,
  UnifiedTokenListItem,
  WorkbenchNotice,
  WorkbenchTab
} from "../shared/token-types";

export class ThemeWorkbenchElement extends UmbLitElement {
  static styles = css`
    :host {
      display: block;
      padding: 1rem;
      color: #172033;
    }

    .shell {
      display: grid;
      gap: 1rem;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      gap: 1rem;
    }

    .tabs {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .tab[active] {
      font-weight: 700;
    }

    .panel {
      border: 1px solid #d8dbe1;
      border-radius: 0.75rem;
      padding: 1rem;
      background: #fff;
    }

    .meta {
      color: #5f6876;
      font-size: 0.9rem;
    }

    pre {
      margin: 0;
      padding: 1rem;
      overflow: auto;
      background: #f6f7f9;
      border-radius: 0.5rem;
      font-size: 0.85rem;
    }
  `;

  static properties = {
    activeTab: { type: String },
    state: { attribute: false },
    notice: { attribute: false },
    isLoading: { type: Boolean },
    loadErrorMessage: { type: String },
    editorOpen: { type: Boolean },
    editorErrorMessage: { type: String },
    editorIsSaving: { type: Boolean },
    editorTitle: { type: String },
    editorModel: { attribute: false },
    editorFocusRelationships: { type: Boolean },
    semanticEditorOpen: { type: Boolean },
    semanticEditorErrorMessage: { type: String },
    semanticEditorIsSaving: { type: Boolean },
    semanticEditorTitle: { type: String },
    semanticEditorModel: { attribute: false },
    semanticEditorFocusRelationships: { type: Boolean },
    jsonDraft: { type: String },
    dtcgFileName: { type: String },
    dtcgStrategy: { type: String },
    dtcgPreview: { attribute: false },
    dtcgSummary: { attribute: false },
    dtcgErrorMessage: { type: String },
    dtcgIsPreviewLoading: { type: Boolean },
    dtcgIsImporting: { type: Boolean },
    deleteDialogOpen: { type: Boolean },
    deleteDialogItem: { attribute: false },
    deleteDialogCheck: { attribute: false },
    deleteDialogErrorMessage: { type: String },
    deleteDialogIsChecking: { type: Boolean },
    deleteDialogIsDeleting: { type: Boolean },
    renameDialogOpen: { type: Boolean },
    renameDialogDependents: { attribute: false },
    pendingRenameModel: { attribute: false }
  };

  declare activeTab: WorkbenchTab;
  declare state?: ThemeWorkbenchState;
  declare notice?: WorkbenchNotice;
  declare isLoading: boolean;
  declare loadErrorMessage: string;
  declare editorOpen: boolean;
  declare editorErrorMessage: string;
  declare editorIsSaving: boolean;
  declare editorTitle: string;
  declare editorModel: TokenEditorModel;
  declare editorFocusRelationships: boolean;
  declare semanticEditorOpen: boolean;
  declare semanticEditorErrorMessage: string;
  declare semanticEditorIsSaving: boolean;
  declare semanticEditorTitle: string;
  declare semanticEditorModel: SemanticTokenEditorModel;
  declare semanticEditorFocusRelationships: boolean;
  declare jsonDraft: string;
  declare dtcgFileName: string;
  declare dtcgStrategy: DtcgImportStrategy;
  declare dtcgPreview?: DtcgImportPreviewResult;
  declare dtcgSummary?: DtcgImportResult;
  declare dtcgErrorMessage: string;
  declare dtcgIsPreviewLoading: boolean;
  declare dtcgIsImporting: boolean;
  declare deleteDialogOpen: boolean;
  declare deleteDialogItem?: UnifiedTokenListItem;
  declare deleteDialogCheck?: DeleteCheck;
  declare deleteDialogErrorMessage: string;
  declare deleteDialogIsChecking: boolean;
  declare deleteDialogIsDeleting: boolean;
  declare renameDialogOpen: boolean;
  declare renameDialogDependents: string[];
  declare pendingRenameModel?: TokenEditorModel;
  private relationshipReturnFocusTarget?: HTMLElement | null;
  private dtcgJson = "";

  constructor() {
    super();
    this.activeTab = "tokens";
    this.isLoading = true;
    this.loadErrorMessage = "";
    this.editorOpen = false;
    this.editorErrorMessage = "";
    this.editorIsSaving = false;
    this.editorTitle = "Add Primitive";
    this.editorModel = createEmptyPrimitive();
    this.editorFocusRelationships = false;
    this.semanticEditorOpen = false;
    this.semanticEditorErrorMessage = "";
    this.semanticEditorIsSaving = false;
    this.semanticEditorTitle = "Add Semantic Token";
    this.semanticEditorModel = createEmptySemanticToken();
    this.semanticEditorFocusRelationships = false;
    this.jsonDraft = "{}";
    this.dtcgFileName = "";
    this.dtcgStrategy = "importAsIs";
    this.dtcgPreview = undefined;
    this.dtcgSummary = undefined;
    this.dtcgErrorMessage = "";
    this.dtcgIsPreviewLoading = false;
    this.dtcgIsImporting = false;
    this.deleteDialogOpen = false;
    this.deleteDialogItem = undefined;
    this.deleteDialogCheck = undefined;
    this.deleteDialogErrorMessage = "";
    this.deleteDialogIsChecking = false;
    this.deleteDialogIsDeleting = false;
    this.renameDialogOpen = false;
    this.renameDialogDependents = [];
    this.pendingRenameModel = undefined;
    this.relationshipReturnFocusTarget = null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    void this.loadState();
  }

  private async loadState() {
    this.isLoading = true;
    try {
      this.state = await tokenApiClient.getState(this);
      this.jsonDraft = this.state.tokenJson;
      this.loadErrorMessage = "";
      this.notice = undefined;
    } catch (error) {
      this.state = undefined;
      this.loadErrorMessage = "Could not load tokens.";
      this.notice = undefined;
    } finally {
      this.isLoading = false;
    }
  }

  private async refreshStateAfterNestedEdit(message?: string) {
    await this.loadState();
    if (message) {
      this.notice = { tone: "positive", message };
    }
  }

  private async savePrimitive(event: CustomEvent<TokenEditorModel>) {
    const model = event.detail;
    const renameDependents = this.getRenameDependents(model);
    if (this.hasRenamePathChange(model) && renameDependents.length > 0) {
      this.pendingRenameModel = model;
      this.renameDialogDependents = renameDependents;
      this.renameDialogOpen = true;
      return;
    }

    await this.persistPrimitive(model);
  }

  private async persistPrimitive(model: TokenEditorModel) {
    this.editorIsSaving = true;
    this.editorErrorMessage = "";

    try {
      this.state = await tokenApiClient.savePrimitive(this, model);
      this.jsonDraft = this.state.tokenJson;
      this.loadErrorMessage = "";
      this.editorErrorMessage = "";
      this.notice = { tone: "positive", message: "Primitive saved." };
      this.editorOpen = false;
      this.editorModel = createEmptyPrimitive();
      this.editorFocusRelationships = false;
      this.renameDialogOpen = false;
      this.renameDialogDependents = [];
      this.pendingRenameModel = undefined;
    } catch (error) {
      this.renameDialogOpen = false;
      this.renameDialogDependents = [];
      this.pendingRenameModel = undefined;
      this.editorErrorMessage = (error as Error).message;
    } finally {
      this.editorIsSaving = false;
    }
  }

  private async saveSemantic(event: CustomEvent<SemanticTokenEditorModel>) {
    await this.persistSemantic(event.detail);
  }

  private async persistSemantic(model: SemanticTokenEditorModel) {
    this.semanticEditorIsSaving = true;
    this.semanticEditorErrorMessage = "";

    try {
      this.state = await tokenApiClient.saveSemantic(this, model);
      this.jsonDraft = this.state.tokenJson;
      this.loadErrorMessage = "";
      this.semanticEditorErrorMessage = "";
      this.notice = { tone: "positive", message: "Semantic token saved." };
      this.semanticEditorOpen = false;
      this.semanticEditorModel = createEmptySemanticToken();
      this.semanticEditorFocusRelationships = false;
      this.restoreRelationshipFocus();
    } catch (error) {
      this.semanticEditorErrorMessage = (error as Error).message;
    } finally {
      this.semanticEditorIsSaving = false;
    }
  }

  private openAddEditor() {
    this.closeRenameDialog();
    this.semanticEditorOpen = false;
    this.editorTitle = "Add Primitive";
    this.editorErrorMessage = "";
    this.editorModel = createEmptyPrimitive("color");
    this.editorFocusRelationships = false;
    this.editorOpen = true;
  }

  private openAddSemanticEditor(prefill?: Partial<SemanticTokenEditorModel>) {
    this.closeRenameDialog();
    this.editorOpen = false;
    this.semanticEditorTitle = "Add Semantic Token";
    this.semanticEditorErrorMessage = "";
    this.semanticEditorModel = {
      ...createEmptySemanticToken(),
      ...prefill
    };
    this.semanticEditorFocusRelationships = false;
    this.semanticEditorOpen = true;
  }

  private openEditEditor(item: TokenListItem, options?: { focusRelationships?: boolean }) {
    this.closeRenameDialog();
    this.semanticEditorOpen = false;
    this.editorTitle = "Edit Primitive";
    this.editorErrorMessage = "";
    this.editorModel = {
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
    this.editorFocusRelationships = !!options?.focusRelationships;
    this.editorOpen = true;
  }

  private openEditSemanticEditor(item: SemanticTokenItem, options?: { focusRelationships?: boolean }) {
    this.closeRenameDialog();
    this.editorOpen = false;
    this.semanticEditorTitle = "Edit Semantic Token";
    this.semanticEditorErrorMessage = "";
    this.semanticEditorModel = {
      id: item.id,
      type: item.type as SemanticTokenEditorModel["type"],
      label: item.label,
      path: item.path,
      originalPath: item.path,
      sourcePath: normalizeSemanticSourcePath(item.value)
    };
    this.semanticEditorFocusRelationships = !!options?.focusRelationships;
    this.semanticEditorOpen = true;
  }

  private openTokenEditor(item: UnifiedTokenListItem, options?: { focusRelationships?: boolean }) {
    if (item.kind === "primitive" && item.primitive) {
      this.openEditEditor(item.primitive, options);
      return;
    }

    if (item.kind === "semantic" && item.semantic) {
      this.openEditSemanticEditor(item.semantic, options);
    }
  }

  private async openDeleteDialog(item: UnifiedTokenListItem) {
    this.deleteDialogOpen = true;
    this.deleteDialogItem = item;
    this.deleteDialogCheck = undefined;
    this.deleteDialogErrorMessage = "";
    this.deleteDialogIsChecking = true;

    try {
      this.deleteDialogCheck = item.kind === "semantic"
        ? await tokenApiClient.getSemanticDeleteCheck(this, { id: item.id, path: item.path, type: item.tokenType })
        : await tokenApiClient.getDeleteCheck(this, { id: item.id, path: item.path, type: item.tokenType });
    } catch (error) {
      console.error("Theme Workbench delete check failed.", {
        path: item.path,
        error
      });
      this.deleteDialogErrorMessage = "Could not check whether this token can be deleted.";
    } finally {
      this.deleteDialogIsChecking = false;
    }
  }

  private closeDeleteDialog() {
    if (this.deleteDialogIsDeleting) {
      return;
    }

    this.resetDeleteDialog();
  }

  private resetDeleteDialog() {
    this.deleteDialogOpen = false;
    this.deleteDialogItem = undefined;
    this.deleteDialogCheck = undefined;
    this.deleteDialogErrorMessage = "";
    this.deleteDialogIsChecking = false;
    this.deleteDialogIsDeleting = false;
  }

  private getRelationshipModel(tokenPath?: string): TokenRelationshipModel | undefined {
    if (!tokenPath || !this.state) {
      return undefined;
    }

    return buildTokenRelationshipModel(
      tokenPath,
      this.state.foundationPrimitives,
      this.state.dependencyGraph as Record<string, string[]>,
      this.state.tokenJson,
    );
  }

  private getDeleteDialogDependents(): string[] {
    const tokenPath = this.deleteDialogItem?.path;
    if (!tokenPath) {
      return this.deleteDialogCheck?.dependents ?? [];
    }

    const dependents = Object.entries(this.state?.dependencyGraph ?? {})
      .filter(([, dependencies]) => dependencies.includes(tokenPath))
      .map(([path]) => path)
      .sort((left, right) => left.localeCompare(right));

    return dependents.length > 0 ? dependents : (this.deleteDialogCheck?.dependents ?? []);
  }

  private async confirmDelete() {
    if (!this.deleteDialogItem || !this.deleteDialogCheck?.canDelete) {
      return;
    }

    this.deleteDialogIsDeleting = true;
    this.deleteDialogErrorMessage = "";

    try {
      this.state = this.deleteDialogItem.kind === "semantic"
        ? await tokenApiClient.deleteSemantic(this, {
          id: this.deleteDialogItem.id,
          path: this.deleteDialogItem.path,
          type: this.deleteDialogItem.tokenType
        })
        : await tokenApiClient.deletePrimitive(this, {
          id: this.deleteDialogItem.id,
          path: this.deleteDialogItem.path,
          type: this.deleteDialogItem.tokenType
        });
      this.jsonDraft = this.state.tokenJson;
      this.loadErrorMessage = "";
      this.notice = { tone: "positive", message: `${this.deleteDialogItem.label} deleted.` };
      this.resetDeleteDialog();
    } catch (error) {
      console.error("Theme Workbench delete request failed.", {
        path: this.deleteDialogItem.path,
        error
      });
      this.deleteDialogErrorMessage = (error as Error).message;
    } finally {
      this.deleteDialogIsDeleting = false;
    }
  }

  private hasRenamePathChange(model: TokenEditorModel): boolean {
    const originalPath = model.originalPath?.trim() ?? "";
    const nextPath = model.path.trim();
    return !!originalPath && !stringEqualsIgnoreCase(originalPath, nextPath);
  }

  private getRenameDependents(model: TokenEditorModel): string[] {
    const originalPath = model.originalPath?.trim();
    if (!originalPath || !this.hasRenamePathChange(model)) {
      return [];
    }

    const dependentPaths = Object.entries(this.state?.dependencyGraph ?? {})
      .filter(([, dependencies]) => dependencies.includes(originalPath))
      .map(([path]) => path)
      .sort((left, right) => left.localeCompare(right));

    if (dependentPaths.length === 0) {
      return [];
    }

    const labelMap = buildTokenLabelMap(this.state?.tokenJson);
    return dependentPaths.map((path) => labelMap.get(path) ?? toFriendlyLabel(path));
  }

  private closeRenameDialog() {
    if (this.editorIsSaving) {
      return;
    }

    this.renameDialogOpen = false;
    this.renameDialogDependents = [];
    this.pendingRenameModel = undefined;
  }

  private async confirmRename() {
    if (!this.pendingRenameModel) {
      return;
    }

    await this.persistPrimitive(this.pendingRenameModel);
  }

  private async importJson() {
    try {
      this.state = await tokenApiClient.importJson(this, this.jsonDraft);
      this.jsonDraft = this.state.tokenJson;
      this.notice = { tone: "positive", message: "JSON imported." };
      this.activeTab = "tokens";
    } catch (error) {
      this.notice = { tone: "danger", message: (error as Error).message };
    }
  }

  private async previewDtcgImport(fileName: string, json: string) {
    this.dtcgFileName = fileName;
    this.dtcgJson = json;
    this.dtcgSummary = undefined;
    this.dtcgErrorMessage = "";
    this.dtcgPreview = undefined;
    this.dtcgIsPreviewLoading = true;

    try {
      console.debug("Theme Workbench DTCG preview request.", {
        fileName,
        jsonLength: json.length
      });
      this.dtcgPreview = await tokenApiClient.previewDtcgImport(this, json);
      console.debug("Theme Workbench DTCG preview response.", this.dtcgPreview);
    } catch (error) {
      this.dtcgErrorMessage = (error as Error).message;
      console.debug("Theme Workbench DTCG preview failed.", error);
    } finally {
      this.dtcgIsPreviewLoading = false;
    }
  }

  private async importDtcg() {
    if (!this.dtcgJson) {
      this.dtcgErrorMessage = "Choose a DTCG JSON file before importing.";
      return;
    }

    if (!this.dtcgStrategy) {
      this.dtcgErrorMessage = "Choose an import strategy before importing.";
      return;
    }

    if (!this.dtcgPreview || !canImportDtcgPreview(this.dtcgPreview)) {
      this.dtcgErrorMessage = getDtcgValidationMessage(this.dtcgPreview);
      return;
    }

    this.dtcgIsImporting = true;
    this.dtcgErrorMessage = "";

    try {
      const response = await tokenApiClient.importDtcg(this, this.dtcgJson, this.dtcgStrategy);
      this.state = response.state;
      this.jsonDraft = response.state.tokenJson;
      this.dtcgSummary = response.summary;
      this.loadErrorMessage = "";
      this.notice = { tone: "positive", message: "DTCG tokens imported." };
    } catch (error) {
      this.dtcgErrorMessage = (error as Error).message;
    } finally {
      this.dtcgIsImporting = false;
    }
  }

  private async exportJson() {
    try {
      const blob = await tokenApiClient.exportJson(this);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "theme-workbench-tokens.json";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      this.notice = { tone: "danger", message: (error as Error).message };
    }
  }

  private async publish() {
    try {
      this.state = await tokenApiClient.publish(this);
      this.notice = { tone: "positive", message: "Generated CSS published." };
    } catch (error) {
      this.notice = { tone: "danger", message: (error as Error).message };
    }
  }

  private async saveTokenOrder(event: CustomEvent<{ orderedPaths: string[]; complete: (result: { success: boolean; message?: string }) => void }>) {
    try {
      const nextState = await tokenApiClient.reorderTokens(this, event.detail.orderedPaths);
      this.state = applyTokenOrderToState(nextState, event.detail.orderedPaths);
      this.jsonDraft = this.state.tokenJson;
      this.loadErrorMessage = "";
      this.notice = { tone: "positive", message: "Token order saved." };
      event.detail.complete({ success: true });
    } catch (error) {
      const message = (error as Error).message;
      this.notice = { tone: "danger", message };
      event.detail.complete({ success: false, message });
    }
  }

  private renderTabs() {
    const tabs: Array<[WorkbenchTab, string]> = [
      ["tokens", "Tokens"],
      ["preview", "Preview"],
      ["json", "JSON"],
      ["developer", "Developer Details"]
    ];

    return html`
      <div class="tabs">
        ${tabs.map(
          ([tab, label]) => html`
            <uui-button
              class="tab"
              .label=${label}
              ?active=${this.activeTab === tab}
              look=${this.activeTab === tab ? "primary" : "secondary"}
              @click=${() => {
                this.activeTab = tab;
              }}>
              ${label}
            </uui-button>
          `,
        )}
      </div>
    `;
  }

  private get unifiedTokenItems(): UnifiedTokenListItem[] {
    const primitiveItems = (this.state?.foundationPrimitives ?? []).map((item) => ({
      id: item.id,
      kind: "primitive" as const,
      tokenType: item.type,
      tokenTypeLabel: getPrimitiveTypeLabel(item),
      label: item.label,
      path: item.path,
      value: item.value,
      resolvedValue: item.resolvedValue,
      usageCount: item.usageCount,
      dependencies: item.dependencies,
      primitive: item
    }));

    const semanticItems = (this.state?.semanticTokens ?? []).map((item) => this.mapSemanticToken(item));
    const itemMap = new Map<string, UnifiedTokenListItem>();

    for (const item of [...primitiveItems, ...semanticItems]) {
      itemMap.set(item.path, item);
    }

    const orderedItems: UnifiedTokenListItem[] = [];
    for (const path of this.state?.tokenOrder ?? []) {
      const item = itemMap.get(path);
      if (!item) {
        continue;
      }

      orderedItems.push(item);
      itemMap.delete(path);
    }

    return [...orderedItems, ...itemMap.values()];
  }

  private async openRelatedTokenModal(path: string) {
    if (!path) {
      return;
    }

    const modalManager = await this.getContext(UMB_MODAL_MANAGER_CONTEXT);
    if (!modalManager) {
      return;
    }

    modalManager
      .open(this, THEME_WORKBENCH_TOKEN_EDITOR_MODAL, {
        data: { path }
      })
      .onSubmit()
      .then(async (result) => {
        if (!result?.didSave) {
          return;
        }

        await this.refreshStateAfterNestedEdit(result.message);
      })
      .catch(() => undefined);
  }

  private renderTokens() {
    return html`
      <div class="meta">
        Theme: ${toFriendlyLabel(this.state?.activeThemeKey ?? "default")}
      </div>
      <theme-token-list
        .items=${this.unifiedTokenItems}
        .isLoading=${this.isLoading}
        .errorMessage=${this.loadErrorMessage}
        @add-primitive=${() => this.openAddEditor()}
        @add-semantic=${() => this.openAddSemanticEditor()}
        @retry-load=${() => void this.loadState()}
        @save-token-order=${(event: CustomEvent<{ orderedPaths: string[]; complete: (result: { success: boolean; message?: string }) => void }>) => void this.saveTokenOrder(event)}
        @edit-token=${(event: CustomEvent<UnifiedTokenListItem>) => this.openTokenEditor(event.detail)}
        @open-token-relationships=${(event: CustomEvent<{ item: UnifiedTokenListItem; origin: HTMLElement | null }>) => {
          this.relationshipReturnFocusTarget = event.detail.origin;
          this.openTokenEditor(event.detail.item, { focusRelationships: true });
        }}
        @delete-token=${(event: CustomEvent<UnifiedTokenListItem>) => void this.openDeleteDialog(event.detail)}>
      </theme-token-list>
    `;
  }

  private renderDeveloper() {
    return html`
      <details>
        <summary>Show developer details</summary>
        <div class="inline-list">
          <div>
            <strong>Raw token JSON</strong>
            <pre>${this.state?.tokenJson ?? ""}</pre>
          </div>
          <div>
            <strong>Generated CSS</strong>
            <pre>${this.state?.draftCss ?? ""}</pre>
          </div>
          <div>
            <strong>Dependency graph</strong>
            <pre>${JSON.stringify(this.state?.dependencyGraph ?? {}, null, 2)}</pre>
          </div>
          <div>
            <strong>Validation messages</strong>
            <pre>${(this.state?.validationMessages ?? []).join("\n") || "None"}</pre>
          </div>
          <div>
            <strong>Build details</strong>
            <pre>Status: ${this.state?.status ?? ""}</pre>
          </div>
        </div>
      </details>
    `;
  }

  private mapSemanticToken(item: SemanticTokenItem): UnifiedTokenListItem {
    return {
      id: item.id,
      kind: "semantic",
      tokenType: item.type,
      tokenTypeLabel: getPrimitiveTypeLabel(item.type),
      label: item.label,
      path: item.path,
      value: item.value,
      resolvedValue: item.resolvedValue,
      usageCount: item.usageCount,
      dependencies: item.dependencies,
      semantic: item
    };
  }

  private renderActivePanel() {
    switch (this.activeTab) {
      case "tokens":
        return this.renderTokens();
      case "preview":
        return html`<theme-style-preview .draftCss=${this.state?.draftCss ?? ""}></theme-style-preview>`;
      case "json":
        return html`
          <token-json-import-export
            .json=${this.jsonDraft}
            .dtcgFileName=${this.dtcgFileName}
            .dtcgStrategy=${this.dtcgStrategy}
            .dtcgPreview=${this.dtcgPreview}
            .dtcgSummary=${this.dtcgSummary}
            .dtcgErrorMessage=${this.dtcgErrorMessage}
            .dtcgIsPreviewLoading=${this.dtcgIsPreviewLoading}
            .dtcgIsImporting=${this.dtcgIsImporting}
            @json-change=${(event: CustomEvent<string>) => {
              this.jsonDraft = event.detail;
            }}
            @dtcg-file-selected=${(event: CustomEvent<{ fileName: string; json: string }>) =>
              void this.previewDtcgImport(event.detail.fileName, event.detail.json)}
            @dtcg-strategy-change=${(event: CustomEvent<DtcgImportStrategy>) => {
              this.dtcgStrategy = event.detail;
            }}
            @import-dtcg=${() => void this.importDtcg()}
            @import-json=${() => void this.importJson()}
            @export-json=${() => void this.exportJson()}>
          </token-json-import-export>
        `;
      case "developer":
        return this.renderDeveloper();
      default:
        return nothing;
    }
  }

  render() {
    return html`
      <div class="shell">
        <div class="header">
          <div>
            <h1>Theme Workbench</h1>
            <div class="meta">
              ${this.state
                ? html`Draft updated ${formatDate(this.state.updatedDateUtc)}`
                : "Loading"}
            </div>
          </div>
          <uui-button label="Publish generated CSS" look="primary" color="positive" @click=${() => void this.publish()}>
            Publish generated CSS
          </uui-button>
        </div>

        ${this.notice
          ? html`
              <uui-alert color=${this.notice.tone === "danger" ? "danger" : "positive"}>
                ${this.notice.message}
              </uui-alert>
            `
          : nothing}

        ${this.renderTabs()}
        <div class="panel">
          ${this.activeTab !== "tokens" && this.isLoading
            ? html`<uui-loader-bar></uui-loader-bar>`
            : this.renderActivePanel()}
        </div>
      </div>

      <theme-primitive-editor
        .open=${this.editorOpen}
        .embedded=${false}
        .errorMessage=${this.editorErrorMessage}
        .isSaving=${this.editorIsSaving}
        .title=${this.editorTitle}
        .model=${this.editorModel}
        .focusRelationships=${this.editorFocusRelationships}
        .relationshipModel=${this.getRelationshipModel(this.editorModel.originalPath ?? "")}
        .existingPaths=${(this.state?.foundationPrimitives ?? []).map((item) => item.path)}
        @close-editor=${() => {
          this.editorOpen = false;
          this.editorErrorMessage = "";
          this.editorModel = createEmptyPrimitive();
          this.editorFocusRelationships = false;
          this.closeRenameDialog();
          this.restoreRelationshipFocus();
        }}
        @open-related-token=${(event: CustomEvent<{ path: string }>) => void this.openRelatedTokenModal(event.detail.path)}
        @save-primitive=${(event: CustomEvent<TokenEditorModel>) => void this.savePrimitive(event)}>
      </theme-primitive-editor>

      <theme-semantic-editor
        .open=${this.semanticEditorOpen}
        .embedded=${false}
        .errorMessage=${this.semanticEditorErrorMessage}
        .isSaving=${this.semanticEditorIsSaving}
        .title=${this.semanticEditorTitle}
        .model=${this.semanticEditorModel}
        .sourceItems=${this.unifiedTokenItems}
        .focusRelationships=${this.semanticEditorFocusRelationships}
        .relationshipModel=${this.getRelationshipModel(this.semanticEditorModel.originalPath ?? "")}
        .existingPaths=${(this.state?.semanticTokens ?? []).map((item) => item.path)}
        @close-editor=${() => {
          this.semanticEditorOpen = false;
          this.semanticEditorErrorMessage = "";
          this.semanticEditorModel = createEmptySemanticToken();
          this.semanticEditorFocusRelationships = false;
          this.restoreRelationshipFocus();
        }}
        @open-related-token=${(event: CustomEvent<{ path: string }>) => void this.openRelatedTokenModal(event.detail.path)}
        @save-semantic=${(event: CustomEvent<SemanticTokenEditorModel>) => void this.saveSemantic(event)}>
      </theme-semantic-editor>

      <theme-primitive-delete-dialog
        .open=${this.deleteDialogOpen}
        .item=${this.deleteDialogItem}
        .check=${this.deleteDialogCheck}
        .dependents=${this.getDeleteDialogDependents()}
        .relationshipModel=${this.getRelationshipModel(this.deleteDialogItem?.path)}
        .errorMessage=${this.deleteDialogErrorMessage}
        .isChecking=${this.deleteDialogIsChecking}
        .isDeleting=${this.deleteDialogIsDeleting}
        @close-delete-dialog=${() => this.closeDeleteDialog()}
        @confirm-delete=${() => void this.confirmDelete()}>
      </theme-primitive-delete-dialog>

      <theme-primitive-rename-dialog
        .open=${this.renameDialogOpen}
        .dependents=${this.renameDialogDependents}
        .path=${this.pendingRenameModel?.path ?? ""}
        .isSaving=${this.editorIsSaving}
        @close-rename-dialog=${() => this.closeRenameDialog()}
        @confirm-rename=${() => void this.confirmRename()}>
      </theme-primitive-rename-dialog>
    `;
  }

  private restoreRelationshipFocus() {
    const target = this.relationshipReturnFocusTarget;
    this.relationshipReturnFocusTarget = null;
    if (!target) {
      return;
    }

    requestAnimationFrame(() => target.focus());
  }
}

customElements.define("theme-workbench-section-view", ThemeWorkbenchElement);

function applyTokenOrderToState(state: ThemeWorkbenchState, orderedPaths: string[]): ThemeWorkbenchState {
  const positionMap = new Map<string, number>();
  orderedPaths.forEach((path, index) => positionMap.set(path, index));

  const compareByRequestedOrder = (leftPath: string, rightPath: string) =>
    (positionMap.get(leftPath) ?? Number.MAX_SAFE_INTEGER) - (positionMap.get(rightPath) ?? Number.MAX_SAFE_INTEGER);

  return {
    ...state,
    tokenOrder: orderedPaths,
    foundationPrimitives: [...state.foundationPrimitives].sort((left, right) => compareByRequestedOrder(left.path, right.path)),
    semanticTokens: [...state.semanticTokens].sort((left, right) => compareByRequestedOrder(left.path, right.path))
  };
}

function stringEqualsIgnoreCase(left: string, right: string): boolean {
  return left.localeCompare(right, undefined, { sensitivity: "accent" }) === 0;
}

function buildTokenLabelMap(tokenJson?: string): Map<string, string> {
  if (!tokenJson) {
    return new Map();
  }

  try {
    const root = JSON.parse(tokenJson) as Record<string, unknown>;
    const result = new Map<string, string>();
    walk(root, "");
    return result;

    function walk(node: Record<string, unknown>, path: string) {
      for (const [key, value] of Object.entries(node)) {
        if (!value || typeof value !== "object" || Array.isArray(value)) {
          continue;
        }

        const nextPath = normalizeLogicalTokenPath(path ? `${path}.${key}` : key);
        if ("$type" in value && "$value" in value) {
          const label = (value as {
            $extensions?: { themeWorkbench?: { label?: string } };
          }).$extensions?.themeWorkbench?.label;
          result.set(nextPath, label || toFriendlyLabel(nextPath));
          continue;
        }

        walk(value as Record<string, unknown>, nextPath);
      }
    }
  } catch {
    return new Map();
  }
}

function getPrimitiveTypeLabel(type: string | TokenListItem): string {
  const tokenType = typeof type === "string" ? type : type.type;

  switch (tokenType) {
    case "fontWeight":
      return "Font Weight";
    case "fontFamily":
      return "Font Family";
    default:
      return tokenType.charAt(0).toUpperCase() + tokenType.slice(1);
  }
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

function normalizeSemanticSourcePath(value: string): string {
  const match = value.match(/^\{([^}]+)\}$/);
  return match ? match[1] : value;
}

function canImportDtcgPreview(preview: DtcgImportPreviewResult): boolean {
  const supportedTokenCount = getDtcgSupportedTokenCount(preview);
  if (supportedTokenCount > 0) {
    return true;
  }

  if (typeof preview.canImport === "boolean") {
    return preview.canImport;
  }

  return false;
}

function getDtcgSupportedTokenCount(preview: DtcgImportPreviewResult): number {
  if (Number.isFinite(preview.supportedTokenCount) && preview.supportedTokenCount > 0) {
    return preview.supportedTokenCount;
  }

  return preview.typeCounts.reduce((sum, item) => sum + (isClientSupportedDtcgType(item.type) ? item.count : 0), 0);
}

function getDtcgValidationMessage(preview?: DtcgImportPreviewResult): string {
  return preview?.validationMessage?.trim() || "No supported tokens were found in this file.";
}

function isClientSupportedDtcgType(type: string): boolean {
  switch (type.trim().toLowerCase()) {
    case "color":
    case "dimension":
    case "number":
    case "fontweight":
      return true;
    default:
      return false;
  }
}
