import { css, html, nothing } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import "@umbraco-cms/backoffice/external/uui";
import "../foundation/primitive-list.element";
import "../foundation/primitive-editor.element";
import "../foundation/primitive-delete-dialog.element";
import "../foundation/primitive-rename-dialog.element";
import "../preview/theme-style-preview.element";
import "../json/token-json-import-export.element";
import { formatDate, toFriendlyLabel } from "../shared/token-formatters";
import { createEmptyPrimitive } from "../shared/token-document";
import { normalizeLogicalTokenPath } from "../shared/token-paths";
import { buildTokenRelationshipModel } from "../shared/token-relationship-model";
import { tokenApiClient } from "../shared/token-api-client";
import type {
  DeleteCheck,
  ThemeWorkbenchState,
  TokenEditorModel,
  TokenListItem,
  TokenRelationshipModel,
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

    .inline-list {
      display: grid;
      gap: 0.75rem;
    }

    .semantic-row {
      padding: 0.75rem 0;
      border-top: 1px solid #eceef2;
    }

    .semantic-row:first-child {
      border-top: 0;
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
    jsonDraft: { type: String },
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
  declare jsonDraft: string;
  declare deleteDialogOpen: boolean;
  declare deleteDialogItem?: TokenListItem;
  declare deleteDialogCheck?: DeleteCheck;
  declare deleteDialogErrorMessage: string;
  declare deleteDialogIsChecking: boolean;
  declare deleteDialogIsDeleting: boolean;
  declare renameDialogOpen: boolean;
  declare renameDialogDependents: string[];
  declare pendingRenameModel?: TokenEditorModel;

  constructor() {
    super();
    this.activeTab = "foundation";
    this.isLoading = true;
    this.loadErrorMessage = "";
    this.editorOpen = false;
    this.editorErrorMessage = "";
    this.editorIsSaving = false;
    this.editorTitle = "Add Primitive";
    this.editorModel = createEmptyPrimitive();
    this.jsonDraft = "{}";
    this.deleteDialogOpen = false;
    this.deleteDialogItem = undefined;
    this.deleteDialogCheck = undefined;
    this.deleteDialogErrorMessage = "";
    this.deleteDialogIsChecking = false;
    this.deleteDialogIsDeleting = false;
    this.renameDialogOpen = false;
    this.renameDialogDependents = [];
    this.pendingRenameModel = undefined;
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
      this.loadErrorMessage = "Could not load foundation primitives.";
      this.notice = undefined;
    } finally {
      this.isLoading = false;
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

  private openAddEditor() {
    this.closeRenameDialog();
    this.editorTitle = "Add Primitive";
    this.editorErrorMessage = "";
    this.editorModel = createEmptyPrimitive("color");
    this.editorOpen = true;
  }

  private openEditEditor(item: TokenListItem) {
    this.closeRenameDialog();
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
      description: item.description
    };
    this.editorOpen = true;
  }

  private async openDeleteDialog(item: TokenListItem) {
    this.deleteDialogOpen = true;
    this.deleteDialogItem = item;
    this.deleteDialogCheck = undefined;
    this.deleteDialogErrorMessage = "";
    this.deleteDialogIsChecking = true;

    try {
      this.deleteDialogCheck = await tokenApiClient.getDeleteCheck(this, item.path);
    } catch (error) {
      console.error("Theme Workbench delete check failed.", {
        path: item.path,
        error
      });
      this.deleteDialogErrorMessage = "Could not check whether this primitive can be deleted.";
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
      this.state = await tokenApiClient.deletePrimitive(this, this.deleteDialogItem.path);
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
      this.activeTab = "foundation";
    } catch (error) {
      this.notice = { tone: "danger", message: (error as Error).message };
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

  private renderTabs() {
    const tabs: Array<[WorkbenchTab, string]> = [
      ["foundation", "Foundation Tokens"],
      ["semantic", "Semantic Tokens"],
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

  private renderFoundation() {
    return html`
      <theme-primitive-list
        .items=${this.state?.foundationPrimitives ?? []}
        .isLoading=${this.isLoading}
        .errorMessage=${this.loadErrorMessage}
        @add-primitive=${() => this.openAddEditor()}
        @import-json=${() => {
          this.activeTab = "json";
        }}
        @retry-load=${() => void this.loadState()}
        @edit-primitive=${(event: CustomEvent<TokenListItem>) => this.openEditEditor(event.detail)}
        @delete-primitive=${(event: CustomEvent<TokenListItem>) => void this.openDeleteDialog(event.detail)}>
      </theme-primitive-list>
    `;
  }

  private renderSemantic() {
    return html`
      <div class="inline-list">
        <div class="meta">
          Active theme: ${this.state?.activeThemeKey ?? "default"}. V1 manages one default theme only.
        </div>
        ${(this.state?.semanticTokens ?? []).map(
          (item) => html`
            <div class="semantic-row">
              <strong>${item.label || toFriendlyLabel(item.path)}</strong>
              <div>${item.path}</div>
              <div>${item.value}</div>
              <div class="meta">Uses ${item.dependencies.join(", ") || "none"}</div>
            </div>
          `,
        )}
      </div>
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

  private renderActivePanel() {
    switch (this.activeTab) {
      case "foundation":
        return this.renderFoundation();
      case "semantic":
        return this.renderSemantic();
      case "preview":
        return html`<theme-style-preview .draftCss=${this.state?.draftCss ?? ""}></theme-style-preview>`;
      case "json":
        return html`
          <token-json-import-export
            .json=${this.jsonDraft}
            @json-change=${(event: CustomEvent<string>) => {
              this.jsonDraft = event.detail;
            }}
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
          <uui-button look="primary" color="positive" @click=${() => void this.publish()}>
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
          ${this.activeTab !== "foundation" && this.isLoading
            ? html`<uui-loader-bar></uui-loader-bar>`
            : this.renderActivePanel()}
        </div>
      </div>

      <theme-primitive-editor
        .open=${this.editorOpen}
        .errorMessage=${this.editorErrorMessage}
        .isSaving=${this.editorIsSaving}
        .title=${this.editorTitle}
        .model=${this.editorModel}
        .relationshipModel=${this.getRelationshipModel(this.editorModel.originalPath ?? "")}
        .existingPaths=${(this.state?.foundationPrimitives ?? []).map((item) => item.path)}
        @close-editor=${() => {
          this.editorOpen = false;
          this.editorErrorMessage = "";
          this.editorModel = createEmptyPrimitive();
          this.closeRenameDialog();
        }}
        @save-primitive=${(event: CustomEvent<TokenEditorModel>) => void this.savePrimitive(event)}>
      </theme-primitive-editor>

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
}

customElements.define("theme-workbench-section-view", ThemeWorkbenchElement);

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
